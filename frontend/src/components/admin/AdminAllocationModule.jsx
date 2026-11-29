import React, { useState, useEffect } from 'react';
import { farmerApi } from '../../api/farmer';
import Modal from '../Modal';
import {
  FileText,
  Sparkles,
  Truck,
  MapPin,
  TrendingUp,
  CheckCircle2,
  XCircle,
  Clock,
  AlertCircle,
  Plus,
  RefreshCw,
  Search,
  Filter,
  Award,
  Layers,
  Building2,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  BarChart3,
  Calendar,
  HelpCircle,
  Info
} from 'lucide-react';

export default function AdminAllocationModule({ subTab, showToast, refreshTrigger }) {
  // Data states
  const [farmerRequests, setFarmerRequests] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [distributions, setDistributions] = useState([]);
  const [villageDistances, setVillageDistances] = useState([]);
  const [demandAnalytics, setDemandAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  // Recommendations state
  const [selectedRequestForAlloc, setSelectedRequestForAlloc] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const [loadingRecs, setLoadingRecs] = useState(false);

  // Modals
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [targetReqToReject, setTargetReqToReject] = useState(null);
  const [rejectReason, setRejectReason] = useState('');

  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [selectedRecToConfirm, setSelectedRecToConfirm] = useState(null);
  const [confirmAllocQty, setConfirmAllocQty] = useState('');

  const [showDispatchModal, setShowDispatchModal] = useState(false);
  const [selectedDistToDispatch, setSelectedDistToDispatch] = useState(null);
  const [dispatchRemarks, setDispatchRemarks] = useState('');

  const [showDeliverModal, setShowDeliverModal] = useState(false);
  const [selectedDistToDeliver, setSelectedDistToDeliver] = useState(null);
  const [deliverRemarks, setDeliverRemarks] = useState('');

  const [showDistanceModal, setShowDistanceModal] = useState(false);
  const [distanceFormData, setDistanceFormData] = useState({
    sourceVillage: '',
    destinationVillage: '',
    distanceKm: '',
    active: true
  });

  // Filters
  const [requestStatusFilter, setRequestStatusFilter] = useState('ALL');

  const loadData = async () => {
    setLoading(true);
    try {
      // 1. Farmer requests
      try {
        const reqRes = await farmerApi.getAdminRequests();
        setFarmerRequests(reqRes.data || []);
      } catch (e) {
        setFarmerRequests([]);
      }

      // 2. Allocations
      try {
        const allocRes = await farmerApi.getAllocations();
        setAllocations(allocRes.data || []);
      } catch (e) {
        setAllocations([]);
      }

      // 3. Distributions
      try {
        const distRes = await farmerApi.getDistributions();
        setDistributions(distRes.data || []);
      } catch (e) {
        setDistributions([]);
      }

      // 4. Village Distances
      try {
        const distRes = await farmerApi.getVillageDistances();
        setVillageDistances(distRes.data || []);
      } catch (e) {
        setVillageDistances([]);
      }

      // 5. Demand Analytics
      try {
        const analyticsRes = await farmerApi.getDemandAnalytics();
        setDemandAnalytics(analyticsRes.data);
      } catch (e) {
        setDemandAnalytics(null);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [refreshTrigger]);

  // Request actions
  const handleApproveRequest = async (id) => {
    try {
      await farmerApi.approveRequest(id);
      showToast('Compost request approved for intelligent allocation');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Approval failed', 'error');
    }
  };

  const handleRejectRequest = async (e) => {
    e.preventDefault();
    if (!targetReqToReject || !rejectReason.trim()) return;
    try {
      await farmerApi.rejectRequest(targetReqToReject.id, rejectReason.trim());
      showToast('Compost request rejected with documented reason');
      setShowRejectModal(false);
      setTargetReqToReject(null);
      setRejectReason('');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Rejection failed', 'error');
    }
  };

  // Run Recommendation Engine
  const handleRunRecommendation = async (req) => {
    setSelectedRequestForAlloc(req);
    setLoadingRecs(true);
    try {
      const res = await farmerApi.getAllocationRecommendations(req.id);
      setRecommendations(res.data || []);
      if (!res.data || res.data.length === 0) {
        showToast('No certified inventory batches match this request currently', 'error');
      } else {
        showToast(`Generated ${res.data.length} candidate allocation recommendation(s)`);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to generate recommendations', 'error');
    } finally {
      setLoadingRecs(false);
    }
  };

  // Confirm Allocation
  const handleConfirmAllocation = async (e) => {
    e.preventDefault();
    if (!selectedRecToConfirm || !selectedRequestForAlloc) return;
    try {
      await farmerApi.confirmAllocation({
        requestId: selectedRequestForAlloc.id,
        inventoryId: selectedRecToConfirm.inventoryId,
        allocatedQuantityKg: parseFloat(confirmAllocQty),
        suitabilityScore: selectedRecToConfirm.suitabilityScore,
        allocationExplanation: selectedRecToConfirm.explanation
      });
      showToast('Allocation confirmed! Inventory stock reserved and distribution record created.');
      setShowConfirmModal(false);
      setSelectedRecToConfirm(null);
      setSelectedRequestForAlloc(null);
      setRecommendations([]);
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Allocation confirmation failed', 'error');
    }
  };

  // Dispatch Distribution
  const handleDispatch = async (e) => {
    e.preventDefault();
    if (!selectedDistToDispatch) return;
    try {
      await farmerApi.dispatchDistribution(selectedDistToDispatch.id, {
        dispatchedQuantityKg: selectedDistToDispatch.dispatchedQuantityKg,
        remarks: dispatchRemarks.trim()
      });
      showToast('Distribution marked as dispatched and loaded for farm delivery');
      setShowDispatchModal(false);
      setSelectedDistToDispatch(null);
      setDispatchRemarks('');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Dispatch failed', 'error');
    }
  };

  // Confirm Delivery
  const handleDeliver = async (e) => {
    e.preventDefault();
    if (!selectedDistToDeliver) return;
    try {
      await farmerApi.deliverDistribution(selectedDistToDeliver.id, {
        deliveredQuantityKg: selectedDistToDeliver.dispatchedQuantityKg,
        remarks: deliverRemarks.trim()
      });
      showToast('Compost delivery confirmed to farm');
      setShowDeliverModal(false);
      setSelectedDistToDeliver(null);
      setDeliverRemarks('');
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Delivery confirmation failed', 'error');
    }
  };

  // Create Village Distance
  const handleCreateDistance = async (e) => {
    e.preventDefault();
    try {
      await farmerApi.createVillageDistance({
        sourceVillage: distanceFormData.sourceVillage.trim(),
        destinationVillage: distanceFormData.destinationVillage.trim(),
        distanceKm: parseFloat(distanceFormData.distanceKm),
        active: distanceFormData.active
      });
      showToast('Village distance mapping saved');
      setShowDistanceModal(false);
      setDistanceFormData({ sourceVillage: '', destinationVillage: '', distanceKm: '', active: true });
      loadData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save distance', 'error');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'PENDING':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"><Clock className="w-3 h-3" /> Pending</span>;
      case 'APPROVED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200"><CheckCircle2 className="w-3 h-3" /> Approved</span>;
      case 'ALLOCATED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><Sparkles className="w-3 h-3" /> Allocated</span>;
      case 'PARTIALLY_ALLOCATED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200"><Sparkles className="w-3 h-3" /> Partial</span>;
      case 'DISPATCHED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200"><Truck className="w-3 h-3" /> Dispatched</span>;
      case 'DELIVERED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200"><CheckCircle2 className="w-3 h-3" /> Delivered</span>;
      case 'REJECTED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200"><XCircle className="w-3 h-3" /> Rejected</span>;
      case 'CANCELLED':
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 border border-gray-200"><XCircle className="w-3 h-3" /> Cancelled</span>;
      default:
        return <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">{status}</span>;
    }
  };

  const filteredRequests = farmerRequests.filter(r => {
    if (requestStatusFilter === 'ALL') return true;
    return r.requestStatus === requestStatusFilter;
  });

  return (
    <div className="space-y-6">
      {/* ========================================================
          SUB-TAB 1: FARMER COMPOST REQUESTS REVIEW
      ======================================================== */}
      {subTab === 'farmer-requests' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-forest-950">Farmer Compost Requests Review</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Review farmer compost demand, verify acreage application rates, and approve for intelligent allocation.
              </p>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 bg-gray-100 p-1 rounded-xl text-xs">
              {['ALL', 'PENDING', 'APPROVED', 'ALLOCATED', 'REJECTED'].map((f) => (
                <button
                  key={f}
                  onClick={() => setRequestStatusFilter(f)}
                  className={`px-3 py-1 rounded-lg font-bold transition-all cursor-pointer ${
                    requestStatusFilter === f
                      ? 'bg-white text-forest-900 shadow-xs'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          {filteredRequests.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center">
              <FileText className="w-10 h-10 mx-auto text-gray-300 mb-2" />
              <h3 className="text-sm font-bold text-gray-700">No requests found</h3>
              <p className="text-xs text-gray-500 mt-1">
                {requestStatusFilter === 'ALL'
                  ? 'No farmer compost requests have been submitted yet.'
                  : `No requests with status ${requestStatusFilter}`}
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500 font-bold uppercase tracking-wider">
                      <th className="py-3 px-4">Req #</th>
                      <th className="py-3 px-4">Farmer</th>
                      <th className="py-3 px-4">Quantity</th>
                      <th className="py-3 px-4">Crop & Soil</th>
                      <th className="py-3 px-4">Acreage</th>
                      <th className="py-3 px-4">Village</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {filteredRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-forest-50/30">
                        <td className="py-3.5 px-4 font-mono font-bold text-gray-800">REQ-{req.id}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-forest-950 block">{req.farmerName}</span>
                          <span className="text-[11px] text-gray-400 font-mono">{req.farmerPhone}</span>
                        </td>
                        <td className="py-3.5 px-4 font-black text-forest-950">{req.requestedQuantityKg} kg</td>
                        <td className="py-3.5 px-4">
                          <span className="font-bold text-gray-800 block">{req.cropType}</span>
                          <span className="text-[11px] text-gray-500">{req.soilTypeDisplay || req.soilType}</span>
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-gray-700">{req.farmSizeAcres} Acres</td>
                        <td className="py-3.5 px-4 text-gray-700">{req.village}</td>
                        <td className="py-3.5 px-4">{getStatusBadge(req.requestStatus)}</td>
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {req.requestStatus === 'PENDING' && (
                              <>
                                <button
                                  onClick={() => handleApproveRequest(req.id)}
                                  className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer"
                                  title="Approve for allocation"
                                >
                                  Approve
                                </button>
                                <button
                                  onClick={() => { setTargetReqToReject(req); setShowRejectModal(true); }}
                                  className="px-2.5 py-1 border border-red-200 text-red-600 hover:bg-red-50 rounded-lg text-xs font-bold transition-all cursor-pointer"
                                  title="Reject request with reason"
                                >
                                  Reject
                                </button>
                              </>
                            )}
                            {req.requestStatus === 'APPROVED' && (
                              <button
                                onClick={() => handleRunRecommendation(req)}
                                className="px-2.5 py-1 bg-forest-800 hover:bg-forest-900 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1"
                              >
                                <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                                <span>Allocate</span>
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          SUB-TAB 2: INTELLIGENT ALLOCATION ENGINE
      ======================================================== */}
      {subTab === 'allocation-engine' && (
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
            <h2 className="text-base font-bold text-forest-950">Intelligent Compost Allocation Engine</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Explainable multi-criteria scoring algorithm: Crop & Soil Compatibility (30 pts), Village Proximity (20 pts), Application Rate (20 pts), Inventory Quality (20 pts), and Fairness (10 pts).
            </p>

            {/* Select Approved Request Dropdown */}
            <div className="mt-4 flex flex-col sm:flex-row sm:items-center gap-3">
              <span className="text-xs font-bold text-gray-700 shrink-0">Select Approved Request:</span>
              <select
                value={selectedRequestForAlloc ? selectedRequestForAlloc.id : ''}
                onChange={(e) => {
                  const r = farmerRequests.find(item => item.id === parseInt(e.target.value, 10));
                  if (r) handleRunRecommendation(r);
                }}
                className="text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden max-w-md w-full"
              >
                <option value="">-- Choose an approved farmer request --</option>
                {farmerRequests
                  .filter(r => r.requestStatus === 'APPROVED' || r.requestStatus === 'PARTIALLY_ALLOCATED')
                  .map(r => (
                    <option key={r.id} value={r.id}>
                      REQ-{r.id}: {r.farmerName} ({r.requestedQuantityKg} kg for {r.cropType} in {r.village})
                    </option>
                  ))}
              </select>
            </div>
          </div>

          {/* Recommendations Result View */}
          {loadingRecs ? (
            <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center">
              <RefreshCw className="w-8 h-8 text-forest-800 animate-spin mx-auto mb-2" />
              <p className="text-xs font-bold text-gray-700">Evaluating Certified Batches against Soil Matrix...</p>
            </div>
          ) : recommendations.length > 0 ? (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold text-forest-950">
                  Candidate Allocation Recommendations for REQ-{selectedRequestForAlloc?.id} ({selectedRequestForAlloc?.farmerName})
                </h3>
                <span className="text-xs font-bold text-emerald-700">
                  {recommendations.length} Certified Batches Ranked
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {recommendations.map((rec, idx) => (
                  <div
                    key={rec.inventoryId}
                    className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between ${
                      idx === 0 ? 'border-emerald-500 ring-2 ring-emerald-500/20' : 'border-gray-200/80'
                    }`}
                  >
                    <div>
                      {/* Top Rank Badge */}
                      <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                          {idx === 0 && (
                            <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-600 text-white uppercase tracking-wider">
                              Top Recommendation
                            </span>
                          )}
                          <span className="font-mono text-xs font-bold text-forest-950 bg-forest-50 px-2 py-0.5 rounded">
                            {rec.batchCode}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-black text-forest-950">{rec.suitabilityScore}</span>
                          <span className="text-[10px] font-bold text-gray-400">/ 100 PTS</span>
                        </div>
                      </div>

                      <h4 className="text-sm font-bold text-forest-950">{rec.facilityName}</h4>
                      <p className="text-xs text-gray-500 mb-3">
                        Facility Village: <span className="font-semibold text-gray-700">{rec.facilityVillage}</span>
                        {rec.distanceAvailable ? (
                          <span className="text-emerald-700 font-semibold"> • {rec.distanceKm} km away</span>
                        ) : (
                          <span className="text-amber-600"> • (Distance unmapped)</span>
                        )}
                      </p>

                      {/* 5-Factor Score Breakdown */}
                      <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs mb-3 space-y-1.5">
                        <span className="font-bold text-gray-600 text-[10px] uppercase tracking-wider block">Score Breakdown</span>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Crop & Soil Match:</span>
                          <span className="font-bold text-gray-800">{rec.scoreBreakdown?.cropSoilSuitability || 0} / 30</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Village Proximity:</span>
                          <span className="font-bold text-gray-800">{rec.scoreBreakdown?.villageProximity || 0} / 20</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Application Rate & Farm Size:</span>
                          <span className="font-bold text-gray-800">{rec.scoreBreakdown?.farmSizeApplicationRate || 0} / 20</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Inventory Quality & Stock:</span>
                          <span className="font-bold text-gray-800">{rec.scoreBreakdown?.inventoryAvailabilityQuality || 0} / 20</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-500">Fairness & Allocation History:</span>
                          <span className="font-bold text-gray-800">{rec.scoreBreakdown?.fairnessAllocationHistory || 0} / 10</span>
                        </div>
                      </div>

                      {/* Explainable Prose */}
                      <div className="p-3 bg-forest-50/50 rounded-xl border border-forest-100 text-xs text-forest-950 mb-3">
                        <p className="italic">"{rec.explanation}"</p>
                      </div>

                      <div className="flex items-center justify-between text-xs p-2 bg-gray-50 rounded-lg">
                        <span className="text-gray-500">Recommended Allocation:</span>
                        <span className="font-black text-emerald-800 text-sm">
                          {rec.recommendedQuantityKg} kg {rec.partialAllocation ? '(Partial)' : '(Full)'}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setSelectedRecToConfirm(rec);
                        setConfirmAllocQty(rec.recommendedQuantityKg);
                        setShowConfirmModal(true);
                      }}
                      className="mt-4 w-full py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Confirm Allocation & Reserve Stock</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ) : selectedRequestForAlloc ? (
            <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center">
              <AlertCircle className="w-8 h-8 text-amber-500 mx-auto mb-2" />
              <p className="text-xs text-gray-600">No candidate batches with available stock for this request.</p>
            </div>
          ) : (
            <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center text-gray-400">
              <Sparkles className="w-10 h-10 mx-auto mb-2 text-gray-300" />
              <p className="text-xs">Choose an approved request above to generate AI recommendations.</p>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          SUB-TAB 3: DISTRIBUTIONS & DISPATCHES
      ======================================================== */}
      {subTab === 'distributions' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
            <h2 className="text-base font-bold text-forest-950">Compost Distributions & Field Delivery</h2>
            <p className="text-xs text-gray-500 mt-0.5">
              Manage facility loading dispatches, log tractor/transport remarks, and record farm deliveries with stock deduction safety.
            </p>
          </div>

          {distributions.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center">
              <Truck className="w-10 h-10 mx-auto text-gray-300 mb-2" />
              <h3 className="text-sm font-bold text-gray-700">No distribution records</h3>
              <p className="text-xs text-gray-500 mt-1">
                Distribution records are created automatically whenever an allocation is confirmed.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500 font-bold uppercase tracking-wider">
                      <th className="py-3 px-4">Dist #</th>
                      <th className="py-3 px-4">Farmer</th>
                      <th className="py-3 px-4">Facility / Batch</th>
                      <th className="py-3 px-4">Quantity</th>
                      <th className="py-3 px-4">Delivery Address</th>
                      <th className="py-3 px-4">Status</th>
                      <th className="py-3 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {distributions.map((dist) => (
                      <tr key={dist.id} className="hover:bg-forest-50/30">
                        <td className="py-3.5 px-4 font-mono font-bold text-gray-800">DIST-{dist.id}</td>
                        <td className="py-3.5 px-4 font-bold text-forest-950">{dist.farmerName}</td>
                        <td className="py-3.5 px-4">
                          <span className="font-semibold text-gray-800 block">{dist.facilityName}</span>
                          <span className="font-mono text-[11px] text-gray-400">{dist.batchCode}</span>
                        </td>
                        <td className="py-3.5 px-4 font-black text-forest-950">
                          {dist.deliveredQuantityKg || dist.dispatchedQuantityKg} kg
                        </td>
                        <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate">{dist.deliveryAddress}</td>
                        <td className="py-3.5 px-4">{getStatusBadge(dist.deliveryStatus)}</td>
                        <td className="py-3.5 px-4 text-right">
                          {dist.deliveryStatus === 'PENDING' && (
                            <button
                              onClick={() => { setSelectedDistToDispatch(dist); setShowDispatchModal(true); }}
                              className="px-2.5 py-1 bg-purple-700 hover:bg-purple-800 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1 ml-auto"
                            >
                              <Truck className="w-3 h-3" />
                              <span>Dispatch</span>
                            </button>
                          )}
                          {dist.deliveryStatus === 'DISPATCHED' && (
                            <button
                              onClick={() => { setSelectedDistToDeliver(dist); setShowDeliverModal(true); }}
                              className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1 ml-auto"
                            >
                              <CheckCircle2 className="w-3 h-3" />
                              <span>Deliver</span>
                            </button>
                          )}
                          {dist.deliveryStatus === 'DELIVERED' && (
                            <span className="text-[11px] font-bold text-emerald-700">Fulfilled</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          SUB-TAB 4: VILLAGE DISTANCE MANAGEMENT
      ======================================================== */}
      {subTab === 'village-distances' && (
        <div className="space-y-4">
          <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-bold text-forest-950">Village Distance Matrix</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Bidirectional road distances used by the allocation engine to calculate transportation proximity scores.
              </p>
            </div>
            <button
              onClick={() => setShowDistanceModal(true)}
              className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-2"
            >
              <Plus className="w-4 h-4 text-emerald-400" />
              <span>Add Distance Pair</span>
            </button>
          </div>

          {villageDistances.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center">
              <MapPin className="w-10 h-10 mx-auto text-gray-300 mb-2" />
              <h3 className="text-sm font-bold text-gray-700">No distance records configured</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                Without distance mappings, the intelligent allocation engine cleanly excludes proximity points (0/20) without fabricating distances.
              </p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50/50 text-gray-500 font-bold uppercase tracking-wider">
                      <th className="py-3 px-4">Source Village</th>
                      <th className="py-3 px-4">Destination Village</th>
                      <th className="py-3 px-4">Distance (km)</th>
                      <th className="py-3 px-4">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {villageDistances.map((vd) => (
                      <tr key={vd.id} className="hover:bg-forest-50/30">
                        <td className="py-3.5 px-4 font-bold text-forest-950">{vd.sourceVillage}</td>
                        <td className="py-3.5 px-4 font-bold text-forest-950">{vd.destinationVillage}</td>
                        <td className="py-3.5 px-4 font-black text-emerald-800">{vd.distanceKm} km</td>
                        <td className="py-3.5 px-4">
                          <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            Active
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================
          SUB-TAB 5: DEMAND ANALYTICS & FORECASTING
      ======================================================== */}
      {subTab === 'demand-analytics' && demandAnalytics && (
        <div className="space-y-6">
          {/* Summary KPIs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Demand</span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-forest-950">
                  {demandAnalytics.totalRequestedKg ? demandAnalytics.totalRequestedKg.toLocaleString() : 0}
                </span>
                <span className="text-xs text-gray-500 font-semibold">kg</span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1">{demandAnalytics.totalRequestsCount} total order requests</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Allocated</span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-emerald-800">
                  {demandAnalytics.totalAllocatedKg ? demandAnalytics.totalAllocatedKg.toLocaleString() : 0}
                </span>
                <span className="text-xs text-gray-500 font-semibold">kg</span>
              </div>
              <p className="text-[11px] text-emerald-700 mt-1">Confirmed from inventory</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Delivered</span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-purple-900">
                  {demandAnalytics.totalDeliveredKg ? demandAnalytics.totalDeliveredKg.toLocaleString() : 0}
                </span>
                <span className="text-xs text-gray-500 font-semibold">kg</span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1">Completed farm drop-offs</p>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Approval Rate</span>
              <div className="mt-2 flex items-baseline gap-1.5">
                <span className="text-2xl font-black text-blue-900">
                  {demandAnalytics.totalRequestsCount > 0
                    ? Math.round((demandAnalytics.approvedRequestsCount / demandAnalytics.totalRequestsCount) * 100)
                    : 0}%
                </span>
              </div>
              <p className="text-[11px] text-gray-500 mt-1">
                {demandAnalytics.approvedRequestsCount} approved / {demandAnalytics.rejectedRequestsCount} rejected
              </p>
            </div>
          </div>

          {/* Forecasting Card with Strict Statistical Disclaimer */}
          <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
            <div className="flex items-start justify-between gap-4 pb-4 border-b border-gray-100">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-forest-950">Next Cycle Demand Forecast</h3>
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                    demandAnalytics.forecastStatus === 'READY'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-amber-100 text-amber-800'
                  }`}>
                    {demandAnalytics.forecastStatus}
                  </span>
                </div>
                <p className="text-xs text-gray-500 mt-0.5">
                  Explainable moving-average demand projection based on village cropping seasons.
                </p>
              </div>

              {demandAnalytics.forecastedDemandKg && (
                <div className="text-right">
                  <span className="text-xs text-gray-400 block">Projected Demand</span>
                  <span className="text-xl font-black text-emerald-800">
                    {demandAnalytics.forecastedDemandKg.toLocaleString()} kg
                  </span>
                </div>
              )}
            </div>

            {/* Statistical Disclaimer */}
            <div className="mt-4 p-3 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2.5">
              <Info className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold">Statistical Disclaimer: </span>
                <span>{demandAnalytics.forecastDisclaimer}</span>
              </div>
            </div>
          </div>

          {/* Demand by Village & Demand by Crop Two Columns */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* By Village */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
              <h3 className="text-sm font-bold text-forest-950 mb-3">Compost Demand by Village</h3>
              <div className="space-y-3">
                {demandAnalytics.demandByVillage?.length > 0 ? (
                  demandAnalytics.demandByVillage.map((v) => (
                    <div key={v.village} className="p-3 bg-gray-50 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-forest-950 block">{v.village}</span>
                        <span className="text-[11px] text-gray-400">{v.requestCount} requests</span>
                      </div>
                      <span className="font-black text-forest-900">{v.totalQuantityKg} kg</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400">No village demand data recorded yet.</p>
                )}
              </div>
            </div>

            {/* By Crop */}
            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
              <h3 className="text-sm font-bold text-forest-950 mb-3">Compost Demand by Crop</h3>
              <div className="space-y-3">
                {demandAnalytics.demandByCrop?.length > 0 ? (
                  demandAnalytics.demandByCrop.map((c) => (
                    <div key={c.crop} className="p-3 bg-gray-50 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="font-bold text-forest-950 block">{c.crop}</span>
                        <span className="text-[11px] text-gray-400">{c.requestCount} orders</span>
                      </div>
                      <span className="font-black text-emerald-800">{c.totalQuantityKg} kg</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-gray-400">No crop demand data recorded yet.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          MODAL: REJECT REQUEST
      ======================================================== */}
      {showRejectModal && targetReqToReject && (
        <Modal
          isOpen={showRejectModal}
          onClose={() => setShowRejectModal(false)}
          title={`Reject Compost Request #REQ-${targetReqToReject.id}`}
        >
          <form onSubmit={handleRejectRequest} className="space-y-4 text-xs">
            <p className="text-gray-600">
              Please document an explainable reason for rejecting this request from <strong>{targetReqToReject.farmerName}</strong> ({targetReqToReject.requestedQuantityKg} kg).
            </p>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Rejection Reason *</label>
              <textarea
                rows={3}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Requested quantity exceeds standard organic dosage rate for the reported acreage."
                className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-red-600 focus:outline-hidden"
              />
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRejectModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white rounded-xl font-bold shadow-xs cursor-pointer"
              >
                Confirm Rejection
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL: CONFIRM ALLOCATION
      ======================================================== */}
      {showConfirmModal && selectedRecToConfirm && (
        <Modal
          isOpen={showConfirmModal}
          onClose={() => setShowConfirmModal(false)}
          title="Confirm Allocation & Reserve Inventory"
        >
          <form onSubmit={handleConfirmAllocation} className="space-y-4 text-xs">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-950">
              <div className="flex justify-between items-center mb-1">
                <span className="font-bold">Batch: {selectedRecToConfirm.batchCode}</span>
                <span className="font-bold">QC Score: {selectedRecToConfirm.qualityScore}/100</span>
              </div>
              <span className="text-[11px] block">{selectedRecToConfirm.facilityName}</span>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Allocated Quantity (kg) *</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                max={selectedRecToConfirm.availableStockKg}
                required
                value={confirmAllocQty}
                onChange={(e) => setConfirmAllocQty(e.target.value)}
                className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
              <span className="text-[11px] text-gray-400 mt-0.5 block">
                Available in batch stock: {selectedRecToConfirm.availableStockKg} kg
              </span>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowConfirmModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl font-bold shadow-xs cursor-pointer"
              >
                Confirm & Reserve Stock
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL: DISPATCH DISTRIBUTION
      ======================================================== */}
      {showDispatchModal && selectedDistToDispatch && (
        <Modal
          isOpen={showDispatchModal}
          onClose={() => setShowDispatchModal(false)}
          title={`Dispatch Compost Allocation #DIST-${selectedDistToDispatch.id}`}
        >
          <form onSubmit={handleDispatch} className="space-y-4 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl">
              <span className="font-bold block text-gray-800">
                Farmer: {selectedDistToDispatch.farmerName} ({selectedDistToDispatch.dispatchedQuantityKg} kg)
              </span>
              <span className="text-gray-500 text-[11px] block mt-0.5">
                Address: {selectedDistToDispatch.deliveryAddress}
              </span>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Dispatch / Vehicle Remarks</label>
              <textarea
                rows={2}
                value={dispatchRemarks}
                onChange={(e) => setDispatchRemarks(e.target.value)}
                placeholder="e.g. Loaded onto tractor trailer TN-42-A-1082. Driver: Ramesh."
                className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDispatchModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl font-bold shadow-xs cursor-pointer"
              >
                Confirm Dispatch
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL: DELIVER DISTRIBUTION
      ======================================================== */}
      {showDeliverModal && selectedDistToDeliver && (
        <Modal
          isOpen={showDeliverModal}
          onClose={() => setShowDeliverModal(false)}
          title={`Confirm Delivery #DIST-${selectedDistToDeliver.id}`}
        >
          <form onSubmit={handleDeliver} className="space-y-4 text-xs">
            <p className="text-gray-600">
              Confirm that <strong>{selectedDistToDeliver.dispatchedQuantityKg} kg</strong> has been unloaded and verified at <strong>{selectedDistToDeliver.deliveryAddress}</strong>.
            </p>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Delivery Remarks</label>
              <textarea
                rows={2}
                value={deliverRemarks}
                onChange={(e) => setDeliverRemarks(e.target.value)}
                placeholder="e.g. Delivered to farm shed. Verified by farmer signature."
                className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDeliverModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-xs cursor-pointer"
              >
                Confirm Farm Delivery
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL: ADD VILLAGE DISTANCE
      ======================================================== */}
      {showDistanceModal && (
        <Modal
          isOpen={showDistanceModal}
          onClose={() => setShowDistanceModal(false)}
          title="Add Village Distance Mapping"
        >
          <form onSubmit={handleCreateDistance} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-bold text-gray-700 mb-1">Source Village *</label>
                <input
                  type="text"
                  required
                  value={distanceFormData.sourceVillage}
                  onChange={(e) => setDistanceFormData({ ...distanceFormData, sourceVillage: e.target.value })}
                  placeholder="e.g. Green Valley"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-700 mb-1">Destination Village *</label>
                <input
                  type="text"
                  required
                  value={distanceFormData.destinationVillage}
                  onChange={(e) => setDistanceFormData({ ...distanceFormData, destinationVillage: e.target.value })}
                  placeholder="e.g. Rampur"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-gray-700 mb-1">Road Distance (km) *</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                required
                value={distanceFormData.distanceKm}
                onChange={(e) => setDistanceFormData({ ...distanceFormData, distanceKm: e.target.value })}
                placeholder="e.g. 12.5"
                className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowDistanceModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl font-bold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl font-bold shadow-xs cursor-pointer"
              >
                Save Distance Mapping
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
