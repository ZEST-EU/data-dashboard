// Runtime configuration read by the SPA at startup (window.__ENV__).
//
// These are DEV defaults baked into the build. In the container, nginx's
// entrypoint (nginx/40-render-env-js.sh) OVERWRITES this file from the
// deployment's env vars, so the same image points at any Keycloak without a
// rebuild. Keep KEYCLOAK_URL identical to k8s/auth-config keycloak-public-url.
window.__ENV__ = {
    KEYCLOAK_URL: 'http://localhost:8080',
    KEYCLOAK_REALM: 'zest',
    KEYCLOAK_CLIENT_ID: 'zest-dashboard'
};
