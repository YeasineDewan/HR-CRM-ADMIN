import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { RootState } from './store';

// Layouts
import { DashboardLayout } from './layouts/dashboard-layout';
import { AuthLayout } from './layouts/auth-layout';

// Pages
import { LoginPage } from './pages/auth/login';
import { DashboardPage } from './pages/dashboard';
import { EmployeesPage } from './pages/employees';
import { LeavesPage } from './pages/leaves';
import { ContactsPage } from './pages/contacts';
import { LeadsPage } from './pages/leads';
import { DealsPage } from './pages/deals';
import { TasksPage } from './pages/tasks';
import { NotesPage } from './pages/notes';
import { ActivityPage } from './pages/activity';
import { SettingsPage } from './pages/settings';
import { NotFoundPage } from './pages/not-found';

// Components
import { ProtectedRoute } from './components/protected-route';

const App: React.FC = () => {
  const { user, isAuthenticated } = useSelector((state: RootState) => state.auth);
  
  return (
    <BrowserRouter>
      <Routes>
        {/* Auth Routes */}
        <Route element={<AuthLayout />}>
          <Route 
            path="/login" 
            element={
              isAuthenticated ? <Navigate to="/dashboard" replace /> : <LoginPage />
            } 
          />
        </Route>
        
        {/* Protected Routes */}
        <Route element={
          <ProtectedRoute isAuthenticated={isAuthenticated}>
            <DashboardLayout />
          </ProtectedRoute>
        }>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          
          {/* HR Routes */}
          <Route path="/employees" element={
            <ProtectedRoute allowedRoles={['Admin', 'HR']} userRole={user?.role}>
              <EmployeesPage />
            </ProtectedRoute>
          } />
          <Route path="/leaves" element={
            <ProtectedRoute allowedRoles={['Admin', 'HR', 'Employee']} userRole={user?.role}>
              <LeavesPage />
            </ProtectedRoute>
          } />
          
          {/* CRM Routes */}
          <Route path="/contacts" element={
            <ProtectedRoute allowedRoles={['Admin', 'Sales']} userRole={user?.role}>
              <ContactsPage />
            </ProtectedRoute>
          } />
          <Route path="/leads" element={
            <ProtectedRoute allowedRoles={['Admin', 'Sales']} userRole={user?.role}>
              <LeadsPage />
            </ProtectedRoute>
          } />
          <Route path="/deals" element={
            <ProtectedRoute allowedRoles={['Admin', 'Sales']} userRole={user?.role}>
              <DealsPage />
            </ProtectedRoute>
          } />
          
          {/* Common Routes */}
          <Route path="/tasks" element={<TasksPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/settings" element={<SettingsPage />} />
        </Route>
        
        {/* 404 Route */}
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
};

export default App;
