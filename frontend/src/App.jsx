import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import Landing from './components/Landing';
import ProtectedRoute from './components/ProtectedRoute';
import ExporterPage from './pages/ExporterPage';
import ImporterPage from './pages/ImporterPage';
import TradeBot from './components/TradeBot';

function AppRoutes() {
  const [user, setUser] = useState(() => {
    // Restore user from localStorage on page load
    try {
      const saved = localStorage.getItem('tc_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const navigate = useNavigate();

  const handleLogin = (userData) => {
    localStorage.setItem('tc_user', JSON.stringify(userData));
    setUser(userData);
    if (userData.role === 'exporter') {
      navigate('/exporter');
    } else {
      navigate('/importer');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('tc_user');
    setUser(null);
    navigate('/');
  };

  return (
    <>
      <Routes>
        <Route
          path="/"
          element={
            user
              ? <Navigate to={user.role === 'exporter' ? '/exporter' : '/importer'} replace />
              : <div className="app-container"><Landing onLogin={handleLogin} /></div>
          }
        />
        <Route
          path="/exporter"
          element={
            <ProtectedRoute user={user} allowedRole="exporter">
              <ExporterPage user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/importer"
          element={
            <ProtectedRoute user={user} allowedRole="importer">
              <ImporterPage user={user} onLogout={handleLogout} />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <TradeBot />
    </>
  );
}

function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}

export default App;
