import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import SetupPage from './pages/SetupPage';
import InterviewPage from './pages/InterviewPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DashboardPage from './pages/DashboardPage';
import ReportPage from './pages/ReportPage';
import ATSPage from './pages/ATSPage';
import ResumeEditorPage from './pages/ResumeEditorPage';
import { AuthProvider, AuthContext } from './context/AuthContext';
import { useContext } from 'react';


// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const { token, loading } = useContext(AuthContext);
  if (loading) return <div style={{ color: 'white', padding: '2rem' }}>Loading app...</div>; // Visible loader
  if (!token) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          <Route path="/ats-check" element={
            <ProtectedRoute><ATSPage /></ProtectedRoute>
          } />

          <Route path="/dashboard" element={
            <ProtectedRoute><DashboardPage /></ProtectedRoute>
          } />

          <Route path="/report/:id" element={
            <ProtectedRoute><ReportPage /></ProtectedRoute>
          } />

          <Route path="/resume-editor" element={
            <ProtectedRoute><ResumeEditorPage /></ProtectedRoute>
          } />

          <Route path="/setup" element={
            <ProtectedRoute><SetupPage /></ProtectedRoute>
          } />

          <Route path="/interview" element={
            <ProtectedRoute><InterviewPage /></ProtectedRoute>
          } />

          {/* Redirect root to dashboard if logged in, else login */}
          <Route path="/" element={<Navigate to="/dashboard" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;
