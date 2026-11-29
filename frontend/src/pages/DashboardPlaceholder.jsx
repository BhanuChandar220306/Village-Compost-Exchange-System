import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/auth';
import {
  Shield,
  Truck,
  Wheat,
  Home,
  CheckCircle,
  AlertCircle,
  RefreshCw,
  User,
  Key,
  Database,
  Calendar,
  Layers,
  Sparkles
} from 'lucide-react';

const roleMeta = {
  ADMIN: {
    title: 'Admin Control Center',
    subtitle: 'Village Compost Exchange Governance & System Management',
    icon: Shield,
    badgeBg: 'bg-purple-100 text-purple-800 border-purple-200',
    headerBg: 'from-purple-900 to-indigo-950',
    endpoint: 'admin',
    phase2Info: 'Phase 2 will unlock: Stakeholder approval queues, community compost inventory management, batch quality certificates, and allocation rules.'
  },
  FARMER: {
    title: 'Farmer Compost Portal',
    subtitle: 'Agricultural Soil Enrichment & Organic Allocation Management',
    icon: Wheat,
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    headerBg: 'from-forest-900 to-emerald-950',
    endpoint: 'farmer',
    phase2Info: 'Phase 2 will unlock: Compost allocation requests, field crop planning, compost maturity certificates, and batch delivery tracking.'
  },
  COLLECTOR: {
    title: 'Collector Dispatch Portal',
    subtitle: 'Sector Pickup Scheduling, Waste Weighing & Delivery Routes',
    icon: Truck,
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-200',
    headerBg: 'from-amber-950 to-stone-900',
    endpoint: 'collector',
    phase2Info: 'Phase 2 will unlock: Sector pickup route maps, digital scale weight verification, batch QR generator, and transit logs.'
  },
  HOUSEHOLD: {
    title: 'Household Waste Portal',
    subtitle: 'Domestic Organic Waste Contribution & Credit Points Tracking',
    icon: Home,
    badgeBg: 'bg-green-100 text-green-800 border-green-200',
    headerBg: 'from-forest-900 to-teal-950',
    endpoint: 'household',
    phase2Info: 'Phase 2 will unlock: Daily kitchen waste drop-off logging, reward exchange credit points, pickup schedules, and community leaderboard.'
  }
};

