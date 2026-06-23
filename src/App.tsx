import { Navigate, Route, Routes, Link, useLocation } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import { CustomerFlowPage } from './pages/CustomerFlowPage';
import { ImagesPage } from './pages/ImagesPage';
import { LoginPage } from './pages/LoginPage';
import './App.css';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { session } = useAppContext();
  const location = useLocation();

  if (!session) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return children;
}

function AppShell() {
  const { session, clearSession, tokenResult } = useAppContext();
  const location = useLocation();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">iCare</span>
          <span className="brand-subtitle">Ample Service</span>
        </div>

        {session ? (
          <nav className="nav">
            <Link className={location.pathname === '/customer' ? 'nav-link active' : 'nav-link'} to="/customer">
              Customer
            </Link>
            <Link
              className={location.pathname === '/images' ? 'nav-link active' : 'nav-link'}
              to="/images"
            >
              Images
            </Link>
            <button className="btn btn-ghost" type="button" onClick={clearSession}>
              Sign Out
            </button>
          </nav>
        ) : null}
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/login" element={session ? <Navigate to="/customer" replace /> : <LoginPage />} />
          <Route
            path="/customer"
            element={
              <ProtectedRoute>
                <CustomerFlowPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/images"
            element={
              <ProtectedRoute>
                <ImagesPage />
              </ProtectedRoute>
            }
          />
          <Route path="/" element={<Navigate to={session ? '/customer' : '/login'} replace />} />
        </Routes>
      </main>

      {session && tokenResult ? (
        <footer className="status-bar">
          Signed in as {session.userName} · Branch {session.branchCode} · Ticket {tokenResult.ticketId}
        </footer>
      ) : null}
    </div>
  );
}

function App() {
  return (
    <AppProvider>
      <AppShell />
    </AppProvider>
  );
}

export default App;
