import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login            from './components/Login';
import Register         from './components/Register';
import OfficerDashboard from './components/officer/OfficerDashboard';
import VoterPage        from './components/voter/VoterPage';
import './App.css';

function PrivateRoute({ children }) {
  const { user } = useAuth();
  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Officer / Admin routes */}
          <Route path="/login"     element={<Login />} />
          <Route path="/register"  element={<Register />} />
          <Route path="/dashboard" element={<PrivateRoute><OfficerDashboard /></PrivateRoute>} />

          {/* Voter portal — public, no login needed (voter authenticates with voter ID) */}
          <Route path="/vote"  element={<VoterPage />} />

          <Route path="*" element={<Navigate to="/login" replace />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
