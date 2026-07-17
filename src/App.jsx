import React, { useState } from 'react';
import { useApp } from './context/AppContext';
import LandingPage from './pages/LandingPage';
import AuthPages from './pages/AuthPages';
import DonorDashboard from './pages/DonorDashboard';
import NgoDashboard from './pages/NgoDashboard';
import AdminDashboard from './pages/AdminDashboard';
import { FloatingChatbot } from './pages/AiStudio';

function App() {
  const { userRole, toasts } = useApp();
  const [route, setRoute] = useState('landing'); // 'landing' | 'login' | 'donor-register' | 'ngo-register' | 'forgot-password' | 'reset-password'

  // Global handler for routing
  const navigateTo = (newRoute) => {
    setRoute(newRoute);
    window.scrollTo(0, 0);
  };

  return (
    <div className="App">
      {/* Dynamic Route Handler */}
      {!userRole ? (
        // Not logged in: Landing page or Auth pages
        route === 'landing' ? (
          <LandingPage onNavigate={navigateTo} />
        ) : (
          <AuthPages mode={route} onNavigate={navigateTo} />
        )
      ) : (
        // Logged in: Render appropriate dashboard based on role
        <>
          {userRole === 'donor' && <DonorDashboard />}
          {userRole === 'ngo' && <NgoDashboard />}
          {userRole === 'admin' && <AdminDashboard />}
        </>
      )}

      {/* Global Floating AI Assistant Chatbot */}
      <FloatingChatbot />

      {/* Real-time Toast Notifications Container */}
      <div className="toast-container">
        {toasts.map((toast) => (
          <div key={toast.id} className="toast" style={{
            borderLeft: `4px solid ${
              toast.type === 'success' ? 'var(--success)' : 
              toast.type === 'warning' ? 'var(--danger)' : 
              'var(--info)'
            }`
          }}>
            <span style={{ fontSize: '1.25rem' }}>
              {toast.type === 'success' ? '🍏' : toast.type === 'warning' ? '⚠️' : 'ℹ️'}
            </span>
            <div style={{ flexGrow: 1 }}>
              <span style={{ fontWeight: 600, fontSize: '0.85rem', display: 'block' }}>
                {toast.type === 'success' ? 'Success' : toast.type === 'warning' ? 'Alert Anomaly' : 'Information'}
              </span>
              <p style={{ margin: 0, fontSize: '0.8rem', color: 'var(--text-muted)' }}>{toast.message}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default App;
