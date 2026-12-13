// Resolves the Keycloak settings the login flow needs. Priority:
//   1. window.__ENV__  (runtime config served by nginx — see public/env.js)
//   2. Vite build-time env (import.meta.env.VITE_KEYCLOAK_*) — handy for `vite dev`
//   3. hardcoded localhost defaults
//
// KEYCLOAK_URL must be the BROWSER-reachable Keycloak base URL, identical to
// k8s/auth-config/configmap.yaml `keycloak-public-url` (so the token `iss` lines
// up with what oauth2-proxy validates).

const runtime = (typeof window !== 'undefined' && window.__ENV__) || {};
const build = import.meta.env || {};

export function getConfig() {
    return {
        url: runtime.KEYCLOAK_URL || build.VITE_KEYCLOAK_URL || 'http://localhost:8080',
        realm: runtime.KEYCLOAK_REALM || build.VITE_KEYCLOAK_REALM || 'zest',
        clientId: runtime.KEYCLOAK_CLIENT_ID || build.VITE_KEYCLOAK_CLIENT_ID || 'zest-dashboard'
    };
}
