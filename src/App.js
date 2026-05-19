import React, { useState, useEffect, lazy, Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { HelmetProvider } from 'react-helmet-async';
import { Toaster } from 'react-hot-toast';
import { onAuthStateChange, getCurrentUser, ensureUserProfile } from './services/authService';
import SEO from './components/SEO';
import DevToolsProtection from './components/DevToolsProtection';
import ErrorBoundary from './components/ErrorBoundary';
import FloatingContact from './components/FloatingContact';

const LandingPage = lazy(() => import('./pages/LandingPage'));
const LoginPage = lazy(() => import('./pages/LoginPage'));
const RegisterPage = lazy(() => import('./pages/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('./pages/ForgotPasswordPage'));
const UserDashboard = lazy(() => import('./pages/UserDashboard'));
const PaymentPage = lazy(() => import('./pages/PaymentPage'));
const DepositPage = lazy(() => import('./pages/DepositPage'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const LoadingSpinner = ({ message }) => (
  <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-4">
    <div className="w-10 h-10 border-4 border-sky-500 border-t-transparent rounded-full animate-spin"></div>
    {message && <p className="text-sky-500 text-sm font-medium animate-pulse">{message}</p>}
  </div>
);

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authMessage, setAuthMessage] = useState(null);

  useEffect(() => {
    const hash = window.location.hash;
    if (hash && (hash.includes('access_token') || hash.includes('error'))) {
      setAuthMessage('Đang đăng nhập...');
    }
    const getInitialSession = async () => {
      try {
        const user = await getCurrentUser();
        if (user) {
          setUser(user);
          if (window.location.hash) {
            window.history.replaceState(null, '', window.location.pathname);
          }
          ensureUserProfile(user).catch(console.error);
        }
      } catch (err) {
        console.error('Get session error:', err);
      }
      setLoading(false);
    };

    getInitialSession();
    const cleanupAuth = onAuthStateChange((user) => {
      setUser(user);
      if (user) {
        ensureUserProfile(user).catch(console.error);
      }
    });

    return cleanupAuth;
  }, []);

  if (loading) {
    return <LoadingSpinner message={authMessage} />;
  }

  return (
    <ErrorBoundary>
    <HelmetProvider>
      <Router>
        <DevToolsProtection />
        <SEO />
        <Toaster
          position="top-center"
          toastOptions={{
            duration: 2000,
            style: {
              background: '#ffffff',
              color: '#0f172a',
              border: '1px solid #e2e8f0',
              boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
            },
            success: {
              iconTheme: {
                primary: '#10b981',
                secondary: '#fff',
              },
            },
            error: {
              iconTheme: {
                primary: '#ef4444',
                secondary: '#fff',
              },
            },
          }}
        />

        <Suspense fallback={<LoadingSpinner />}>
          <Routes>
            <Route path="/" element={<LandingPage user={user} />} />
            <Route path="/dashboard" element={user ? <UserDashboard user={user} /> : <Navigate to="/login" />} />
            <Route path="/login" element={user ? <Navigate to="/dashboard" /> : <LoginPage />} />
            <Route path="/register" element={user ? <Navigate to="/dashboard" /> : <RegisterPage />} />
            <Route path="/forgot-password" element={user ? <Navigate to="/dashboard" /> : <ForgotPasswordPage />} />
            <Route path="/payment/:orderCode" element={<PaymentPage />} />
            <Route path="/deposit" element={user ? <DepositPage /> : <Navigate to="/login" />} />
            <Route
              path="/admin"
              element={
                user ? <AdminDashboard user={user} /> : <Navigate to="/login?redirect=/admin" />
              }
            />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Suspense>
        <FloatingContact />
      </Router>
    </HelmetProvider>
    </ErrorBoundary>
  );
}

export default App;
