import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { passwordLogin, refresh, decodeJwt, tenantFromToken } from './keycloak.js';
import { setSession, clearSession } from './session.js';

const AuthContext = createContext(null);

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => useContext(AuthContext);

export function AuthProvider({ children }) {
    // null = logged out. Otherwise { token, user, tenant }.
    const [auth, setAuth] = useState(null);
    const refreshTimer = useRef(null);

    const logout = useCallback(() => {
        clearTimeout(refreshTimer.current);
        clearSession();
        setAuth(null);
    }, []);

    // Push a fresh token set into state + the session singleton, and schedule a
    // silent refresh ~30s before it expires so API calls never carry a dead token.
    const applyTokens = useCallback(
        function apply(tok) {
            const claims = decodeJwt(tok.access_token);
            const tenant = tenantFromToken(tok.access_token);
            const user = claims.email || claims.preferred_username || 'user';
            setSession({ token: tok.access_token, tenant });
            setAuth({ token: tok.access_token, user, tenant });

            const ms = Math.max(5, (tok.expires_in || 60) - 30) * 1000;
            clearTimeout(refreshTimer.current);
            refreshTimer.current = setTimeout(async () => {
                try {
                    apply(await refresh(tok.refresh_token));
                } catch {
                    logout();
                }
            }, ms);
        },
        [logout]
    );

    const login = useCallback(
        async (username, password) => {
            applyTokens(await passwordLogin(username, password));
        },
        [applyTokens]
    );

    useEffect(() => () => clearTimeout(refreshTimer.current), []);

    return (
        <AuthContext.Provider
            value={{
                isAuthenticated: !!auth,
                user: auth?.user || null,
                tenant: auth?.tenant || null,
                token: auth?.token || null,
                login,
                logout
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}
