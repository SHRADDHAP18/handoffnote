import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import HandoffPage from './pages/HandoffPage';
import PublicPage from './pages/PublicPage';

export default function App() {
  const { user, logout } = useAuth();
  const guard = (page) => (user ? page : <Navigate to="/login" replace />);

  return (
    <>
      <header>
        <Link to="/" className="logo">HandoffNote</Link>
        {user && <button className="ghost" onClick={logout}>Log out</button>}
      </header>
      <main>
        <Routes>
          <Route path="/login" element={user ? <Navigate to="/" replace /> : <AuthPage />} />
          <Route path="/" element={guard(<Dashboard />)} />
          <Route path="/handoffs/:id" element={guard(<HandoffPage />)} />
          <Route path="/share/:token" element={<PublicPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  );
}
