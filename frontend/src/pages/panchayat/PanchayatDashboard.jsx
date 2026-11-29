import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { panchayatApi } from '../../api/panchayat';
import {
  Landmark,
  Download,
  Users,
  Recycle,
  Sparkles,
  Trophy,
  Calendar,
  Layers,
  TrendingUp,
  MapPin,
  RefreshCw,
  FileSpreadsheet,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Wheat
} from 'lucide-react';

export default function PanchayatDashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [downloading, setDownloading] = useState(false);
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState('');

  const fetchDashboard = async () => {
    try {
      setLoading(true);
      setError('');
      const res = await panchayatApi.getDashboard();
      if (res.success) {
        setDashboard(res.data);
      } else {
        setError(res.message || 'Failed to load Panchayat dashboard data');
      }
    } catch (err) {
      console.error('Panchayat dashboard fetch error:', err);
      setError(err.response?.data?.message || 'Error fetching village analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const handleExportCsv = async () => {
    try {
      setDownloading(true);
      const blob = await panchayatApi.exportWasteSummaryCsv(dashboard?.assignedVillage || '');
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'text/csv;charset=utf-8;' }));
      const link = document.createElement('a');
      link.href = url;
      const vName = (dashboard?.assignedVillage || 'village').toLowerCase().replace(/\s+/g, '_');
      link.setAttribute('download', `village_waste_summary_${vName}.csv`);
      document.body.appendChild(link);
      link.click();
      link.parentNode.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Failed to export CSV:', err);
      alert('Failed to export CSV summary. Please try again.');
    } finally {
      setDownloading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6">
        <div className="flex flex-col items-center gap-3">
          <RefreshCw className="w-8 h-8 text-emerald-600 animate-spin" />
          <p className="text-sm font-medium text-gray-600">Loading village governance data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto p-6 sm:p-8">
        <div className="p-6 bg-red-50 border border-red-200 rounded-2xl text-center">
          <p className="text-red-700 font-medium mb-3">{error}</p>
          <button
            onClick={fetchDashboard}
            className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8faf7] pb-16">
      {/* Top Banner */}
      <div className="bg-forest-900 text-white border-b border-forest-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="p-3 bg-forest-800 rounded-2xl border border-forest-700/60 shadow-inner">
                <Landmark className="w-8 h-8 text-emerald-400" />
              </div>
              <div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                    {dashboard?.assignedVillage} Panchayat Governance
                  </h1>
                  <span className="px-3 py-1 text-xs font-semibold rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Official Village Scope
                  </span>
                </div>
                <p className="text-emerald-200/90 text-sm mt-1 flex items-center gap-2">
                  <span>{dashboard?.officeName}</span>
                  <span>•</span>
                  <span>{dashboard?.designation}</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={fetchDashboard}
                className="p-2.5 bg-forest-800 hover:bg-forest-700 text-emerald-200 rounded-xl transition border border-forest-700"
                title="Refresh Analytics"
              >
                <RefreshCw className="w-5 h-5" />
              </button>
              <button
                onClick={handleExportCsv}
                disabled={downloading}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-forest-950 font-semibold rounded-xl text-sm shadow-md hover:shadow-lg transition disabled:opacity-50"
              >
                {downloading ? (
                  <RefreshCw className="w-4 h-4 animate-spin" />
                ) : (
                  <FileSpreadsheet className="w-4 h-4" />
                )}
                <span>Export CSV Report</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-8 space-y-8">
        {/* KPI Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {/* Household Engagement */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Households</span>
              <div className="p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                <Users className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-gray-900">
                {dashboard?.totalRegisteredHouseholds || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                <span className="font-semibold text-emerald-600">{dashboard?.totalActiveHouseholds || 0} active</span> donors
              </p>
            </div>
          </div>

          {/* Total Verified Waste */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Waste Diverted</span>
              <div className="p-2 bg-amber-50 text-amber-700 rounded-xl">
                <Recycle className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-gray-900">
                {Number(dashboard?.totalWasteCollectedKg || 0).toFixed(1)} <span className="text-sm font-medium text-gray-500">kg</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">Verified organic collection</p>
            </div>
          </div>

          {/* Traceable Compost Output */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Traceable Compost</span>
              <div className="p-2 bg-forest-50 text-forest-800 rounded-xl">
                <Sparkles className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-gray-900">
                {Number(dashboard?.totalTraceableCompostKg || 0).toFixed(1)} <span className="text-sm font-medium text-gray-500">kg</span>
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Distributed: <span className="font-semibold text-forest-800">{Number(dashboard?.totalCompostDistributedKg || 0).toFixed(1)} kg</span>
              </p>
            </div>
          </div>

          {/* Community Points Reward */}
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs hover:shadow-md transition">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Community Points</span>
              <div className="p-2 bg-purple-50 text-purple-700 rounded-xl">
                <Trophy className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4">
              <div className="text-2xl font-black text-gray-900">
                {dashboard?.totalPointsAwarded || 0}
              </div>
              <p className="text-xs text-gray-500 mt-1">
                Redeemed: <span className="font-semibold text-purple-700">{dashboard?.totalPointsRedeemed || 0} pts</span>
              </p>
            </div>
          </div>
        </div>

        {/* Section: Waste Composition & Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Waste Composition Breakdown */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <Layers className="w-5 h-5 text-emerald-600" />
                Waste Category Breakdown
              </h2>
              <span className="text-xs font-medium text-gray-500">
                {dashboard?.wasteCategoryBreakdown?.length || 0} categories
              </span>
            </div>

            {dashboard?.wasteCategoryBreakdown?.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">No waste collection data recorded yet.</p>
            ) : (
              <div className="space-y-4">
                {dashboard?.wasteCategoryBreakdown?.map((item) => (
                  <div key={item.category} className="space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium">
                      <span className="text-gray-800 font-semibold">{item.categoryDisplayName}</span>
                      <span className="text-gray-600">
                        {Number(item.totalWeightKg).toFixed(1)} kg ({item.percentage}%) • {item.collectionCount} pickups
                      </span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-2.5 overflow-hidden">
                      <div
                        className="bg-emerald-600 h-2.5 rounded-full transition-all duration-500"
                        style={{ width: `${Math.min(100, Math.max(item.percentage, 4))}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Monthly Trends */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-blue-600" />
                Monthly Collection Volume
              </h2>
              <span className="text-xs font-medium text-gray-500">Historical trend</span>
            </div>

            {dashboard?.monthlyTrends?.length === 0 ? (
              <p className="text-sm text-gray-500 py-8 text-center">No monthly collection records available.</p>
            ) : (
              <div className="space-y-4">
                {dashboard?.monthlyTrends?.map((trend) => (
                  <div key={trend.month} className="p-3.5 bg-gray-50/80 rounded-xl border border-gray-100 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-100 text-blue-700 rounded-lg">
                        <Calendar className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-sm font-bold text-gray-900">{trend.month}</div>
                        <div className="text-xs text-gray-500">{trend.collectionCount} completed collections</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-base font-black text-gray-900">{Number(trend.wasteCollectedKg).toFixed(1)}</span>
                      <span className="text-xs text-gray-500 ml-1">kg</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Section: Recent Village Activity Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Recent Collections */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs">
            <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Recycle className="w-4 h-4 text-emerald-600" />
              Recent Verified Collections
            </h3>
            {dashboard?.recentCollections?.length === 0 ? (
              <p className="text-sm text-gray-500 py-6 text-center">No recent collections in this village.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                    <tr>
                      <th className="py-2.5 px-3">Donor</th>
                      <th className="py-2.5 px-3">Category</th>
                      <th className="py-2.5 px-3">Weight</th>
                      <th className="py-2.5 px-3">Collector</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {dashboard?.recentCollections?.map((col) => (
                      <tr key={col.id} className="hover:bg-gray-50/50">
                        <td className="py-2.5 px-3 font-medium text-gray-900">{col.householdName}</td>
                        <td className="py-2.5 px-3 text-gray-600">{col.wasteCategoryDisplayName}</td>
                        <td className="py-2.5 px-3 font-semibold text-emerald-700">{col.actualQuantity} kg</td>
                        <td className="py-2.5 px-3 text-gray-500">{col.collectorName}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Recent Reward Redemptions */}
          <div className="bg-white rounded-2xl p-6 border border-gray-200/80 shadow-xs">
            <h3 className="text-base font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Trophy className="w-4 h-4 text-purple-600" />
              Recent Reward Redemptions
            </h3>
            {dashboard?.recentRedemptions?.length === 0 ? (
              <p className="text-sm text-gray-500 py-6 text-center">No recent reward redemptions from village households.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                    <tr>
                      <th className="py-2.5 px-3">Household</th>
                      <th className="py-2.5 px-3">Item</th>
                      <th className="py-2.5 px-3">Points</th>
                      <th className="py-2.5 px-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {dashboard?.recentRedemptions?.map((r) => (
                      <tr key={r.id} className="hover:bg-gray-50/50">
                        <td className="py-2.5 px-3 font-medium text-gray-900">{r.householdName}</td>
                        <td className="py-2.5 px-3 text-gray-600 truncate max-w-[140px]">{r.rewardName}</td>
                        <td className="py-2.5 px-3 font-semibold text-purple-700">{r.pointsSpent} pts</td>
                        <td className="py-2.5 px-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                              r.redemptionStatus === 'FULFILLED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : r.redemptionStatus === 'APPROVED'
                                ? 'bg-blue-100 text-blue-800'
                                : r.redemptionStatus === 'REJECTED'
                                ? 'bg-red-100 text-red-800'
                                : r.redemptionStatus === 'CANCELLED'
                                ? 'bg-gray-100 text-gray-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {r.redemptionStatus}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
