import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Chatbot from './components/Chatbot';
import OnboardingModal from './components/OnboardingModal';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Sessions from './pages/Sessions';
import SessionDetail from './pages/SessionDetail';
import CreateSession from './pages/CreateSession';
import EditSession from './pages/EditSession';
import Dashboard from './pages/Dashboard';

function PrivateRoute(props) {
  var auth = useAuth();
  if (auth.loading) {
    return <div className="flex justify-center items-center h-screen text-gray-400">Loading...</div>;
  }
  if (!auth.user) {
    return <Navigate to="/login" />;
  }
  return props.children;
}

function AppInner() {
  var auth = useAuth();
  var [showOnboarding, setShowOnboarding] = useState(false);

  // Show onboarding once per user after first login
  useEffect(function() {
    if (auth.user) {
      var key = 'onboarded_' + auth.user.id;
      if (!localStorage.getItem(key)) {
        setShowOnboarding(true);
      }
    }
  }, [auth.user]);

  function handleCloseOnboarding() {
    if (auth.user) {
      localStorage.setItem('onboarded_' + auth.user.id, 'true');
    }
    setShowOnboarding(false);
  }

  return (
    <React.Fragment>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/sessions" element={<Sessions />} />
        <Route path="/sessions/:id" element={<SessionDetail />} />
        <Route path="/sessions/:id/edit" element={<PrivateRoute><EditSession /></PrivateRoute>} />
        <Route path="/create-session" element={<PrivateRoute><CreateSession /></PrivateRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
      </Routes>
      <Chatbot />
      {showOnboarding && <OnboardingModal onClose={handleCloseOnboarding} />}
    </React.Fragment>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <ToastProvider>
        <BrowserRouter>
          <AppInner />
        </BrowserRouter>
      </ToastProvider>
    </AuthProvider>
  );
}
