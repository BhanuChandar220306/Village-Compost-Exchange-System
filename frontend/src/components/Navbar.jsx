import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, LogOut, User, Menu, X, Shield, Truck, Home, Wheat, Landmark } from 'lucide-react';

const roleBadgeColors = {
  ADMIN: 'bg-purple-100 text-purple-800 border-purple-200',
  FARMER: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  COLLECTOR: 'bg-amber-100 text-amber-800 border-amber-200',
  HOUSEHOLD: 'bg-green-100 text-green-800 border-green-200',
  PANCHAYAT: 'bg-blue-100 text-blue-800 border-blue-200',
};

const roleIcons = {
  ADMIN: Shield,
  FARMER: Wheat,
  COLLECTOR: Truck,
  HOUSEHOLD: Home,
  PANCHAYAT: Landmark,
};

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
    setMobileMenuOpen(false);
  };

  const getDashboardPath = () => {
    if (!user) return '/login';
    switch (user.role) {
      case 'ADMIN': return '/dashboard/admin';
      case 'PANCHAYAT': return '/dashboard/panchayat';
      case 'FARMER': return '/dashboard/farmer';
      case 'COLLECTOR': return '/dashboard/collector';
      case 'HOUSEHOLD': return '/dashboard/household';
      default: return '/';
    }
  };

  const RoleIcon = user?.role ? roleIcons[user.role] || User : User;

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-gray-200/80 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* Brand */}
          <Link to="/" className="flex items-center gap-2.5 group">
            <div className="w-10 h-10 rounded-xl bg-forest-800 flex items-center justify-center text-white shadow-md group-hover:bg-forest-900 transition-colors">
              <Sprout className="w-6 h-6 text-emerald-300" />
            </div>
            <div>
              <span className="text-lg font-bold tracking-tight text-forest-950 block leading-tight">
                Village Compost
              </span>
              <span className="text-[10px] font-semibold text-emerald-700 tracking-wider uppercase block">
                Intelligent Exchange
              </span>
            </div>
          </Link>

          {/* Desktop Nav Links */}
          <div className="hidden md:flex items-center gap-6">
            <Link
              to="/"
              className={`text-sm font-medium transition-colors ${
                location.pathname === '/' ? 'text-forest-800 font-semibold' : 'text-gray-600 hover:text-forest-800'
              }`}
            >
              Overview
            </Link>
            <a
              href="/#workflow"
              className="text-sm font-medium text-gray-600 hover:text-forest-800 transition-colors"
            >
              Exchange Model
            </a>
            <a
              href="/#roles"
              className="text-sm font-medium text-gray-600 hover:text-forest-800 transition-colors"
            >
              Participant Roles
            </a>
            <a
              href="/#tech"
              className="text-sm font-medium text-gray-600 hover:text-forest-800 transition-colors"
            >
              Architecture
            </a>
          </div>

          {/* Desktop Auth Section */}
          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <div className="flex items-center gap-3">
                <Link
                  to={getDashboardPath()}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg border border-gray-200 hover:border-emerald-400 bg-gray-50/80 hover:bg-emerald-50/50 transition-all text-xs font-medium text-gray-700"
                >
                  <RoleIcon className="w-4 h-4 text-forest-700" />
                  <span className="font-semibold text-gray-900 max-w-[130px] truncate">{user?.fullName || user?.name}</span>
                  <span className={`agri-badge border ${roleBadgeColors[user?.role] || 'bg-gray-100 text-gray-700'}`}>
                    {user?.role}
                  </span>
                </Link>
                <button
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-gray-600 hover:text-red-600 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors"
                  title="Logout"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  to="/login"
                  className="px-4 py-2 text-sm font-semibold text-forest-800 hover:text-forest-950 transition-colors"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-semibold text-white bg-forest-800 hover:bg-forest-900 shadow-sm transition-all hover:shadow"
                >
                  Join Exchange
                </Link>
              </div>
            )}
          </div>

          {/* Mobile menu trigger */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-gray-600 hover:text-gray-900 hover:bg-gray-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-gray-200 bg-white px-4 pt-3 pb-6 space-y-3">
          <Link
            to="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-gray-700 hover:text-forest-800 py-1"
          >
            Overview
          </Link>
          <a
            href="/#workflow"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-gray-700 hover:text-forest-800 py-1"
          >
            Exchange Model
          </a>
          <a
            href="/#roles"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-sm font-medium text-gray-700 hover:text-forest-800 py-1"
          >
            Participant Roles
          </a>

          <div className="pt-3 border-t border-gray-100">
            {isAuthenticated ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-gray-500 font-medium">Logged in as {user?.email}</span>
                  <span className={`agri-badge border ${roleBadgeColors[user?.role] || ''}`}>
                    {user?.role}
                  </span>
                </div>
                <Link
                  to={getDashboardPath()}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full text-center px-4 py-2 rounded-lg text-sm font-semibold text-white bg-forest-800 hover:bg-forest-900"
                >
                  Go to {user?.role} Portal
                </Link>
                <button
                  onClick={handleLogout}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-sm font-medium text-red-600 bg-red-50 border border-red-200"
                >
                  <LogOut className="w-4 h-4" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                <Link
                  to="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2 rounded-lg text-sm font-semibold text-forest-800 border border-forest-800"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-full text-center px-4 py-2 rounded-lg text-sm font-semibold text-white bg-forest-800"
                >
                  Join Exchange
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
