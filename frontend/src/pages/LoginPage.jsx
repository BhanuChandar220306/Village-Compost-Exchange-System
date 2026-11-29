import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Sprout, Lock, Mail, AlertCircle, ArrowRight, Loader2, ShieldCheck, Key } from 'lucide-react';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const redirectPath = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setLoading(true);

    try {
      const authData = await login(formData.email, formData.password);
      
      // Determine destination based on user role or previous intended path
      if (redirectPath && redirectPath !== '/unauthorized') {
        navigate(redirectPath, { replace: true });
      } else {
        switch (authData.role) {
          case 'ADMIN':
            navigate('/dashboard/admin', { replace: true });
            break;
          case 'PANCHAYAT':
            navigate('/dashboard/panchayat', { replace: true });
            break;
          case 'FARMER':
            navigate('/dashboard/farmer', { replace: true });
            break;
          case 'COLLECTOR':
            navigate('/dashboard/collector', { replace: true });
            break;
          case 'HOUSEHOLD':
          default:
            navigate('/dashboard/household', { replace: true });
            break;
        }
      }
    } catch (err) {
      console.error(err);
      if (err.response?.data?.message) {
        setErrorMessage(err.response.data.message);
      } else if (err.message) {
        setErrorMessage(err.message);
      } else {
        setErrorMessage('Failed to sign in. Please verify your credentials and network connection.');
      }
    } finally {
      setLoading(false);
    }
  };

  const fillQuickCredentials = (email, password) => {
    setFormData({ email, password });
    setErrorMessage('');
  };

  return (
    <div className="min-h-[85vh] flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full space-y-8 bg-white p-8 sm:p-10 rounded-2xl border border-gray-200 shadow-xl">
        <div className="text-center">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-forest-800 text-white shadow-lg mb-4">
            <Sprout className="w-8 h-8 text-emerald-300" />
          </div>
          <h2 className="text-2xl font-extrabold text-forest-950 tracking-tight">
            Sign In to Village Exchange
          </h2>
          <p className="mt-2 text-sm text-gray-500">
            Access your organic waste contribution or compost portal
          </p>
        </div>

        {errorMessage && (
          <div className="rounded-xl bg-red-50 border border-red-200 p-4 flex items-start gap-3 text-red-700 text-sm">
            <AlertCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1">{errorMessage}</div>
          </div>
        )}

        {/* Quick Demo Credentials Box */}
        <div className="bg-forest-50/70 border border-forest-100 rounded-xl p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-forest-900">
            <Key className="w-3.5 h-3.5 text-forest-700" />
            <span>Quick Test Credentials:</span>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <button
              type="button"
              onClick={() => fillQuickCredentials('household@village.org', 'Household@123')}
              className="py-1.5 px-2 bg-white hover:bg-forest-100 border border-forest-200 rounded text-left font-mono text-green-800 transition-colors"
            >
              <div className="font-bold">HOUSEHOLD</div>
              <div className="text-gray-500 truncate">household@village.org</div>
            </button>
            <button
              type="button"
              onClick={() => fillQuickCredentials('collector@village.org', 'Collector@123')}
              className="py-1.5 px-2 bg-white hover:bg-forest-100 border border-forest-200 rounded text-left font-mono text-amber-800 transition-colors"
            >
              <div className="font-bold">COLLECTOR</div>
              <div className="text-gray-500 truncate">collector@village.org</div>
            </button>
            <button
              type="button"
              onClick={() => fillQuickCredentials('farmer@village.org', 'Farmer@123')}
              className="py-1.5 px-2 bg-white hover:bg-forest-100 border border-forest-200 rounded text-left font-mono text-emerald-800 transition-colors"
            >
              <div className="font-bold">FARMER</div>
              <div className="text-gray-500 truncate">farmer@village.org</div>
            </button>
            <button
              type="button"
              onClick={() => fillQuickCredentials('admin@villagecompost.org', 'Admin@123')}
              className="py-1.5 px-2 bg-white hover:bg-forest-100 border border-forest-200 rounded text-left font-mono text-purple-800 transition-colors"
            >
              <div className="font-bold">ADMIN</div>
              <div className="text-gray-500 truncate">admin@villagecompost.org</div>
            </button>
          </div>
        </div>

        <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Mail className="w-5 h-5" />
              </div>
              <input
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="name@village.org"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-transparent text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-gray-400">
                <Lock className="w-5 h-5" />
              </div>
              <input
                type="password"
                required
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-300 focus:outline-none focus:ring-2 focus:ring-forest-600 focus:border-transparent text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-sm font-semibold text-white bg-forest-800 hover:bg-forest-900 focus:outline-none focus:ring-2 focus:ring-forest-500 focus:ring-offset-2 shadow-md transition-all disabled:opacity-70 cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Authenticating...</span>
              </>
            ) : (
              <>
                <span>Sign In to Portal</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-gray-100 text-center">
          <p className="text-sm text-gray-600">
            Don't have an exchange account yet?{' '}
            <Link to="/register" className="font-semibold text-forest-800 hover:text-emerald-700 underline">
              Register here
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
