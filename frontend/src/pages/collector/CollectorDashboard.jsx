import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { collectorApi } from '../../api/collector';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import StatusTimeline from '../../components/StatusTimeline';
import Modal from '../../components/Modal';
import NotificationToast from '../../components/NotificationToast';
import {
  LayoutDashboard,
  Inbox,
  Truck,
  History,
  CheckCircle2,
  Clock,
  Scale,
  MapPin,
  Calendar,
  Filter,
  Search,
  RefreshCw,
  Phone,
  User,
  AlertCircle,
  Play,
  CheckSquare,
  FileText,
  Eye,
  ArrowRight,
  ShieldAlert
} from 'lucide-react';

export default function CollectorDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Dashboard Metrics & State
  const [dashboardData, setDashboardData] = useState(null);
  const [availablePickups, setAvailablePickups] = useState([]);
  const [assignedPickups, setAssignedPickups] = useState([]);
  const [historyRecords, setHistoryRecords] = useState([]);
  const [villagesList, setVillagesList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filters
  const [villageFilter, setVillageFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [historySearch, setHistorySearch] = useState('');

  // Modals & Action States
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Accept Confirmation Modal
  const [pickupToAccept, setPickupToAccept] = useState(null);
  const [showAcceptModal, setShowAcceptModal] = useState(false);
  const [acceptLoading, setAcceptLoading] = useState(false);

  // Complete Collection Modal
  const [pickupToComplete, setPickupToComplete] = useState(null);
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [completeLoading, setCompleteLoading] = useState(false);
  const [completeForm, setCompleteForm] = useState({
    actualQuantity: '',
    collectionRemarks: ''
  });

  // Action Loading
  const [actionLoadingId, setActionLoadingId] = useState(null);

  // Toast Notification
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast({ show: false, type: 'success', message: '' }), 5000);
  };

  const loadAllData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [dashRes, availRes, assignRes, histRes, vilRes] = await Promise.all([
        collectorApi.getDashboard(),
        collectorApi.getAvailablePickups(villageFilter, categoryFilter),
        collectorApi.getAssignedPickups(),
        collectorApi.getHistory(historySearch),
        collectorApi.getVillages()
      ]);

      if (dashRes.success) setDashboardData(dashRes.data);
      if (availRes.success) setAvailablePickups(availRes.data);
      if (assignRes.success) setAssignedPickups(assignRes.data);
      if (histRes.success) setHistoryRecords(histRes.data);
      if (vilRes.success) setVillagesList(vilRes.data);
    } catch (err) {
      console.error('Error fetching collector data:', err);
      showToast(err.response?.data?.message || 'Failed to sync with backend server', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, [villageFilter, categoryFilter]);

  const handleSearchHistory = async (e) => {
    e.preventDefault();
    try {
      const res = await collectorApi.getHistory(historySearch);
      if (res.success) setHistoryRecords(res.data);
    } catch (err) {
      showToast('Search failed: ' + err.message, 'error');
    }
  };

  const handleAcceptPickup = async () => {
    if (!pickupToAccept) return;
    setAcceptLoading(true);

    try {
      const res = await collectorApi.acceptPickup(pickupToAccept.id);
      if (res.success) {
        showToast(`Pickup request #${pickupToAccept.id} has been accepted and added to your route!`);
        setShowAcceptModal(false);
        setPickupToAccept(null);
        await loadAllData(true);
        setActiveTab('assigned');
      }
    } catch (err) {
      console.error('Accept pickup error:', err);
      showToast(err.response?.data?.message || 'Could not accept pickup', 'error');
      setShowAcceptModal(false);
      await loadAllData(true);
    } finally {
      setAcceptLoading(false);
    }
  };

  const handleStartPickup = async (pickupId) => {
    setActionLoadingId(pickupId);
    try {
      const res = await collectorApi.startPickup(pickupId);
      if (res.success) {
        showToast(`Pickup #${pickupId} marked IN PROGRESS. Travel safely!`);
        await loadAllData(true);
      }
    } catch (err) {
      console.error('Start pickup error:', err);
      showToast(err.response?.data?.message || 'Failed to update status', 'error');
    } finally {
      setActionLoadingId(null);
    }
  };

  const openCompleteModal = (pickup) => {
    setPickupToComplete(pickup);
    setCompleteForm({
      actualQuantity: pickup.estimatedQuantity ? pickup.estimatedQuantity.toString() : '',
      collectionRemarks: 'Segregated organic waste verified and loaded into transit container.'
    });
    setShowCompleteModal(true);
  };

  const handleCompleteCollection = async (e) => {
    e.preventDefault();
    if (!pickupToComplete) return;

    setCompleteLoading(true);
    try {
      const payload = {
        actualQuantity: parseFloat(completeForm.actualQuantity),
        collectionRemarks: completeForm.collectionRemarks
      };

      const res = await collectorApi.completePickup(pickupToComplete.id, payload);
      if (res.success) {
        showToast(`Collection #${pickupToComplete.id} recorded with ${payload.actualQuantity} kg! Transferred to composting unit.`);
        setShowCompleteModal(false);
        setPickupToComplete(null);
        await loadAllData(true);
        setActiveTab('history');
      }
    } catch (err) {
      console.error('Complete collection error:', err);
      showToast(err.response?.data?.message || 'Failed to record completion', 'error');
    } finally {
      setCompleteLoading(false);
    }
  };

  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    {
      id: 'available',
      label: 'Available Pickups',
      icon: Inbox,
      badge: availablePickups.length
    },
    {
      id: 'assigned',
      label: 'Assigned Routes & Active',
      icon: Truck,
      badge: assignedPickups.length
    },
    {
      id: 'history',
      label: 'Collection History',
      icon: History,
      badge: historyRecords.length
    },
  ];

  return (
    <DashboardLayout
      roleTitle="Waste Collector Operations"
      roleSubtitle="Neighborhood Pickup, Digital Weighing & Transit"
      roleBadgeColor="bg-amber-100 text-amber-800 border-amber-200"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <div className="space-y-6">
        {/* Top Header & Sync */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <h1 className="text-2xl font-extrabold text-forest-950 tracking-tight">
              {activeTab === 'overview' && 'Collector Operations Command'}
              {activeTab === 'available' && 'Available Village Waste Pickups'}
              {activeTab === 'assigned' && 'Assigned Routes & Active Collections'}
              {activeTab === 'history' && 'Completed Collections History'}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Collector: <strong className="text-gray-800">{user?.fullName}</strong> — Active Route Vehicle: Standard Biowaste Carrier
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => loadAllData(true)}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 hover:border-amber-300 text-gray-700 hover:text-amber-900 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-amber-600' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Sync Fleet'}</span>
            </button>
            {activeTab !== 'available' && (
              <button
                onClick={() => setActiveTab('available')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
              >
                <Inbox className="w-4 h-4" />
                <span>Claim Pickups ({availablePickups.length})</span>
              </button>
            )}
          </div>
        </div>

        {/* Global Toast */}
        {toast.show && (
          <NotificationToast
            type={toast.type}
            message={toast.message}
            onClose={() => setToast({ show: false, type: 'success', message: '' })}
          />
        )}

        {/* ================= TAB 1: OVERVIEW ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* 4 Required Statistics Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Stat 1: Available Pickups */}
              <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                    Available Pickups
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-amber-700 font-mono">
                      {dashboardData?.availablePickups || availablePickups.length}
                    </span>
                    <span className="text-xs font-semibold text-amber-600">unassigned</span>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block">Ready to claim & collect</span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100">
                  <Inbox className="w-6 h-6" />
                </div>
              </div>

              {/* Stat 2: Assigned Pickups */}
              <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                    Assigned Pickups
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-blue-700 font-mono">
                      {dashboardData?.assignedPickups || 0}
                    </span>
                    <span className="text-xs font-semibold text-blue-600">active</span>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block">On your current route</span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
                  <Truck className="w-6 h-6" />
                </div>
              </div>

              {/* Stat 3: Completed Pickups */}
              <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                    Completed Pickups
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-forest-800 font-mono">
                      {dashboardData?.completedPickups || 0}
                    </span>
                    <span className="text-xs font-semibold text-forest-700">delivered</span>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block">Deposited at composting</span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-forest-50 text-forest-800 flex items-center justify-center border border-forest-100">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
              </div>

              {/* Stat 4: Total Waste Collected */}
              <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                    Total Waste Collected
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-forest-950 font-mono">
                      {dashboardData?.totalWasteCollectedKg?.toFixed(1) || '0.0'}
                    </span>
                    <span className="text-xs font-bold text-emerald-700">kg</span>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block">Weighed and verified</span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
                  <Scale className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Urgent / Active Assigned Pickups Section */}
            <div className="bg-white rounded-2xl border border-gray-200/90 shadow-xs overflow-hidden">
              <div className="p-5 border-b border-gray-100 flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-gray-900">Active Collection Route</h3>
                  <p className="text-xs text-gray-500">Pickups currently accepted by you awaiting or in transit</p>
                </div>
                <button
                  onClick={() => setActiveTab('assigned')}
                  className="text-xs font-semibold text-amber-700 hover:text-amber-800 flex items-center gap-1"
                >
                  <span>Manage Route</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {assignedPickups.length === 0 ? (
                <div className="p-8 text-center space-y-3">
                  <div className="w-12 h-12 rounded-full bg-amber-50 text-amber-700 flex items-center justify-center mx-auto">
                    <Truck className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-gray-800">Your Route is Clear</h4>
                  <p className="text-xs text-gray-500 max-w-sm mx-auto">
                    You have no active pickups queued. Check available village requests to accept new batches.
                  </p>
                  <button
                    onClick={() => setActiveTab('available')}
                    className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-semibold text-xs"
                  >
                    Browse Available Requests ({availablePickups.length})
                  </button>
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {assignedPickups.map((p) => (
                    <div key={p.id} className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-gray-50/50">
                      <div className="space-y-1.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-gray-900 text-sm">#{p.id}</span>
                          <span className="font-bold text-gray-800 text-xs">{p.wasteCategoryDisplay}</span>
                          <StatusBadge status={p.status} size="sm" />
                        </div>
                        <div className="text-xs text-gray-600 flex flex-wrap items-center gap-x-4 gap-y-1">
                          <span className="flex items-center gap-1">
                            <User className="w-3.5 h-3.5 text-gray-400" />
                            <strong>{p.householdName}</strong> ({p.householdPhone})
                          </span>
                          <span className="flex items-center gap-1">
                            <MapPin className="w-3.5 h-3.5 text-gray-400" />
                            {p.pickupAddress}, {p.village}
                          </span>
                          <span className="flex items-center gap-1 font-mono font-semibold text-emerald-700">
                            <Scale className="w-3.5 h-3.5" />
                            ~{p.estimatedQuantity} kg
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        {p.status === 'ASSIGNED' && (
                          <button
                            onClick={() => handleStartPickup(p.id)}
                            disabled={actionLoadingId === p.id}
                            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                          >
                            <Play className="w-3.5 h-3.5" />
                            <span>Start Collection</span>
                          </button>
                        )}
                        {(p.status === 'IN_PROGRESS' || p.status === 'ASSIGNED') && (
                          <button
                            onClick={() => openCompleteModal(p)}
                            className="px-3.5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold text-xs flex items-center gap-1.5 shadow-2xs transition-colors cursor-pointer"
                          >
                            <CheckSquare className="w-3.5 h-3.5" />
                            <span>Mark Collected</span>
                          </button>
                        )}
                        <button
                          onClick={() => {
                            setSelectedPickup(p);
                            setShowDetailModal(true);
                          }}
                          className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs"
                        >
                          Details
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2: AVAILABLE PICKUPS ================= */}
        {activeTab === 'available' && (
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-6 space-y-6">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-base font-bold text-forest-950">
                  Unassigned Village Pickup Requests
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Pickups awaiting collection. Claim requests to add them to your assigned transit route.
                </p>
              </div>

              {/* Filters for Village & Category */}
              <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-xl border border-gray-200">
                  <MapPin className="w-3.5 h-3.5 text-gray-500" />
                  <select
                    value={villageFilter}
                    onChange={(e) => setVillageFilter(e.target.value)}
                    className="text-xs bg-transparent focus:outline-none"
                  >
                    <option value="">All Villages</option>
                    {villagesList.map((v) => (
                      <option key={v} value={v}>{v}</option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5 bg-gray-50 px-2.5 py-1 rounded-xl border border-gray-200">
                  <Filter className="w-3.5 h-3.5 text-gray-500" />
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="text-xs bg-transparent focus:outline-none"
                  >
                    <option value="">All Categories</option>
                    <option value="VEGETABLE_WASTE">Vegetable Waste</option>
                    <option value="FRUIT_WASTE">Fruit Waste</option>
                    <option value="LEFTOVER_FOOD">Leftover Food</option>
                    <option value="DRY_LEAVES">Dry Leaves</option>
                    <option value="COW_DUNG">Cow Dung</option>
                    <option value="CROP_RESIDUES">Crop Residues</option>
                    <option value="OTHER_BIODEGRADABLE">Other Biodegradable</option>
                  </select>
                </div>
              </div>
            </div>

            {availablePickups.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto" />
                <h4 className="text-sm font-bold text-gray-800">All Pickups Claimed!</h4>
                <p className="text-xs text-gray-500">
                  No pending pickup requests found for the selected village and category filter.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {availablePickups.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl border border-gray-200 hover:border-amber-300 bg-white hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="font-mono text-xs font-bold text-gray-500">#{p.id}</span>
                        <StatusBadge status={p.status} size="sm" />
                      </div>

                      <div>
                        <h4 className="font-bold text-gray-900 text-sm">{p.wasteCategoryDisplay}</h4>
                        <div className="text-xs font-mono font-bold text-emerald-700 mt-0.5">
                          ~{p.estimatedQuantity} kg estimated
                        </div>
                      </div>

                      <div className="space-y-1 text-xs text-gray-600 bg-gray-50 p-3 rounded-xl border border-gray-100">
                        <div className="flex items-center gap-1.5">
                          <User className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate">Household: {p.householdName}</span>
                        </div>
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span className="truncate">{p.pickupAddress}, {p.village}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-gray-500">
                          <Calendar className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>{p.preferredPickupDate} ({p.preferredPickupTime})</span>
                        </div>
                      </div>

                      {p.description && (
                        <p className="text-[11px] text-gray-500 italic line-clamp-2">
                          "{p.description}"
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-gray-100 flex gap-2">
                      <button
                        onClick={() => {
                          setSelectedPickup(p);
                          setShowDetailModal(true);
                        }}
                        className="px-3 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs"
                      >
                        Details
                      </button>
                      <button
                        onClick={() => {
                          setPickupToAccept(p);
                          setShowAcceptModal(true);
                        }}
                        className="flex-1 py-2 px-3 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        <span>Accept Request</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 3: ASSIGNED & ACTIVE ROUTE ================= */}
        {activeTab === 'assigned' && (
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-6 space-y-6">
            <div className="border-b border-gray-100 pb-4">
              <h3 className="text-base font-bold text-forest-950">
                Assigned Pickups on Your Route
              </h3>
              <p className="text-xs text-gray-500 mt-0.5">
                Execute pickups step-by-step: Start collection on route, then weigh and record actual quantities upon physical handover.
              </p>
            </div>

            {assignedPickups.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                You have no assigned pickups. Go to "Available Pickups" to accept active requests.
              </div>
            ) : (
              <div className="space-y-4">
                {assignedPickups.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl border border-gray-200 hover:border-blue-300 bg-white shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-gray-900 text-sm">#{p.id}</span>
                        <span className="font-bold text-gray-900 text-sm">{p.wasteCategoryDisplay}</span>
                        <StatusBadge status={p.status} />
                      </div>
                      <span className="text-xs text-gray-500 font-mono">
                        Slot: {p.preferredPickupDate} ({p.preferredPickupTime})
                      </span>
                    </div>

                    <div className="p-3 bg-gray-50 rounded-xl">
                      <StatusTimeline status={p.status} />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-gray-50/70 p-3 rounded-xl">
                      <div>
                        <span className="text-gray-400 block">Household Contact:</span>
                        <span className="font-semibold text-gray-900">{p.householdName}</span>
                        <div className="text-gray-600 font-mono">{p.householdPhone}</div>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Pickup Location:</span>
                        <span className="font-semibold text-gray-900">{p.village}</span>
                        <div className="text-gray-600">{p.pickupAddress}</div>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Estimated Weight:</span>
                        <span className="font-mono font-bold text-emerald-800 text-sm">~{p.estimatedQuantity} kg</span>
                        {p.additionalNotes && (
                          <div className="text-[10px] text-gray-500 mt-0.5 italic truncate">{p.additionalNotes}</div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap justify-end gap-2 pt-2 border-t border-gray-100">
                      <button
                        onClick={() => {
                          setSelectedPickup(p);
                          setShowDetailModal(true);
                        }}
                        className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs"
                      >
                        Details
                      </button>

                      {p.status === 'ASSIGNED' && (
                        <button
                          onClick={() => handleStartPickup(p.id)}
                          disabled={actionLoadingId === p.id}
                          className="px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>Start Collection Route</span>
                        </button>
                      )}

                      <button
                        onClick={() => openCompleteModal(p)}
                        className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <CheckSquare className="w-3.5 h-3.5" />
                        <span>Weigh & Complete</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: COLLECTION HISTORY ================= */}
        {activeTab === 'history' && (
          <div className="bg-white rounded-3xl border border-gray-200/90 shadow-xs p-6 space-y-6">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-4 border-b border-gray-100">
              <div>
                <h3 className="text-base font-bold text-forest-950">
                  Your Completed Waste Collections
                </h3>
                <p className="text-xs text-gray-500 mt-0.5">
                  Audited historical records of raw biomass gathered, weighed, and deposited into composting units.
                </p>
              </div>

              {/* Search Form */}
              <form onSubmit={handleSearchHistory} className="flex items-center gap-2 w-full sm:w-72">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={historySearch}
                    onChange={(e) => setHistorySearch(e.target.value)}
                    placeholder="Search history records..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-forest-600"
                  />
                </div>
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-forest-800 text-white rounded-xl text-xs font-semibold hover:bg-forest-900"
                >
                  Search
                </button>
              </form>
            </div>

            {historyRecords.length === 0 ? (
              <div className="p-8 text-center text-gray-500 text-xs">
                No collection records found.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                    <tr>
                      <th className="py-3 px-4">Collection #</th>
                      <th className="py-3 px-4">Pickup Request</th>
                      <th className="py-3 px-4">Household & Village</th>
                      <th className="py-3 px-4">Actual Weighed</th>
                      <th className="py-3 px-4">Remarks</th>
                      <th className="py-3 px-4">Collected Date & Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {historyRecords.map((c) => (
                      <tr key={c.id} className="hover:bg-gray-50/50">
                        <td className="py-3.5 px-4 font-mono font-bold text-gray-900">
                          REC-{c.id}
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-gray-900">#{c.pickupRequestId}</div>
                          <div className="text-[10px] text-gray-500">{c.wasteCategoryDisplay}</div>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="font-semibold text-gray-900">{c.householdName}</div>
                          <div className="text-[10px] text-gray-400">{c.village}</div>
                        </td>
                        <td className="py-3.5 px-4 font-mono font-bold text-emerald-800 text-sm">
                          {c.actualQuantity} kg
                        </td>
                        <td className="py-3.5 px-4 text-gray-600 max-w-xs truncate">
                          {c.collectionRemarks || '—'}
                        </td>
                        <td className="py-3.5 px-4 text-gray-500 whitespace-nowrap">
                          {new Date(c.collectedAt).toLocaleDateString()} {new Date(c.collectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* DETAIL MODAL */}
      <Modal
        isOpen={showDetailModal}
        onClose={() => setShowDetailModal(false)}
        title={`Pickup Request #${selectedPickup?.id} Details`}
      >
        {selectedPickup && (
          <div className="space-y-5 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl">
              <StatusTimeline status={selectedPickup.status} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-gray-50/70 rounded-xl">
                <span className="text-gray-400 block">Waste Category:</span>
                <span className="font-bold text-gray-900 text-sm">{selectedPickup.wasteCategoryDisplay}</span>
              </div>
              <div className="p-3 bg-gray-50/70 rounded-xl">
                <span className="text-gray-400 block">Estimated Weight:</span>
                <span className="font-mono font-bold text-emerald-800 text-sm">{selectedPickup.estimatedQuantity} kg</span>
              </div>
            </div>

            <div className="p-3 bg-gray-50/70 rounded-xl space-y-1">
              <span className="text-gray-400 block">Household Contact & Address:</span>
              <div className="font-bold text-gray-900">{selectedPickup.householdName} ({selectedPickup.householdPhone})</div>
              <div className="text-gray-700">{selectedPickup.pickupAddress}, {selectedPickup.village}</div>
            </div>

            <div className="p-3 bg-gray-50/70 rounded-xl space-y-1">
              <span className="text-gray-400 block">Preferred Time:</span>
              <div className="font-semibold text-gray-800">{selectedPickup.preferredPickupDate} — {selectedPickup.preferredPickupTime}</div>
            </div>

            {selectedPickup.description && (
              <div className="p-3 bg-gray-50/70 rounded-xl space-y-1">
                <span className="text-gray-400 block">Description:</span>
                <div className="text-gray-800">{selectedPickup.description}</div>
              </div>
            )}

            {selectedPickup.additionalNotes && (
              <div className="p-3 bg-gray-50/70 rounded-xl space-y-1">
                <span className="text-gray-400 block">Notes from Household:</span>
                <div className="text-gray-800">{selectedPickup.additionalNotes}</div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* ACCEPT CONFIRMATION MODAL */}
      <Modal
        isOpen={showAcceptModal}
        onClose={() => setShowAcceptModal(false)}
        title="Accept Pickup Assignment"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-xs">
          <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-200 text-amber-900 space-y-1">
            <h4 className="font-bold">Claim Pickup Request #{pickupToAccept?.id}</h4>
            <p>
              Category: <strong>{pickupToAccept?.wasteCategoryDisplay}</strong> (~{pickupToAccept?.estimatedQuantity} kg)
            </p>
            <p>
              Location: {pickupToAccept?.pickupAddress}, {pickupToAccept?.village}
            </p>
          </div>

          <p className="text-gray-600">
            By accepting, this request will be committed to your vehicle collection route. Other collectors will no longer be able to claim it.
          </p>

          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              onClick={() => setShowAcceptModal(false)}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
            >
              Cancel
            </button>
            <button
              onClick={handleAcceptPickup}
              disabled={acceptLoading}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold flex items-center gap-1.5"
            >
              {acceptLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>Confirm & Claim</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* WEIGH & COMPLETE COLLECTION MODAL */}
      <Modal
        isOpen={showCompleteModal}
        onClose={() => setShowCompleteModal(false)}
        title={`Complete Collection for Pickup #${pickupToComplete?.id}`}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCompleteCollection} className="space-y-4 text-xs">
          <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-emerald-950">
            <div className="font-bold text-sm">{pickupToComplete?.wasteCategoryDisplay}</div>
            <div className="text-gray-600 mt-0.5">Household: {pickupToComplete?.householdName} ({pickupToComplete?.village})</div>
            <div className="text-gray-500 font-mono mt-0.5">Est. Quantity: {pickupToComplete?.estimatedQuantity} kg</div>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-gray-700 uppercase tracking-wider">
              Actual Weighed Quantity (kg) *
            </label>
            <div className="relative">
              <input
                type="number"
                step="0.05"
                min="0.10"
                max="10000"
                required
                value={completeForm.actualQuantity}
                onChange={(e) => setCompleteForm({ ...completeForm, actualQuantity: e.target.value })}
                placeholder="Enter exact scale reading"
                className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-sm font-mono font-bold text-emerald-900 focus:outline-none focus:ring-2 focus:ring-emerald-600"
              />
              <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-gray-400">
                KG
              </span>
            </div>
            <p className="text-[10px] text-gray-400">Input verified weight from portable digital scale.</p>
          </div>

          <div className="space-y-1.5">
            <label className="block font-bold text-gray-700 uppercase tracking-wider">
              Verification Remarks & Quality Assessment
            </label>
            <textarea
              rows={3}
              value={completeForm.collectionRemarks}
              onChange={(e) => setCompleteForm({ ...completeForm, collectionRemarks: e.target.value })}
              placeholder="e.g. Clean organic material, zero plastic or non-biodegradable debris detected. Accepted for aerobic compost batch #4."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-300 text-xs focus:outline-none focus:ring-2 focus:ring-emerald-600"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setShowCompleteModal(false)}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={completeLoading}
              className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              {completeLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>Confirm & Record Collection</span>
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
