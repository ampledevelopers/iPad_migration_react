import { Navigate, Route, Routes } from 'react-router-dom';
import { AppProvider, useAppContext } from './context/AppContext';
import { ImagesPage } from './pages/ImagesPage';
import { LoginPage } from './pages/LoginPage';
import './App.css';

function AppShell() {
  const { user, clearUser } = useAppContext();

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">iCare</span>
          <span className="brand-subtitle">Image Upload</span>
        </div>
        {user ? (
          <nav className="nav">
            <span style={{ color: '#636366', fontSize: '0.875rem' }}>Hi, {user.name}</span>
            <button className="btn btn-ghost" type="button" onClick={clearUser}>
              Sign Out
            </button>
          </nav>
        ) : null}
      </header>

      <main className="main-content">
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/images" replace /> : <LoginPage />} />
          <Route path="/images" element={user ? <ImagesPage /> : <Navigate to="/login" replace />} />
          <Route path="*" element={<Navigate to={user ? '/images' : '/login'} replace />} />
        </Routes>
      </main>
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
