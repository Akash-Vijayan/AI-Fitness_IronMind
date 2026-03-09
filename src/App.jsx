import React, { Suspense, lazy } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { PrivateRoute, AdminRoute } from './AppContent';
import { firebaseReady, missingFirebaseEnv } from './firebase/config';

const Login = lazy(() => import('./pages/Login'));
const AdminLogin = lazy(() => import('./pages/AdminLogin'));
const AdminSignup = lazy(() => import('./pages/AdminSignup'));
const Dashboard = lazy(() => import('./pages/Dashboard'));
const Workout = lazy(() => import('./pages/Workout'));
const Nutrition = lazy(() => import('./pages/Nutrition'));
const Progress = lazy(() => import('./pages/Progress'));
const Profile = lazy(() => import('./pages/Profile'));
const Admin = lazy(() => import('./pages/Admin'));

export default function App() {
  if (!firebaseReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-section p-6">
        <div className="max-w-2xl w-full card">
          <h1 className="text-2xl font-bold text-text-main">Firebase Setup Required</h1>
          <p className="text-text-muted mt-2">Add these keys to <code>.env.local</code> and restart Vite:</p>
          <ul className="mt-4 space-y-1 text-sm text-text-main">
            {missingFirebaseEnv.map((key) => (
              <li key={key}><code>{key}</code></li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <Router>
      <AuthProvider>
        <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-text-muted">Loading...</div>}>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/admin-login" element={<AdminLogin />} />
            <Route path="/admin-signup" element={<AdminSignup />} />
            <Route element={<PrivateRoute />}>
              <Route path="/" element={<Dashboard />} />
              <Route path="/workout" element={<Workout />} />
              <Route path="/nutrition" element={<Nutrition />} />
              <Route path="/progress" element={<Progress />} />
              <Route path="/profile" element={<Profile />} />
              <Route element={<AdminRoute />}>
                <Route path="/admin" element={<Admin />} />
              </Route>
            </Route>
          </Routes>
        </Suspense>
      </AuthProvider>
    </Router>
  );
}
