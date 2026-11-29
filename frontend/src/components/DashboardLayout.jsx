import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Sprout,
  Menu,
  X,
  User,
  LogOut,
  ChevronRight,
  ShieldCheck,
  Home,
  Truck
} from 'lucide-react';

export default function DashboardLayout({
  roleTitle,
  roleSubtitle,
  roleBadgeColor = 'bg-forest-100 text-forest-800',
  navItems = [],
  activeTab,
  onTabChange,
  children
}) {
  const { user, logout } = useAuth();
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#f8faf7] flex flex-col">
      <div className="flex-1 flex max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 gap-8">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex flex-col w-64 shrink-0 bg-white rounded-2xl border border-gray-200/80 shadow-xs p-5 justify-between">
          <div className="space-y-6">
            {/* Role Header */}
            <div className="pb-4 border-b border-gray-100">
              <span className={`agri-badge border ${roleBadgeColor} mb-2`}>
                {user?.role} PORTAL
              </span>
              <h2 className="text-base font-bold text-forest-950 leading-tight">
                {roleTitle}
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">{roleSubtitle}</p>
            </div>

            {/* Nav list */}
            <nav className="space-y-1.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => onTabChange(item.id)}
                    className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-forest-800 text-white shadow-xs'
                        : 'text-gray-600 hover:text-forest-900 hover:bg-forest-50/70'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <Icon className={`w-4 h-4 ${isActive ? 'text-emerald-300' : 'text-gray-500'}`} />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? 'bg-emerald-500 text-forest-950'
                            : 'bg-forest-100 text-forest-800'
                        }`}
                      >
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>

          {/* User Account Card at bottom */}
          <div className="pt-4 border-t border-gray-100 space-y-3">
            <div className="p-3 bg-gray-50/80 rounded-xl border border-gray-100">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-forest-100 text-forest-800 flex items-center justify-center font-bold text-xs shrink-0">
                  {user?.fullName?.charAt(0) || 'U'}
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-gray-900 truncate">{user?.fullName}</div>
                  <div className="text-[11px] text-gray-500 truncate">{user?.email}</div>
                </div>
              </div>
              <div className="mt-2 text-[10px] text-gray-500 flex items-center justify-between">
                <span>Location:</span>
                <span className="font-semibold text-gray-700 truncate max-w-[110px]">{user?.address || 'Village Center'}</span>
              </div>
            </div>

            <button
              onClick={logout}
              className="w-full flex items-center justify-center gap-2 py-2 px-3 rounded-lg text-xs font-semibold text-gray-600 hover:text-red-700 hover:bg-red-50 border border-transparent hover:border-red-200 transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </aside>

        {/* Mobile Navigation Drawer Trigger */}
        <div className="lg:hidden w-full mb-2">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-gray-200 shadow-xs">
            <div className="flex items-center gap-2">
              <span className={`agri-badge border ${roleBadgeColor}`}>
                {user?.role}
              </span>
              <span className="text-xs font-bold text-gray-900">{roleTitle}</span>
            </div>
            <button
              onClick={() => setMobileSidebarOpen(!mobileSidebarOpen)}
              className="p-2 rounded-lg bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center gap-1.5 text-xs font-semibold"
            >
              <Menu className="w-4 h-4" />
              <span>Menu</span>
            </button>
          </div>

          {/* Mobile Tab Pills */}
          {mobileSidebarOpen && (
            <div className="mt-2 bg-white rounded-xl border border-gray-200 p-3 shadow-md space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => {
                      onTabChange(item.id);
                      setMobileSidebarOpen(false);
                    }}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold ${
                      isActive ? 'bg-forest-800 text-white' : 'text-gray-700 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </div>
                    {item.badge !== undefined && item.badge > 0 && (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-400 text-forest-950">
                        {item.badge}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Main Content Area */}
        <main className="flex-1 w-full min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
