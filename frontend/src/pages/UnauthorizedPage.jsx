import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ShieldAlert, ArrowLeft, Home, LogOut } from 'lucide-react';

export default function UnauthorizedPage() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const requestedRoles = location.state?.requestedRole;

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN': return '/dashboard/admin';
      case 'FARMER': return '/dashboard/farmer';
      case 'COLLECTOR': return '/dashboard/collector';
      case 'HOUSEHOLD': return '/dashboard/household';
      default: return '/';
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full text-center space-y-6 bg-white p-8 sm:p-10 rounded-2xl border border-red-100 shadow-xl">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-red-50 text-red-600 mb-2">
          <ShieldAlert className="w-9 h-9" />
        </div>

        <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">
          Role Access Denied
        </h1>

        <p className="text-sm text-gray-600 leading-relaxed">
          Your current account is authenticated as{' '}
          <strong className="text-forest-800 font-mono">[{user?.role || 'GUEST'}]</strong>, which does not possess sufficient privileges to view this module.
        </p>

        {requestedRoles && (
          <div className="p-3 bg-gray-50 rounded-xl text-xs font-mono text-gray-600 border border-gray-200">
            Required Role: {Array.isArray(requestedRoles) ? requestedRoles.join(' or ') : requestedRoles}
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3 pt-4">
          <Link
            to={getDashboardPath()}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-forest-800 hover:bg-forest-900 transition-colors"
          >
            <Home className="w-4 h-4" />
            <span>My {user?.role} Portal</span>
          </Link>
          <button
            onClick={logout}
            className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-sm font-semibold text-gray-700 bg-gray-100 hover:bg-gray-200 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            <span>Switch Account</span>
          </button>
        </div>
      </div>
    </div>
  );
}
