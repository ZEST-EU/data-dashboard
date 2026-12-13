#!/bin/sh
# Rendered into /usr/share/nginx/html/env.js at container start by the stock nginx
# entrypoint (which runs every /docker-entrypoint.d/*.sh). This overwrites the
# build's public/env.js with the deployment's runtime values, so one image serves
# any Keycloak without a rebuild — mirroring how the nginx config is templated.
#
# KEYCLOAK_URL must be the BROWSER-reachable Keycloak URL (same value as
# k8s/auth-config keycloak-public-url), or token `iss` won't match at the gateway.
set -eu

cat > /usr/share/nginx/html/env.js <<EOF
window.__ENV__ = {
    KEYCLOAK_URL: "${KEYCLOAK_URL:-http://localhost:8080}",
    KEYCLOAK_REALM: "${KEYCLOAK_REALM:-zest}",
    KEYCLOAK_CLIENT_ID: "${KEYCLOAK_CLIENT_ID:-zest-dashboard}"
};
EOF
