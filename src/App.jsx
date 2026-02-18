import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Today from './pages/Today';
import Habits from './pages/Habits';
import Insights from './pages/Insights';
import Settings from './pages/Settings';
import './index.css';

function AppRoutes() {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading-screen">Loading LifePoint...</div>;

  if (!user) return <Auth />;

  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        <Route index element={<Today />} />
        <Route path="habits" element={<Habits />} />
        <Route path="insights" element={<Insights />} />
        <Route path="settings" element={<Settings />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <ToastProvider>
        <AuthProvider>
          <AppRoutes />
        </AuthProvider>
      </ToastProvider>
    </BrowserRouter>
  );
}
