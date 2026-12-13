# syntax=docker/dockerfile:1

# --- Build stage: compile the Vite/React app to static files -----------------
FROM node:20-alpine AS build
WORKDIR /app

# Install against the lockfile for reproducible builds (cache-friendly: deps
# only reinstall when the manifests change).
COPY package.json package-lock.json ./
RUN npm ci

# The static bundle only ever calls same-origin /api/* paths, so no backend URLs
# or tenant are baked in here — nginx resolves those at runtime.
COPY . .
RUN npm run build

# --- Runtime stage: serve the SPA + reverse-proxy the FIWARE backends --------
FROM nginx:1.27-alpine AS runtime

# Backend wiring, overridable at deploy time (`docker run -e ...` or k8s env).
# ORION_URL / QUANTUMLEAP_URL now point at the oauth2-proxy gateway (which fronts
# Orion/QL); the tenant is no longer baked in (it is per-user, set by the SPA).
ENV ORION_URL=http://oauth2-proxy:4180
ENV QUANTUMLEAP_URL=http://oauth2-proxy:4180
ENV NGSILD_CONTEXT=https://raw.githubusercontent.com/smart-data-models/dataModel.Device/master/context.jsonld
ENV DATA_API_URL=http://zest-data-api:8091
# Restrict nginx's startup envsubst to exactly our nginx-config placeholders, so
# nginx's own runtime variables ($host, $uri, $http_*, ...) are never touched.
# (The KEYCLOAK_* vars below are consumed by 40-render-env-js.sh, not the nginx
# template, so they are deliberately NOT in this filter.)
ENV NGINX_ENVSUBST_FILTER="^(ORION_URL|QUANTUMLEAP_URL|NGSILD_CONTEXT|DATA_API_URL)\$"

# Runtime config for the SPA's login flow, rendered into /env.js at container
# start. KEYCLOAK_URL must be the BROWSER-reachable Keycloak URL (same value as
# k8s/auth-config keycloak-public-url).
ENV KEYCLOAK_URL=http://localhost:8080
ENV KEYCLOAK_REALM=zest
ENV KEYCLOAK_CLIENT_ID=zest-dashboard

# nginx's entrypoint renders every *.template here through envsubst at startup,
# then runs every /docker-entrypoint.d/*.sh (our 40-render-env-js.sh writes /env.js).
COPY nginx/default.conf.template /etc/nginx/templates/default.conf.template
COPY nginx/40-render-env-js.sh /docker-entrypoint.d/40-render-env-js.sh
RUN chmod +x /docker-entrypoint.d/40-render-env-js.sh
COPY --from=build /app/dist /usr/share/nginx/html

EXPOSE 80
# CMD is inherited from the base image (envsubst entrypoint -> nginx -g daemon off).
