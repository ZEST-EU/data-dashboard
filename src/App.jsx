import { useState } from 'react';
import Header from './components/Header.jsx';
import Dashboard from './components/Dashboard.jsx';
import DatasetsPage from './components/DatasetsPage.jsx';
import ExperimentsPage from './components/ExperimentsPage.jsx';
import ExportPage from './components/ExportPage.jsx';
import LoginPage from './auth/LoginPage.jsx';
import { useAuth } from './auth/AuthContext.jsx';

export default function App() {
    // Auth gate: no token → the login screen; nothing else renders (so no
    // unauthenticated API calls fire). After login, the user's tenant is known.
    const { isAuthenticated } = useAuth();
    if (!isAuthenticated) {
        return <LoginPage />;
    }
    return <AuthedApp />;
}

function AuthedApp() {
    // Lightweight view switch (the app has no router). 'live' is the existing
    // Orion/QuantumLeap feed; 'datasets' is the MinIO/PostgreSQL store;
    // 'experiments' and 'export' are the proposal pages (mock data, no backend).
    const [view, setView] = useState('live');
    // Optional context passed between pages (e.g. "Export this experiment").
    const [navContext, setNavContext] = useState(null);

    const navigate = (nextView, context = null) => {
        setView(nextView);
        setNavContext(context);
    };

    const pages = {
        live: <Dashboard />,
        experiments: <ExperimentsPage onNavigate={navigate} />,
        export: <ExportPage navContext={navContext} />,
        datasets: <DatasetsPage />
    };

    return (
        <div className="app">
            <Header view={view} onNavigate={(id) => navigate(id)} />
            {pages[view] || pages.live}
        </div>
    );
}
