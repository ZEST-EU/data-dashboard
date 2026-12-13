// Minimal Keycloak OIDC client — no library, just the token endpoint.
//
// The custom in-app <LoginPage> collects username + password and calls
// passwordLogin(), which uses Keycloak's Direct Access Grant (ROPC). This keeps
// the login screen fully inside the dashboard (the user never sees Keycloak's
// page). Tradeoff: the SPA handles the password, so it relies on TLS in prod;
// the more hardened alternative is Authorization-Code + PKCE (redirect to
// Keycloak). The realm marks the `zest-dashboard` client directAccessGrantsEnabled
// for exactly this flow.

import { getConfig } from './config.js';

function tokenEndpoint() {
    const { url, realm } = getConfig();
    return `${url.replace(/\/$/, '')}/realms/${encodeURIComponent(realm)}/protocol/openid-connect/token`;
}

/** Decode a JWT payload (no verification — the gateway verifies; we only read claims). */
export function decodeJwt(token) {
    try {
        const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
        return JSON.parse(decodeURIComponent(escape(atob(payload))));
    } catch {
        return {};
    }
}

/** The user's tenant = their first Keycloak group ("dti" / "ttpe"). */
export function tenantFromToken(token) {
    const claims = decodeJwt(token);
    const groups = Array.isArray(claims.groups) ? claims.groups : [];
    const first = groups.length ? String(groups[0]).replace(/^\//, '') : null;
    return first || null;
}

async function postToken(params) {
    const { clientId } = getConfig();
    const body = new URLSearchParams({ client_id: clientId, ...params });
    const res = await fetch(tokenEndpoint(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body
    });
    if (!res.ok) {
        const err = await res.json().catch(() => null);
        throw new Error((err && (err.error_description || err.error)) || `${res.status} ${res.statusText}`);
    }
    return res.json(); // { access_token, refresh_token, expires_in, ... }
}

export function passwordLogin(username, password) {
    return postToken({ grant_type: 'password', scope: 'openid', username, password });
}

export function refresh(refreshToken) {
    return postToken({ grant_type: 'refresh_token', refresh_token: refreshToken });
}
