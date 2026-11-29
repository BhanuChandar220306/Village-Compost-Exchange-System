import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authApi } from '../api/auth';
import {
  Sprout,
  ArrowRight,
  ShieldCheck,
  Truck,
  Wheat,
  Home,
  CheckCircle2,
  RefreshCw,
  Server,
  Zap,
  Award,
  Users
} from 'lucide-react';

export default function LandingPage() {
  const { isAuthenticated, user } = useAuth();
  const [backendStatus, setBackendStatus] = useState({ loading: true, online: false, data: null });

  useEffect(() => {
    checkBackendHealth();
  }, []);

  const checkBackendHealth = async () => {
    setBackendStatus({ loading: true, online: false, data: null });
    try {
      const res = await authApi.testPublicAccess();
      setBackendStatus({ loading: false, online: true, data: res.message });
    } catch (err) {
      setBackendStatus({
        loading: false,
        online: false,
        data: err.message || 'Cannot reach Spring Boot server at :8080'
      });
    }
  };

  const roles = [
    {
      title: 'Household Waste Depositor',
      role: 'HOUSEHOLD',
      icon: Home,
      tag: 'Producer & Segregator',
      color: 'border-green-200 hover:border-green-400 bg-white',
      badgeColor: 'bg-green-100 text-green-800',
      description: 'Log kitchen scraps and organic household waste. Earn community exchange credits towards enriched compost or village incentives.',
      actionText: 'Register as Household',
      link: '/register?role=HOUSEHOLD'
    },
    {
      title: 'Organic Waste Collector',
      role: 'COLLECTOR',
      icon: Truck,
      tag: 'Pickup & Verification',
      color: 'border-amber-200 hover:border-amber-400 bg-white',
      badgeColor: 'bg-amber-100 text-amber-800',
      description: 'Manage pickup routes across village sectors. Verify waste batches, record weights, and transfer raw materials to composting units.',
      actionText: 'Register as Collector',
      link: '/register?role=COLLECTOR'
    },
    {
      title: 'Agricultural Farmer',
      role: 'FARMER',
      icon: Wheat,
      tag: 'Beneficiary & Cultivator',
      color: 'border-emerald-200 hover:border-emerald-400 bg-white',
      badgeColor: 'bg-emerald-100 text-emerald-800',
      description: 'Request nutrient-rich organic compost batches for crops. Track batch curing stages and improve soil fertility sustainably.',
      actionText: 'Register as Farmer',
      link: '/register?role=FARMER'
    },
    {
      title: 'Panchayat & System Admin',
      role: 'ADMIN',
      icon: ShieldCheck,
      tag: 'Coordination & Audit',
      color: 'border-purple-200 hover:border-purple-400 bg-white',
      badgeColor: 'bg-purple-100 text-purple-800',
      description: 'Oversee village waste-to-compost pipeline, manage stakeholder approvals, monitor inventory thresholds, and verify safety protocols.',
      actionText: 'Admin Access',
      link: '/login'
    }
  ];

  const workflowSteps = [
    {
      step: '01',
      title: 'Segregation at Source',
      description: 'Households collect kitchen peels, green waste, and food residues separated from recyclables.'
    },
    {
      step: '02',
      title: 'Smart Neighborhood Pickup',
      description: 'Assigned collectors visit village sectors, weigh inputs, and log batch tokens in the exchange system.'
    },
    {
      step: '03',
      title: 'Scientific Aerobic Composting',
      description: 'Waste undergoes controlled thermophilic fermentation with moisture and temperature tracking.'
    },
    {
      step: '04',
      title: 'Equitable Farmer Distribution',
      description: 'Cured, lab-certified organic compost is delivered directly to local farmers to regenerate arable lands.'
    }
  ];

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-forest-950 text-white py-20 lg:py-28">
        {/* Background decorative pattern */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:20px_20px] pointer-events-none" />

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-forest-900/80 border border-emerald-500/30 text-emerald-300 text-xs font-semibold tracking-wide uppercase">
                <Sprout className="w-4 h-4 text-emerald-400" />
                Next-Gen Rural Circular Economy
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white leading-tight">
                Intelligent Village <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-green-300 to-teal-200">
                  Compost Exchange System
                </span>
              </h1>

              <p className="text-lg text-gray-300 max-w-2xl leading-relaxed">
                Transforming rural organic waste into agricultural wealth. A synchronized platform uniting <strong>Households</strong>, <strong>Collectors</strong>, <strong>Farmers</strong>, and <strong>Administrators</strong> to nurture soil vitality and zero-landfill communities.
              </p>

              <div className="flex flex-wrap gap-4 pt-4">
                {isAuthenticated ? (
                  <Link
                    to={
                      user?.role === 'ADMIN' ? '/dashboard/admin' :
                      user?.role === 'FARMER' ? '/dashboard/farmer' :
                      user?.role === 'COLLECTOR' ? '/dashboard/collector' : '/dashboard/household'
                    }
                    className="flex items-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold text-forest-950 bg-emerald-400 hover:bg-emerald-300 shadow-lg shadow-emerald-500/20 transition-all hover:translate-y-[-1px]"
                  >
                    <span>Enter {user?.role} Portal</span>
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                ) : (
                  <>
                    <Link
                      to="/register"
                      className="flex items-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold text-forest-950 bg-emerald-400 hover:bg-emerald-300 shadow-lg shadow-emerald-500/20 transition-all hover:translate-y-[-1px]"
                    >
                      <span>Join The Exchange</span>
                      <ArrowRight className="w-5 h-5" />
                    </Link>
                    <Link
                      to="/login"
                      className="flex items-center gap-2 px-6 py-3.5 rounded-xl text-base font-semibold text-white bg-forest-900 hover:bg-forest-800 border border-forest-700/80 transition-all"
                    >
                      <span>Sign In</span>
                    </Link>
                  </>
                )}
              </div>

              {/* Live Backend Connection Indicator */}
              <div className="pt-6 border-t border-forest-800/80 flex items-center gap-4 text-xs">
                <div className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${backendStatus.online ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                  <span className="text-gray-300 font-mono">
                    Spring Boot API: {backendStatus.online ? 'ONLINE (200 OK)' : backendStatus.loading ? 'CONNECTING...' : 'WAITING FOR BOOT'}
                  </span>
                </div>
                <button
                  onClick={checkBackendHealth}
                  className="text-emerald-400 hover:text-emerald-300 flex items-center gap-1 underline"
                  title="Ping API server"
                >
                  <RefreshCw className={`w-3 h-3 ${backendStatus.loading ? 'animate-spin' : ''}`} />
                  Ping
                </button>
              </div>
            </div>

            {/* Hero Quick Metrics card */}
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-forest-800 bg-forest-900/60 backdrop-blur-xl p-6 sm:p-8 space-y-6 shadow-2xl">
                <div className="flex items-center justify-between border-b border-forest-800 pb-4">
                  <span className="text-xs font-semibold text-emerald-400 uppercase tracking-wider">
                    Phase 1 Architecture Status
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[11px] font-mono border border-emerald-500/30">
                    Production Core Ready
                  </span>
                </div>

                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-white">Full Stack Security Pipeline</h4>
                      <p className="text-xs text-gray-400">Spring Security + JWT stateless auth with BCrypt salted password hashing.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-white">PostgreSQL Enterprise Store</h4>
                      <p className="text-xs text-gray-400">Layered JPA/Hibernate persistence with auto-seeded system administrator.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-white">4 Distinct Role Workspaces</h4>
                      <p className="text-xs text-gray-400">Role-governed authorization for Households, Collectors, Farmers, and Panchayat Admin.</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-sm font-semibold text-white">Vite + Tailwind Responsive UI</h4>
                      <p className="text-xs text-gray-400">Fast client bundle with route guarding and stateful token persistence.</p>
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-forest-800">
                  <div className="p-3 rounded-xl bg-forest-950/80 border border-forest-800 text-xs text-gray-300 flex items-center justify-between">
                    <span>Default Admin Seed:</span>
                    <span className="font-mono text-emerald-300">admin@villagecompost.org</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Role Architecture Section */}
      <section id="roles" className="py-20 bg-gray-50/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold tracking-wide uppercase">
              Decentralized Roles
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-forest-950 tracking-tight">
              Four Stakeholders, One Sustainable Ecosystem
            </h2>
            <p className="text-base text-gray-600">
              Every participant plays a defined role protected by role-based access control and specific operational permissions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {roles.map((r) => {
              const Icon = r.icon;
              return (
                <div
                  key={r.role}
                  className={`rounded-2xl border p-6 flex flex-col justify-between transition-all duration-200 hover:shadow-lg ${r.color}`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-12 h-12 rounded-xl bg-forest-50 border border-forest-100 flex items-center justify-center text-forest-800">
                        <Icon className="w-6 h-6 text-forest-700" />
                      </div>
                      <span className={`agri-badge ${r.badgeColor}`}>
                        {r.role}
                      </span>
                    </div>

                    <div>
                      <span className="text-xs font-medium text-emerald-700 uppercase tracking-wider block">
                        {r.tag}
                      </span>
                      <h3 className="text-lg font-bold text-gray-900 mt-1">
                        {r.title}
                      </h3>
                    </div>

                    <p className="text-sm text-gray-600 leading-relaxed">
                      {r.description}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-gray-100">
                    <Link
                      to={r.link}
                      className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest-800 hover:text-emerald-700 group transition-colors"
                    >
                      <span>{r.actionText}</span>
                      <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Exchange Workflow Section */}
      <section id="workflow" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
            <span className="inline-block px-3 py-1 rounded-full bg-forest-100 text-forest-800 text-xs font-semibold tracking-wide uppercase">
              The Circular Pipeline
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-forest-950 tracking-tight">
              From Kitchen Residue to Harvest Yield
            </h2>
            <p className="text-base text-gray-600">
              Transparent, accountable transformation of organic biomass through community coordination.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 relative">
            {workflowSteps.map((item, index) => (
              <div key={item.step} className="relative group">
                <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200/80 hover:border-emerald-300 transition-colors h-full flex flex-col justify-between">
                  <div>
                    <span className="text-3xl font-extrabold text-forest-800/20 group-hover:text-emerald-500/30 transition-colors">
                      {item.step}
                    </span>
                    <h3 className="text-base font-bold text-gray-900 mt-2 mb-2">
                      {item.title}
                    </h3>
                    <p className="text-sm text-gray-600 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Full Stack Architecture Overview */}
      <section id="tech" className="py-20 bg-[#f4f7f4] border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <span className="inline-block px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-semibold tracking-wide uppercase">
                Technical Blueprint
              </span>
              <h2 className="text-3xl font-extrabold text-forest-950 tracking-tight">
                Enterprise Standards for Village Infrastructure
              </h2>
              <p className="text-base text-gray-600 leading-relaxed">
                Engineered with industry-standard Spring Boot backend micro-architecture, PostgreSQL 18 relational storage, stateless JWT authentication, and responsive modern React frontend.
              </p>

              <div className="grid grid-cols-2 gap-4 pt-4">
                <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-xs">
                  <div className="font-mono text-xs text-forest-700 font-bold">BACKEND</div>
                  <div className="text-sm font-semibold text-gray-900 mt-1">Java 21 + Spring Boot 3.3.5</div>
                  <div className="text-xs text-gray-500 mt-0.5">JPA/Hibernate, Spring Security</div>
                </div>
                <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-xs">
                  <div className="font-mono text-xs text-emerald-700 font-bold">FRONTEND</div>
                  <div className="text-sm font-semibold text-gray-900 mt-1">React 18 + Vite 6</div>
                  <div className="text-xs text-gray-500 mt-0.5">Tailwind CSS, Axios, Lucide</div>
                </div>
                <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-xs">
                  <div className="font-mono text-xs text-amber-700 font-bold">DATABASE</div>
                  <div className="text-sm font-semibold text-gray-900 mt-1">PostgreSQL 18</div>
                  <div className="text-xs text-gray-500 mt-0.5">ACID compliance, clean schema</div>
                </div>
                <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-xs">
                  <div className="font-mono text-xs text-purple-700 font-bold">SECURITY</div>
                  <div className="text-sm font-semibold text-gray-900 mt-1">JWT + BCrypt</div>
                  <div className="text-xs text-gray-500 mt-0.5">Role-based guards & CORS</div>
                </div>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="p-8 rounded-2xl bg-forest-900 text-white shadow-xl space-y-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400">
                    <Server className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white text-base">Backend Verification Console</h3>
                    <p className="text-xs text-gray-400">Live Phase 1 endpoints ready for testing</p>
                  </div>
                </div>

                <div className="space-y-2 font-mono text-xs">
                  <div className="p-2.5 rounded bg-forest-950/80 border border-forest-800 flex justify-between">
                    <span className="text-emerald-400 font-bold">POST</span>
                    <span className="text-gray-300">/api/v1/auth/register</span>
                    <span className="text-gray-500">Public</span>
                  </div>
                  <div className="p-2.5 rounded bg-forest-950/80 border border-forest-800 flex justify-between">
                    <span className="text-emerald-400 font-bold">POST</span>
                    <span className="text-gray-300">/api/v1/auth/login</span>
                    <span className="text-gray-500">Public</span>
                  </div>
                  <div className="p-2.5 rounded bg-forest-950/80 border border-forest-800 flex justify-between">
                    <span className="text-blue-400 font-bold">GET</span>
                    <span className="text-gray-300">/api/v1/auth/me</span>
                    <span className="text-amber-400">Bearer Token</span>
                  </div>
                  <div className="p-2.5 rounded bg-forest-950/80 border border-forest-800 flex justify-between">
                    <span className="text-blue-400 font-bold">GET</span>
                    <span className="text-gray-300">/api/v1/test/admin</span>
                    <span className="text-purple-400">ROLE_ADMIN</span>
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <Link
                    to="/login"
                    className="flex-1 text-center py-2.5 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-forest-950 font-semibold text-xs transition-colors"
                  >
                    Test Authentication
                  </Link>
                  <Link
                    to="/register"
                    className="flex-1 text-center py-2.5 px-4 rounded-lg bg-forest-800 hover:bg-forest-700 text-white font-semibold text-xs border border-forest-700 transition-colors"
                  >
                    Create Test Account
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