export default function DashboardPlaceholder({ role }) {
  const { user } = useAuth();
  const meta = roleMeta[role] || roleMeta.HOUSEHOLD;
  const RoleIcon = meta.icon;

  const [testResult, setTestResult] = useState({ loading: false, data: null, error: null });

  const runRoleAuthorizationTest = async () => {
    setTestResult({ loading: true, data: null, error: null });
    try {
      const res = await authApi.testRoleAccess(meta.endpoint);
      setTestResult({ loading: false, data: res, error: null });
    } catch (err) {
      setTestResult({
        loading: false,
        data: null,
        error: err.response?.data?.message || err.message || 'Authorization failed'
      });
    }
  };

  useEffect(() => {
    runRoleAuthorizationTest();
  }, [role]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header Banner */}
      <div className={`rounded-3xl bg-gradient-to-r ${meta.headerBg} text-white p-8 sm:p-10 shadow-xl relative overflow-hidden`}>
        <div className="absolute right-0 top-0 translate-x-10 -translate-y-10 opacity-10 pointer-events-none">
          <RoleIcon className="w-80 h-80" />
        </div>

        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className={`agri-badge border ${meta.badgeBg}`}>
              ROLE: {role}
            </span>
            <span className="px-3 py-1 rounded-full bg-white/10 backdrop-blur-md text-emerald-300 text-xs font-mono border border-white/10">
              Foundational Phase 1
            </span>
          </div>

          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
            {meta.title}
          </h1>
          <p className="text-gray-300 text-base max-w-2xl">
            {meta.subtitle}
          </p>

          <div className="pt-2 text-xs text-gray-300 flex items-center gap-2">
            <span>Welcome, <strong className="text-white">{user?.fullName || user?.name}</strong> ({user?.email})</span>
          </div>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* User Profile & Session info */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center gap-3 border-b border-gray-100 pb-4">
              <div className="w-10 h-10 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-800">
                <User className="w-5 h-5 text-forest-700" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900 text-sm">Authenticated Identity Details</h3>
                <p className="text-xs text-gray-500">Decoded from database persistence</p>
              </div>
            </div>

            <div className="space-y-3 text-xs">
              <div className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500 font-medium">Database ID:</span>
                <span className="font-mono text-gray-800">#{user?.id}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500 font-medium">Full Name:</span>
                <span className="font-semibold text-gray-900">{user?.fullName || user?.name}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500 font-medium">Email Address:</span>
                <span className="font-mono text-gray-800">{user?.email}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500 font-medium">Phone:</span>
                <span className="text-gray-800">{user?.phone || 'Not provided'}</span>
              </div>
              <div className="flex justify-between py-1.5 border-b border-gray-50">
                <span className="text-gray-500 font-medium">Assigned Sector / Address:</span>
                <span className="text-gray-800">{user?.address || 'General Village Area'}</span>
              </div>
              <div className="flex justify-between py-1.5">
                <span className="text-gray-500 font-medium">Account Status:</span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                  {user?.status || 'ACTIVE'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-forest-50/60 rounded-2xl border border-forest-100 p-6 space-y-3 text-xs">
            <div className="flex items-center gap-2 font-bold text-forest-950">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              <span>Phase 2 Functional Roadmap</span>
            </div>
            <p className="text-forest-900 leading-relaxed">
              {meta.phase2Info}
            </p>
          </div>
        </div>

        {/* Live Backend Authorization Tester */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-800">
                  <Key className="w-5 h-5 text-forest-700" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-sm">Spring Security Role Authorization Verification</h3>
                  <p className="text-xs text-gray-500">Live call to secured endpoint: /api/v1/test/{meta.endpoint}</p>
                </div>
              </div>
              <button
                onClick={runRoleAuthorizationTest}
                disabled={testResult.loading}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-forest-50 hover:bg-forest-100 text-forest-800 text-xs font-semibold border border-forest-200 transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${testResult.loading ? 'animate-spin' : ''}`} />
                <span>Retest</span>
              </button>
            </div>

            {testResult.loading && (
              <div className="p-6 text-center text-gray-500 text-xs">
                <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-forest-700" />
                Validating JWT bearer token with Spring Security...
              </div>
            )}

            {testResult.data && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 space-y-3">
                <div className="flex items-center gap-2 text-emerald-800 font-semibold text-xs">
                  <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>200 OK — Role Authorization Verified!</span>
                </div>
                <div className="bg-white/80 rounded-lg p-3 font-mono text-[11px] text-gray-800 border border-emerald-100">
                  <pre className="whitespace-pre-wrap">{JSON.stringify(testResult.data, null, 2)}</pre>
                </div>
              </div>
            )}

            {testResult.error && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-4 space-y-2">
                <div className="flex items-center gap-2 text-red-800 font-semibold text-xs">
                  <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
                  <span>Authorization Check Failed</span>
                </div>
                <p className="text-xs text-red-700">{testResult.error}</p>
              </div>
            )}

            <div className="p-4 rounded-xl bg-gray-50 border border-gray-200 text-xs text-gray-600 space-y-2">
              <span className="font-semibold text-gray-900 block">Security Verification Criteria:</span>
              <ul className="list-disc pl-5 space-y-1">
                <li>Authentication is verified via Bearer header in <code className="text-forest-800 font-mono">Authorization: Bearer &lt;token&gt;</code>.</li>
                <li>Spring Security <code className="text-forest-800 font-mono">@PreAuthorize("hasRole('{role}')")</code> confirms current authority.</li>
                <li>Any token tampering or role mismatch yields an instant <code className="text-red-700 font-mono">403 Forbidden</code>.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
