import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Login } from '../pages/Login';
import { Register } from '../pages/Register';
import { TeacherDashboard } from '../pages/teacher/Dashboard';
import { JoinSession } from '../pages/student/JoinSession';
import { Classroom } from '../pages/Classroom';
import { useAuthStore } from '../store/useAuthStore';

const ProtectedRoute = ({ children, allowedRole }: { children: React.ReactNode, allowedRole?: 'TEACHER' | 'STUDENT' }) => {
  const user = useAuthStore(state => state.user);
  
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  
  if (allowedRole && user.role !== allowedRole) {
    return <Navigate to={user.role === 'TEACHER' ? '/teacher/dashboard' : '/student/join'} replace />;
  }

  return <>{children}</>;
};

export const AppRoutes = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      
      <Route path="/teacher/dashboard" element={
        <ProtectedRoute allowedRole="TEACHER">
          <TeacherDashboard />
        </ProtectedRoute>
      } />
      
      <Route path="/student/join" element={
        <ProtectedRoute allowedRole="STUDENT">
          <JoinSession />
        </ProtectedRoute>
      } />
      
      <Route path="/classroom" element={
        <ProtectedRoute>
          <Classroom />
        </ProtectedRoute>
      } />
    </Routes>
  );
};
