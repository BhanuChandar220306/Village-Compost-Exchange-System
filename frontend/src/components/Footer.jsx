import React from 'react';
import { Sprout, Heart, Leaf, ShieldCheck, Database, Layers } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="bg-forest-950 text-gray-300 border-t border-forest-900 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand info */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-forest-800 flex items-center justify-center text-white shadow-md">
                <Sprout className="w-5 h-5 text-emerald-400" />
              </div>
              <span className="text-xl font-bold tracking-tight text-white">
                Intelligent Village Compost Exchange
              </span>
            </div>
            <p className="text-sm text-gray-400 max-w-md leading-relaxed">
              Empowering sustainable rural circular economies by connecting village households, municipal organic waste collectors, and local agricultural farmers through intelligent resource exchange and verified distribution.
            </p>
            <div className="flex items-center gap-3 pt-2">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-forest-900 text-xs font-mono text-emerald-300 border border-forest-800">
                <ShieldCheck className="w-3.5 h-3.5" /> Spring Security + JWT
              </span>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-forest-900 text-xs font-mono text-emerald-300 border border-forest-800">
                <Database className="w-3.5 h-3.5" /> PostgreSQL 18
              </span>
            </div>
          </div>

          {/* User Roles */}
          <div>
            <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3">
              Participant Roles
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                <span>Household Waste Depositors</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                <span>Designated Organic Collectors</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
                <span>Farming Beneficiaries</span>
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                <span>Panchayat Admin Coordination</span>
              </li>
            </ul>
          </div>

          {/* Foundation & Roadmap */}
          <div>
            <h4 className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-3">
              Phase 1 Architecture
            </h4>
            <ul className="space-y-2 text-sm text-gray-400">
              <li className="hover:text-white transition-colors">Spring Boot 3.3.5 REST API</li>
              <li className="hover:text-white transition-colors">Role-based BCrypt & JWT</li>
              <li className="hover:text-white transition-colors">PostgreSQL Native Persistence</li>
              <li className="hover:text-white transition-colors">Vite + React + Tailwind SaaS UI</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-forest-900 mt-10 pt-6 flex flex-col sm:flex-row justify-between items-center text-xs text-gray-500 gap-4">
          <p>© {new Date().getFullYear()} Intelligent Village Compost Exchange System. Built for Rural Sustainability.</p>
          <p className="flex items-center gap-1">
            Engineered with <Leaf className="w-3.5 h-3.5 text-emerald-400 inline" /> for green circular agriculture
          </p>
        </div>
      </div>
    </footer>
  );
}
