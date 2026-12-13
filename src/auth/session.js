// Module-level singleton holding the current access token + tenant, so the plain
// fetch wrappers in src/api/* can authenticate without prop-drilling the token
// through every component. The AuthContext is the sole writer (setSession /
// clearSession); the API clients are read-only consumers (authHeaders /
// tenantHeader). Keeping the token only in memory (not localStorage) avoids the
// usual XSS token-theft surface.

let _token = null;
let _tenant = null;

export function setSession({ token, tenant }) {
    _token = token || null;
    _tenant = tenant || null;
}

export function clearSession() {
    _token = null;
    _tenant = null;
}

export function getToken() {
    return _token;
}

export function getTenant() {
    return _tenant;
}

/** Merge the Authorization header into an existing headers object. */
export function authHeaders(extra = {}) {
    const h = { ...extra };
    if (_token) {
        h.Authorization = `Bearer ${_token}`;
    }
    return h;
}

/**
 * Return the FIWARE tenant header for the current user, or {} if none.
 *   name = 'NGSILD-Tenant'  for Orion-LD calls
 *   name = 'Fiware-Service' for QuantumLeap calls
 */
export function tenantHeader(name) {
    return _tenant ? { [name]: _tenant } : {};
}
