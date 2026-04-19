import { lazy, Suspense } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { DecisionsProvider } from './context/DecisionsContext';
import ProtectedRoute from './components/layout/ProtectedRoute';
import AppShell from './components/layout/AppShell';

// Eagerly loaded pages
import Landing       from './pages/Landing';
import Auth          from './pages/Auth';
import Dashboard     from './pages/Dashboard';
import Journal       from './pages/Journal';
import NewDecision   from './pages/NewDecision';
import DecisionDetail from './pages/DecisionDetail';
import EditDecision  from './pages/EditDecision';
import ModelLibrary  from './pages/ModelLibrary';
import Profile       from './pages/Profile';

// Lazy loaded (heavier analytics page)
const Analytics = lazy(() => import('./pages/Analytics'));

function PageLoader() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
      <div className="spinner" />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <DecisionsProvider>
          <Routes>
            {/* Public routes */}
            <Route path="/"     element={<Landing />} />
            <Route path="/auth" element={<Auth />} />

            {/* Protected layout — ProtectedRoute guards, AppShell provides sidebar + Outlet */}
            <Route element={<ProtectedRoute><AppShell /></ProtectedRoute>}>
              <Route path="/dashboard"          element={<Dashboard />} />
              <Route path="/journal"            element={<Journal />} />
              <Route path="/decisions/new"      element={<NewDecision />} />
              <Route path="/decisions/:id"      element={<DecisionDetail />} />
              <Route path="/decisions/:id/edit" element={<EditDecision />} />
              <Route path="/models"             element={<ModelLibrary />} />
              <Route path="/profile"            element={<Profile />} />
              <Route path="/analytics" element={
                <Suspense fallback={<PageLoader />}>
                  <Analytics />
                </Suspense>
              } />
            </Route>

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </DecisionsProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
