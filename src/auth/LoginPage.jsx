import { useState } from 'react';
import { useAuth } from './AuthContext.jsx';

// Branded, in-app login screen. Collects credentials and hands them to the auth
// context (Keycloak Direct Access Grant). The user's tenant (dti / ttpe) is
// derived from their Keycloak group after login — they don't pick it here.
export default function LoginPage() {
    const { login } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState(null);

    const submit = async (e) => {
        e.preventDefault();
        setBusy(true);
        setError(null);
        try {
            await login(email.trim(), password);
        } catch (err) {
            setError(err.message || 'Login failed');
            setBusy(false);
        }
    };

    return (
        <div className="login-screen">
            <form className="login-card" onSubmit={submit}>
                <div className="login-brand">
                    <img src="/zest-logo.svg" alt="ZEST" width="40" height="40" />
                    <span className="login-title">ZEST Dashboard</span>
                </div>
                <p className="login-sub">Sign in to continue</p>

                <label className="login-label" htmlFor="email">
                    Email
                </label>
                <input
                    id="email"
                    type="email"
                    className="login-input"
                    autoComplete="username"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="testuser@dti.com"
                    required
                />

                <label className="login-label" htmlFor="password">
                    Password
                </label>
                <input
                    id="password"
                    type="password"
                    className="login-input"
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                />

                {error && <div className="login-error">{error}</div>}

                <button type="submit" className="login-button" disabled={busy}>
                    {busy ? 'Signing in…' : 'Sign in'}
                </button>
            </form>
        </div>
    );
}
