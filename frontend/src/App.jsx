import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import UnauthorizedPage from './pages/UnauthorizedPage';
import DashboardPlaceholder from './pages/DashboardPlaceholder';
import HouseholdDashboard from './pages/household/HouseholdDashboard';
import CollectorDashboard from './pages/collector/CollectorDashboard';
import FacilityDashboard from './pages/facility/FacilityDashboard';
import FarmerDashboard from './pages/farmer/FarmerDashboard';
import PanchayatDashboard from './pages/panchayat/PanchayatDashboard';

export default function App() {
  return (
    <div className="flex flex-col min-h-screen bg-[#f8faf7]">
      <Navbar />
      <main className="flex-1">
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/unauthorized" element={<UnauthorizedPage />} />

          {/* Phase 2 Role-Based Dashboards */}
          <Route
            path="/dashboard/household/*"
            element={
              <ProtectedRoute allowedRoles={['HOUSEHOLD', 'ADMIN']}>
                <HouseholdDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/household"
            element={
              <ProtectedRoute allowedRoles={['HOUSEHOLD', 'ADMIN']}>
                <HouseholdDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path="/dashboard/collector/*"
            element={
              <ProtectedRoute allowedRoles={['COLLECTOR', 'ADMIN']}>
                <CollectorDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/collector"
            element={
              <ProtectedRoute allowedRoles={['COLLECTOR', 'ADMIN']}>
                <CollectorDashboard />
              </ProtectedRoute>
            }
          />

          {/* Phase 4 Farmer Dashboard */}
          <Route
            path="/dashboard/farmer/*"
            element={
              <ProtectedRoute allowedRoles={['FARMER', 'ADMIN']}>
                <FarmerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/farmer"
            element={
              <ProtectedRoute allowedRoles={['FARMER', 'ADMIN']}>
                <FarmerDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin/*"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <FacilityDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/admin"
            element={
              <ProtectedRoute allowedRoles={['ADMIN']}>
                <FacilityDashboard />
              </ProtectedRoute>
            }
          />

          {/* Phase 5 Panchayat Governance Dashboard */}
          <Route
            path="/dashboard/panchayat/*"
            element={
              <ProtectedRoute allowedRoles={['PANCHAYAT', 'ADMIN']}>
                <PanchayatDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard/panchayat"
            element={
              <ProtectedRoute allowedRoles={['PANCHAYAT', 'ADMIN']}>
                <PanchayatDashboard />
              </ProtectedRoute>
            }
          />

          {/* Catch-all */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
      <Footer />
    </div>
  );
}
