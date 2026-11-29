import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { householdApi } from '../../api/household';
import { rewardApi } from '../../api/reward';
import DashboardLayout from '../../components/DashboardLayout';
import StatusBadge from '../../components/StatusBadge';
import StatusTimeline from '../../components/StatusTimeline';
import Modal from '../../components/Modal';
import NotificationToast from '../../components/NotificationToast';
import {
  LayoutDashboard,
  PlusCircle,
  ListOrdered,
  History,
  Scale,
  Clock,
  CheckCircle2,
  Calendar,
  MapPin,
  FileText,
  AlertCircle,
  RefreshCw,
  Search,
  Filter,
  Eye,
  XCircle,
  ArrowRight,
  Sprout,
  Apple,
  Carrot,
  Leaf,
  Layers,
  Sparkles,
  Phone,
  UserCheck,
  Trophy,
  Gift,
  Coins
} from 'lucide-react';

const categoryCards = [
  { id: 'VEGETABLE_WASTE', label: 'Vegetable Waste', icon: Carrot, desc: 'Peels, stems, scraps & green trims' },
  { id: 'FRUIT_WASTE', label: 'Fruit Waste', icon: Apple, desc: 'Peels, cores, citrus rinds & fruit pulp' },
  { id: 'LEFTOVER_FOOD', label: 'Leftover Food', icon: FileText, desc: 'Cooked food scraps, rice, bread' },
  { id: 'DRY_LEAVES', label: 'Dry Leaves', icon: Leaf, desc: 'Fallen leaves, twigs, dried brown foliage' },
  { id: 'COW_DUNG', label: 'Cow Dung', icon: Sprout, desc: 'Fresh or semi-dry cattle manure' },
  { id: 'CROP_RESIDUES', label: 'Crop Residues', icon: Layers, desc: 'Harvest stalks, chaff, husks & straw' },
  { id: 'OTHER_BIODEGRADABLE', label: 'Other Biodegradable', icon: Sparkles, desc: 'Eggshells, coffee grounds, tea leaves' },
];

export default function HouseholdDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Dashboard Data State
  const [dashboardData, setDashboardData] = useState(null);
  const [pickups, setPickups] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Filter state for requests tab
  const [statusFilter, setStatusFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals & Details State
  const [selectedPickup, setSelectedPickup] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [pickupToCancel, setPickupToCancel] = useState(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);

  // Form State
  const [formLoading, setFormLoading] = useState(false);
  const [formData, setFormData] = useState({
    wasteCategory: 'VEGETABLE_WASTE',
    estimatedQuantity: '',
    description: '',
    pickupAddress: user?.address || '',
    village: 'Greenfield',
    preferredPickupDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    preferredPickupTime: 'Morning (08:00 AM - 11:00 AM)',
    additionalNotes: ''
  });

  // Community Rewards State
  const [rewardAccount, setRewardAccount] = useState(null);
  const [rewardCatalogue, setRewardCatalogue] = useState([]);
  const [rewardTransactions, setRewardTransactions] = useState([]);
  const [myRedemptions, setMyRedemptions] = useState([]);
  const [rewardsLoading, setRewardsLoading] = useState(false);
  const [rewardsSubTab, setRewardsSubTab] = useState('catalogue');
  const [rewardCategoryFilter, setRewardCategoryFilter] = useState('ALL');
  const [selectedItemForRedeem, setSelectedItemForRedeem] = useState(null);
  const [showRedeemModal, setShowRedeemModal] = useState(false);
  const [redeemQuantity, setRedeemQuantity] = useState(1);
  const [redeemLoading, setRedeemLoading] = useState(false);

  // Notification State
  const [toast, setToast] = useState({ show: false, type: 'success', message: '' });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, type, message });
    setTimeout(() => setToast({ show: false, type: 'success', message: '' }), 5000);
  };

  const loadData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const [dashRes, pickupsRes, rewardAccRes] = await Promise.all([
        householdApi.getDashboard(),
        householdApi.getPickups(statusFilter),
        rewardApi.getAccount().catch(() => ({ success: false }))
      ]);

      if (dashRes.success) {
        setDashboardData(dashRes.data);
      }
      if (pickupsRes.success) {
        setPickups(pickupsRes.data);
      }
      if (rewardAccRes?.success) {
        setRewardAccount(rewardAccRes.data);
      }
    } catch (err) {
      console.error('Error fetching household data:', err);
      showToast(err.response?.data?.message || 'Failed to sync with backend server', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const loadRewardsData = async () => {
    setRewardsLoading(true);
    try {
      const [accRes, catRes, txRes, redRes] = await Promise.all([
        rewardApi.getAccount(),
        rewardApi.getCatalogue(rewardCategoryFilter === 'ALL' ? '' : rewardCategoryFilter),
        rewardApi.getTransactions(),
        rewardApi.getMyRedemptions()
      ]);
      if (accRes.success) setRewardAccount(accRes.data);
      if (catRes.success) setRewardCatalogue(catRes.data);
      if (txRes.success) setRewardTransactions(txRes.data);
      if (redRes.success) setMyRedemptions(redRes.data);
    } catch (err) {
      console.error('Error fetching rewards data:', err);
    } finally {
      setRewardsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  useEffect(() => {
    if (activeTab === 'rewards') {
      loadRewardsData();
    }
  }, [activeTab, rewardCategoryFilter]);

  const handleFormSubmit = async (e) => {
    e.preventDefault();
    setFormLoading(true);

    try {
      const payload = {
        ...formData,
        estimatedQuantity: parseFloat(formData.estimatedQuantity)
      };

      const res = await householdApi.createPickup(payload);
      if (res.success) {
        showToast('Pickup request submitted successfully! A local collector will claim it soon.');
        setFormData({
          wasteCategory: 'VEGETABLE_WASTE',
          estimatedQuantity: '',
          description: '',
          pickupAddress: user?.address || '',
          village: 'Greenfield',
          preferredPickupDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
          preferredPickupTime: 'Morning (08:00 AM - 11:00 AM)',
          additionalNotes: ''
        });
        loadData(true);
        setActiveTab('requests');
      }
    } catch (err) {
      console.error('Submission error:', err);
      showToast(err.response?.data?.message || 'Failed to submit pickup request', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleCancelPickup = async () => {
    if (!pickupToCancel) return;
    setCancelLoading(true);

    try {
      const res = await householdApi.cancelPickup(pickupToCancel.id);
      if (res.success) {
        showToast(`Pickup request #${pickupToCancel.id} was cancelled successfully.`);
        setShowCancelModal(false);
        setPickupToCancel(null);
        loadData(true);
      }
    } catch (err) {
      console.error('Cancel error:', err);
      showToast(err.response?.data?.message || 'Failed to cancel request', 'error');
    } finally {
      setCancelLoading(false);
    }
  };

  const handleOpenRedeemModal = (item) => {
    setSelectedItemForRedeem(item);
    setRedeemQuantity(1);
    setShowRedeemModal(true);
  };

  const handleConfirmRedeem = async () => {
    if (!selectedItemForRedeem) return;
    setRedeemLoading(true);
    try {
      const res = await rewardApi.redeem({
        rewardItemId: selectedItemForRedeem.id,
        quantity: redeemQuantity
      });
      if (res.success) {
        showToast(`Successfully redeemed ${redeemQuantity}x ${selectedItemForRedeem.rewardName}!`);
        setShowRedeemModal(false);
        loadRewardsData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to process redemption', 'error');
    } finally {
      setRedeemLoading(false);
    }
  };

  const handleCancelRedemption = async (id) => {
    try {
      const res = await rewardApi.cancelRedemption(id);
      if (res.success) {
        showToast('Redemption cancelled. Points and item stock have been restored.');
        loadRewardsData();
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel redemption', 'error');
    }
  };

  const filteredPickups = pickups.filter((item) => {
    if (!searchQuery) return true;
    const q = searchQuery.toLowerCase();
    return (
      item.id.toString().includes(q) ||
      item.wasteCategoryDisplay?.toLowerCase().includes(q) ||
      item.village?.toLowerCase().includes(q) ||
      item.pickupAddress?.toLowerCase().includes(q) ||
      item.collectorName?.toLowerCase().includes(q)
    );
  });

  const completedPickups = pickups.filter((p) => p.status === 'COLLECTED');

  const navItems = [
    { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
    { id: 'donate', label: 'Donate / Schedule Pickup', icon: PlusCircle },
    {
      id: 'requests',
      label: 'My Pickup Requests',
      icon: ListOrdered,
      badge: dashboardData?.pendingPickups || 0
    },
    {
      id: 'history',
      label: 'Collection History',
      icon: History,
      badge: dashboardData?.completedPickups || 0
    },
    {
      id: 'rewards',
      label: 'Community Rewards',
      icon: Trophy,
      badge: rewardAccount?.availablePoints !== undefined ? `${rewardAccount.availablePoints} pts` : undefined
    }
  ];

  return (
    <DashboardLayout
      roleTitle="Household Waste Exchange"
      roleSubtitle="Household Waste Donation & Compost Credits"
      roleBadgeColor="bg-green-100 text-green-800 border-green-200"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      <div className="space-y-6">
        {/* Top Banner & Refresh */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
          <div>
            <h1 className="text-2xl font-extrabold text-forest-950 tracking-tight">
              {activeTab === 'overview' && 'Household Waste Portal Overview'}
              {activeTab === 'donate' && 'Schedule Organic Waste Pickup'}
              {activeTab === 'requests' && 'All Pickup Requests & Live Status'}
              {activeTab === 'history' && 'Verified Collection History'}
              {activeTab === 'rewards' && 'Community Rewards & Points Exchange'}
            </h1>
            <p className="text-xs text-gray-500 mt-0.5">
              Welcome, <strong className="text-gray-800">{user?.fullName}</strong> — Village sector: {user?.address || 'General Area'}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                loadData(true);
                if (activeTab === 'rewards') loadRewardsData();
              }}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white border border-gray-200 hover:border-emerald-300 text-gray-700 hover:text-forest-900 text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-emerald-600' : ''}`} />
              <span>{refreshing ? 'Syncing...' : 'Refresh'}</span>
            </button>

            {activeTab !== 'donate' && (
              <button
                onClick={() => setActiveTab('donate')}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-forest-800 hover:bg-forest-900 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
              >
                <PlusCircle className="w-4 h-4 text-emerald-300" />
                <span>New Donation</span>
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
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                    Total Donated Waste
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-forest-950 font-mono">
                      {dashboardData?.totalWasteDonatedKg?.toFixed(1) || '0.0'}
                    </span>
                    <span className="text-xs font-bold text-emerald-700">kg</span>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block">Transformed into rich compost</span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center border border-emerald-100">
                  <Scale className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                    Total Requests
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-gray-900 font-mono">
                      {dashboardData?.totalPickupRequests || 0}
                    </span>
                    <span className="text-xs font-semibold text-gray-500">entries</span>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block">Lifetime batch drop-offs</span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center border border-blue-100">
                  <ListOrdered className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                    Pending Pickups
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-amber-700 font-mono">
                      {dashboardData?.pendingPickups || 0}
                    </span>
                    <span className="text-xs font-semibold text-gray-500">active</span>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block">Awaiting collector dispatch</span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-700 flex items-center justify-center border border-amber-100">
                  <Clock className="w-6 h-6" />
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-xs flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider block">
                    Reward Points
                  </span>
                  <div className="flex items-baseline gap-1 mt-1">
                    <span className="text-2xl font-extrabold text-purple-700 font-mono">
                      {rewardAccount?.availablePoints || 0}
                    </span>
                    <span className="text-xs font-bold text-purple-600">pts</span>
                  </div>
                  <span className="text-[10px] text-gray-400 mt-1 block">Ready for items redemption</span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-purple-50 text-purple-700 flex items-center justify-center border border-purple-100">
                  <Trophy className="w-6 h-6" />
                </div>
              </div>
            </div>

            {/* Quick Action & Waste Categories */}
            <div className="bg-white rounded-2xl border border-gray-200/90 p-6 shadow-xs">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                <div>
                  <h3 className="text-base font-bold text-gray-900">Supported Biodegradable Categories</h3>
                  <p className="text-xs text-gray-500">Pick any category below to immediately start a pickup request</p>
                </div>
                <button
                  onClick={() => setActiveTab('donate')}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                >
                  <span>Open Full Donation Form</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
                {categoryCards.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      onClick={() => {
                        setFormData({ ...formData, wasteCategory: cat.id });
                        setActiveTab('donate');
                      }}
                      className="p-3.5 rounded-xl border border-gray-100 hover:border-emerald-300 hover:bg-emerald-50/30 text-left transition-all group flex flex-col justify-between"
                    >
                      <div className="w-8 h-8 rounded-lg bg-emerald-50 group-hover:bg-emerald-100 text-emerald-700 flex items-center justify-center mb-2">
                        <Icon className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="font-bold text-gray-900 text-xs">{cat.label}</div>
                        <div className="text-[10px] text-gray-400 mt-0.5 line-clamp-1">{cat.desc}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Recent Pickups list */}
            <div className="bg-white rounded-2xl border border-gray-200/90 p-6 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-gray-900">Recent Pickup Activity</h3>
                <button
                  onClick={() => setActiveTab('requests')}
                  className="text-xs font-bold text-emerald-700 hover:text-emerald-800"
                >
                  View All Requests
                </button>
              </div>

              {pickups.length === 0 ? (
                <div className="text-center py-8 text-gray-400 text-xs">
                  No pickup requests created yet. Submit your first waste donation!
                </div>
              ) : (
                <div className="divide-y divide-gray-100">
                  {pickups.slice(0, 5).map((p) => (
                    <div key={p.id} className="py-3 flex items-center justify-between text-xs">
                      <div className="flex items-center gap-3">
                        <div className="font-mono font-bold text-gray-900">#{p.id}</div>
                        <div>
                          <div className="font-bold text-gray-800">{p.wasteCategoryDisplay}</div>
                          <div className="text-gray-400 text-[11px]">{p.village} • {p.preferredPickupDate}</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-semibold text-gray-700">{p.estimatedQuantity} kg</span>
                        <StatusBadge status={p.status} size="sm" />
                        <button
                          onClick={() => {
                            setSelectedPickup(p);
                            setShowDetailModal(true);
                          }}
                          className="p-1 hover:bg-gray-100 rounded-md text-gray-500 hover:text-gray-800"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB 2: DONATE / SCHEDULE ================= */}
        {activeTab === 'donate' && (
          <div className="max-w-3xl bg-white rounded-2xl border border-gray-200/90 p-6 sm:p-8 shadow-xs">
            <div className="mb-6 border-b border-gray-100 pb-4">
              <h2 className="text-lg font-bold text-forest-950">Schedule Organic Waste Collection</h2>
              <p className="text-xs text-gray-500 mt-1">
                Enter your waste details. Local collectors in your village sector will inspect and transport it to the composting facility.
              </p>
            </div>

            <form onSubmit={handleFormSubmit} className="space-y-5 text-xs">
              <div>
                <label className="block font-bold text-gray-800 mb-2">Select Waste Category *</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {categoryCards.map((cat) => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, wasteCategory: cat.id })}
                      className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                        formData.wasteCategory === cat.id
                          ? 'border-emerald-600 bg-emerald-50/70 text-emerald-950 ring-1 ring-emerald-500'
                          : 'border-gray-200 hover:border-gray-300 text-gray-700'
                      }`}
                    >
                      <cat.icon className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <div className="font-bold text-xs">{cat.label}</div>
                        <div className="text-[10px] text-gray-500 line-clamp-1">{cat.desc}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-800 mb-1">Estimated Quantity (kg) *</label>
                  <input
                    type="number"
                    step="0.5"
                    min="0.5"
                    max="500"
                    required
                    value={formData.estimatedQuantity}
                    onChange={(e) => setFormData({ ...formData, estimatedQuantity: e.target.value })}
                    placeholder="e.g. 5.5"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-800 mb-1">Village / Panchayat Area *</label>
                  <input
                    type="text"
                    required
                    value={formData.village}
                    onChange={(e) => setFormData({ ...formData, village: e.target.value })}
                    placeholder="Village Name"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-800 mb-1">Pickup Address *</label>
                <input
                  type="text"
                  required
                  value={formData.pickupAddress}
                  onChange={(e) => setFormData({ ...formData, pickupAddress: e.target.value })}
                  placeholder="Street name, landmark, house number"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-bold text-gray-800 mb-1">Preferred Pickup Date *</label>
                  <input
                    type="date"
                    required
                    value={formData.preferredPickupDate}
                    onChange={(e) => setFormData({ ...formData, preferredPickupDate: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-gray-800 mb-1">Preferred Time Window *</label>
                  <select
                    value={formData.preferredPickupTime}
                    onChange={(e) => setFormData({ ...formData, preferredPickupTime: e.target.value })}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs bg-white"
                  >
                    <option value="Morning (08:00 AM - 11:00 AM)">Morning (08:00 AM - 11:00 AM)</option>
                    <option value="Afternoon (12:00 PM - 03:00 PM)">Afternoon (12:00 PM - 03:00 PM)</option>
                    <option value="Evening (04:00 PM - 07:00 PM)">Evening (04:00 PM - 07:00 PM)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-gray-800 mb-1">Waste Description / Details</label>
                <textarea
                  rows="2"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Optional details (e.g. freshly trimmed banana leaves, sorted fruit pulp)"
                  className="w-full px-3.5 py-2 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div>
                <label className="block font-bold text-gray-800 mb-1">Additional Notes for Collector</label>
                <input
                  type="text"
                  value={formData.additionalNotes}
                  onChange={(e) => setFormData({ ...formData, additionalNotes: e.target.value })}
                  placeholder="Gate code, landmark, bag placement instructions"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-xs"
                />
              </div>

              <div className="pt-3 border-t border-gray-100 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setActiveTab('overview')}
                  className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={formLoading}
                  className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 shadow-xs transition"
                >
                  {formLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                  <span>Submit Pickup Request</span>
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ================= TAB 3: MY REQUESTS ================= */}
        {activeTab === 'requests' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-2xl border border-gray-200/90 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <Search className="w-4 h-4 text-gray-400 ml-1" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by ID, category, address or collector..."
                  className="w-full text-xs border-0 focus:ring-0 text-gray-800 placeholder-gray-400"
                />
              </div>

              <div className="flex items-center gap-2 text-xs">
                <Filter className="w-3.5 h-3.5 text-gray-400" />
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-semibold text-gray-700"
                >
                  <option value="">All Statuses</option>
                  <option value="PENDING">PENDING</option>
                  <option value="ASSIGNED">ASSIGNED</option>
                  <option value="IN_PROGRESS">IN_PROGRESS</option>
                  <option value="COLLECTED">COLLECTED</option>
                  <option value="CANCELLED">CANCELLED</option>
                </select>
              </div>
            </div>

            {filteredPickups.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400 text-xs">
                No pickup requests match your search criteria.
              </div>
            ) : (
              <div className="space-y-3">
                {filteredPickups.map((p) => (
                  <div
                    key={p.id}
                    className="bg-white rounded-2xl border border-gray-200/90 p-4 sm:p-5 shadow-2xs hover:shadow-xs transition space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-gray-900 text-sm">#{p.id}</span>
                        <span className="font-bold text-gray-800 text-sm">{p.wasteCategoryDisplay}</span>
                        <StatusBadge status={p.status} size="sm" />
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => {
                            setSelectedPickup(p);
                            setShowDetailModal(true);
                          }}
                          className="px-3 py-1.5 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Details</span>
                        </button>
                        {p.status === 'PENDING' && (
                          <button
                            onClick={() => {
                              setPickupToCancel(p);
                              setShowCancelModal(true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold flex items-center gap-1"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Cancel</span>
                          </button>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs text-gray-600">
                      <div>
                        <span className="text-gray-400 block">Est. Weight:</span>
                        <span className="font-mono font-semibold text-gray-900">{p.estimatedQuantity} kg</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Preferred Date:</span>
                        <span className="font-semibold text-gray-900">{p.preferredPickupDate}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Time Slot:</span>
                        <span className="font-semibold text-gray-900 truncate block">{p.preferredPickupTime}</span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Collector:</span>
                        <span className="font-semibold text-gray-900">
                          {p.collectorName || 'Unassigned'}
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 4: COLLECTION HISTORY ================= */}
        {activeTab === 'history' && (
          <div className="space-y-4">
            {completedPickups.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-200 p-12 text-center text-gray-400 text-xs">
                No collections have been marked completed yet.
              </div>
            ) : (
              <div className="space-y-3">
                {completedPickups.map((p) => (
                  <div
                    key={p.id}
                    className="p-5 rounded-2xl border border-emerald-100 bg-emerald-50/20 hover:bg-emerald-50/40 transition space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-emerald-100/60 pb-3">
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-gray-900 text-sm">#{p.id}</span>
                        <span className="font-bold text-emerald-900 text-sm">{p.wasteCategoryDisplay}</span>
                        <StatusBadge status="COLLECTED" size="sm" />
                      </div>
                      <span className="text-xs text-gray-500 font-mono">
                        Collected on {p.collection?.collectedAt ? new Date(p.collection.collectedAt).toLocaleDateString() : p.updatedAt}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                      <div>
                        <span className="text-gray-400 block">Estimated:</span>
                        <span className="font-mono text-gray-700">{p.estimatedQuantity} kg</span>
                      </div>
                      <div>
                        <span className="text-emerald-700 font-semibold block">Actual Verified:</span>
                        <span className="font-mono font-bold text-emerald-800 text-sm">
                          {p.collection?.actualQuantity || p.estimatedQuantity} kg
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Collector:</span>
                        <span className="font-medium text-gray-800">
                          {p.collection?.collectorName || p.collectorName || 'Assigned Collector'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 block">Village Sector:</span>
                        <span className="text-gray-800">{p.village}</span>
                      </div>
                    </div>

                    {p.collection?.collectionRemarks && (
                      <div className="p-2.5 rounded-xl bg-white border border-emerald-100 text-xs text-emerald-950">
                        <strong className="text-emerald-800">Collector Verification: </strong>
                        {p.collection.collectionRemarks}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ================= TAB 5: COMMUNITY REWARDS ================= */}
        {activeTab === 'rewards' && (
          <div className="space-y-6">
            {/* Rewards Overview Hero Banner */}
            <div className="rounded-3xl bg-linear-to-r from-forest-900 via-forest-800 to-emerald-900 text-white p-6 sm:p-8 shadow-md border border-forest-700/60 relative overflow-hidden">
              <div className="absolute top-0 right-0 -mt-8 -mr-8 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 relative z-10">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-xs font-semibold">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Verified Waste Donation Credits</span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                    Community Rewards Wallet
                  </h2>
                  <p className="text-emerald-100/80 text-xs sm:text-sm max-w-xl">
                    Earn points every time a collector verifies your biodegradable waste. Exchange your earned points for agricultural inputs, home composting tools, and garden kits!
                  </p>
                </div>

                <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl p-5 text-center min-w-[200px]">
                  <span className="text-[11px] font-bold text-emerald-300 uppercase tracking-wider block">
                    Available Balance
                  </span>
                  <div className="text-4xl font-black font-mono mt-1 text-white flex items-center justify-center gap-1.5">
                    <Trophy className="w-8 h-8 text-amber-300" />
                    <span>{rewardAccount?.availablePoints || 0}</span>
                  </div>
                  <div className="flex items-center justify-center gap-4 mt-3 pt-3 border-t border-white/10 text-[11px] text-emerald-100/70">
                    <div>
                      <span className="block text-white font-bold">{rewardAccount?.lifetimeEarnedPoints || 0}</span>
                      <span>Earned</span>
                    </div>
                    <div>
                      <span className="block text-white font-bold">{rewardAccount?.lifetimeRedeemedPoints || 0}</span>
                      <span>Redeemed</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Sub-navigation Controls */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-3">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setRewardsSubTab('catalogue')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    rewardsSubTab === 'catalogue'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <Gift className="w-3.5 h-3.5" />
                  <span>Rewards Catalogue</span>
                </button>

                <button
                  onClick={() => setRewardsSubTab('ledger')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    rewardsSubTab === 'ledger'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <Coins className="w-3.5 h-3.5" />
                  <span>Points Ledger ({rewardTransactions.length})</span>
                </button>

                <button
                  onClick={() => setRewardsSubTab('my_redemptions')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 cursor-pointer ${
                    rewardsSubTab === 'my_redemptions'
                      ? 'bg-emerald-700 text-white shadow-xs'
                      : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  <span>My Redemptions ({myRedemptions.length})</span>
                </button>
              </div>

              {rewardsSubTab === 'catalogue' && (
                <div className="flex items-center gap-2 text-xs">
                  <Filter className="w-3.5 h-3.5 text-gray-400" />
                  <select
                    value={rewardCategoryFilter}
                    onChange={(e) => setRewardCategoryFilter(e.target.value)}
                    className="px-3 py-1.5 bg-white border border-gray-200 rounded-xl font-medium text-gray-700 text-xs focus:ring-emerald-500 focus:border-emerald-500"
                  >
                    <option value="ALL">All Categories</option>
                    <option value="Seeds & Gardening">Seeds & Gardening</option>
                    <option value="Fertilizer">Fertilizer</option>
                    <option value="Home Composting">Home Composting</option>
                    <option value="Tools">Tools</option>
                    <option value="Pest Management">Pest Management</option>
                  </select>
                </div>
              )}
            </div>

            {/* SUBTAB 1: CATALOGUE */}
            {rewardsSubTab === 'catalogue' && (
              <div className="space-y-4">
                {rewardsLoading ? (
                  <div className="py-12 flex flex-col items-center justify-center gap-2 text-gray-400">
                    <RefreshCw className="w-6 h-6 animate-spin text-emerald-600" />
                    <span className="text-xs">Loading reward catalogue...</span>
                  </div>
                ) : rewardCatalogue.length === 0 ? (
                  <div className="py-12 bg-white rounded-2xl border border-gray-200 text-center p-6 text-gray-500">
                    <Gift className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                    <p className="text-sm font-semibold">No items available in this category.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                    {rewardCatalogue.map((item) => {
                      const canAfford = (rewardAccount?.availablePoints || 0) >= item.pointsRequired;
                      const hasStock = item.availableQuantity > 0;

                      return (
                        <div
                          key={item.id}
                          className="bg-white rounded-2xl border border-gray-200/90 shadow-2xs hover:shadow-md transition flex flex-col overflow-hidden"
                        >
                          <div className="h-44 bg-gray-100 overflow-hidden relative">
                            {item.imageUrl ? (
                              <img
                                src={item.imageUrl}
                                alt={item.rewardName}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-gray-400 bg-emerald-50">
                                <Sprout className="w-12 h-12 text-emerald-300" />
                              </div>
                            )}
                            <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full text-[10px] font-bold bg-forest-900/80 backdrop-blur-xs text-white border border-white/20">
                              {item.category}
                            </span>
                          </div>

                          <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                            <div>
                              <h3 className="text-sm font-bold text-gray-900 leading-snug line-clamp-1">
                                {item.rewardName}
                              </h3>
                              <p className="text-xs text-gray-500 mt-1 line-clamp-2 leading-relaxed">
                                {item.description}
                              </p>
                            </div>

                            <div className="pt-3 border-t border-gray-100 flex items-center justify-between">
                              <div>
                                <span className="text-[10px] text-gray-400 block font-medium">Cost</span>
                                <div className="text-base font-black text-emerald-800 font-mono">
                                  {item.pointsRequired} <span className="text-xs font-semibold text-emerald-600">pts</span>
                                </div>
                              </div>
                              <div className="text-right">
                                <span className="text-[10px] text-gray-400 block font-medium">Stock</span>
                                <span className={`text-xs font-bold ${hasStock ? 'text-gray-700' : 'text-rose-600'}`}>
                                  {hasStock ? `${item.availableQuantity} in stock` : 'Out of stock'}
                                </span>
                              </div>
                            </div>

                            <button
                              onClick={() => handleOpenRedeemModal(item)}
                              disabled={!hasStock || !canAfford}
                              className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 transition ${
                                !hasStock
                                  ? 'bg-gray-100 text-gray-400 cursor-not-allowed'
                                  : !canAfford
                                  ? 'bg-amber-50 text-amber-700 border border-amber-200 cursor-not-allowed'
                                  : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs cursor-pointer'
                              }`}
                            >
                              <Gift className="w-3.5 h-3.5" />
                              <span>
                                {!hasStock
                                  ? 'Out of Stock'
                                  : !canAfford
                                  ? `Need ${item.pointsRequired - (rewardAccount?.availablePoints || 0)} more pts`
                                  : 'Redeem Item'}
                              </span>
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {/* SUBTAB 2: POINTS LEDGER */}
            {rewardsSubTab === 'ledger' && (
              <div className="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden">
                <div className="p-4 sm:p-5 border-b border-gray-100">
                  <h3 className="text-sm font-bold text-gray-900">Points Audit Trail & Transaction Ledger</h3>
                  <p className="text-xs text-gray-500 mt-0.5">Every point awarded or spent is cryptographically tied to verified collection or redemption events.</p>
                </div>

                {rewardTransactions.length === 0 ? (
                  <div className="py-12 text-center text-gray-400 text-xs">
                    No transactions recorded yet. Donate waste to earn community reward points!
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                        <tr>
                          <th className="py-3 px-4">Date & Time</th>
                          <th className="py-3 px-4">Type</th>
                          <th className="py-3 px-4">Reference</th>
                          <th className="py-3 px-4">Description</th>
                          <th className="py-3 px-4 text-right">Points</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100">
                        {rewardTransactions.map((tx) => (
                          <tr key={tx.id} className="hover:bg-gray-50/60">
                            <td className="py-3 px-4 font-mono text-gray-600 whitespace-nowrap">
                              {new Date(tx.transactionDate || tx.createdAt).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                                  tx.transactionType === 'EARNED'
                                    ? 'bg-emerald-100 text-emerald-800'
                                    : tx.transactionType === 'REDEEMED'
                                    ? 'bg-purple-100 text-purple-800'
                                    : tx.transactionType === 'REVERSAL'
                                    ? 'bg-blue-100 text-blue-800'
                                    : 'bg-gray-100 text-gray-800'
                                }`}
                              >
                                {tx.transactionType}
                              </span>
                            </td>
                            <td className="py-3 px-4 font-mono font-bold text-gray-700">
                              {tx.referenceId || `#${tx.id}`}
                            </td>
                            <td className="py-3 px-4 text-gray-800 max-w-md">
                              {tx.description}
                            </td>
                            <td className="py-3 px-4 text-right font-mono font-extrabold text-sm whitespace-nowrap">
                              <span
                                className={
                                  tx.points > 0
                                    ? 'text-emerald-700'
                                    : 'text-purple-700'
                                }
                              >
                                {tx.points > 0 ? `+${tx.points}` : tx.points}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* SUBTAB 3: MY REDEMPTIONS */}
            {rewardsSubTab === 'my_redemptions' && (
              <div className="space-y-4">
                {myRedemptions.length === 0 ? (
                  <div className="py-12 bg-white rounded-2xl border border-gray-200 text-center p-6 text-gray-400 text-xs">
                    You have not submitted any reward redemptions yet.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {myRedemptions.map((red) => (
                      <div
                        key={red.id}
                        className="bg-white rounded-2xl border border-gray-200/90 p-5 shadow-2xs space-y-3"
                      >
                        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-bold text-gray-500 text-xs">#{red.id}</span>
                            <span className="font-bold text-gray-900 text-sm">{red.rewardName}</span>
                          </div>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                              red.redemptionStatus === 'FULFILLED'
                                ? 'bg-emerald-100 text-emerald-800'
                                : red.redemptionStatus === 'APPROVED'
                                ? 'bg-blue-100 text-blue-800'
                                : red.redemptionStatus === 'REJECTED'
                                ? 'bg-red-100 text-red-800'
                                : red.redemptionStatus === 'CANCELLED'
                                ? 'bg-gray-100 text-gray-700'
                                : 'bg-amber-100 text-amber-800'
                            }`}
                          >
                            {red.redemptionStatus}
                          </span>
                        </div>

                        <div className="grid grid-cols-2 gap-2 text-xs">
                          <div>
                            <span className="text-gray-400 block">Category:</span>
                            <span className="font-semibold text-gray-700">{red.rewardCategory}</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block">Quantity:</span>
                            <span className="font-bold text-gray-900">{red.quantity}x</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block">Points Spent:</span>
                            <span className="font-mono font-black text-purple-700">{red.pointsSpent} pts</span>
                          </div>
                          <div>
                            <span className="text-gray-400 block">Requested Date:</span>
                            <span className="font-mono text-gray-600">
                              {new Date(red.requestedAt).toLocaleDateString()}
                            </span>
                          </div>
                        </div>

                        {red.rejectionReason && (
                          <div className="p-2.5 bg-red-50 rounded-xl text-xs text-red-700 border border-red-100">
                            <strong>Reason: </strong> {red.rejectionReason}
                          </div>
                        )}

                        {red.redemptionStatus === 'PENDING' && (
                          <div className="pt-2 border-t border-gray-100 flex justify-end">
                            <button
                              onClick={() => handleCancelRedemption(red.id)}
                              className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 text-xs font-semibold transition cursor-pointer"
                            >
                              Cancel & Refund Points
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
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
          <div className="space-y-6 text-xs">
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100">
              <span className="text-[11px] font-bold text-gray-500 uppercase tracking-wider block mb-2">
                Live Progression
              </span>
              <StatusTimeline status={selectedPickup.status} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-gray-50/70 rounded-xl">
                <span className="text-gray-400 block">Category:</span>
                <span className="font-bold text-gray-900 text-sm">{selectedPickup.wasteCategoryDisplay}</span>
              </div>
              <div className="p-3 bg-gray-50/70 rounded-xl">
                <span className="text-gray-400 block">Estimated Weight:</span>
                <span className="font-mono font-bold text-emerald-800 text-sm">{selectedPickup.estimatedQuantity} kg</span>
              </div>
              <div className="p-3 bg-gray-50/70 rounded-xl">
                <span className="text-gray-400 block">Preferred Pickup Date:</span>
                <span className="font-medium text-gray-900">{selectedPickup.preferredPickupDate}</span>
              </div>
              <div className="p-3 bg-gray-50/70 rounded-xl">
                <span className="text-gray-400 block">Preferred Time:</span>
                <span className="font-medium text-gray-900">{selectedPickup.preferredPickupTime}</span>
              </div>
            </div>

            <div className="p-3 bg-gray-50/70 rounded-xl space-y-1">
              <span className="text-gray-400 block">Pickup Address:</span>
              <div className="font-semibold text-gray-900">{selectedPickup.pickupAddress}</div>
              <div className="text-gray-600">Village: {selectedPickup.village}</div>
            </div>

            {selectedPickup.description && (
              <div className="p-3 bg-gray-50/70 rounded-xl space-y-1">
                <span className="text-gray-400 block">Description:</span>
                <div className="text-gray-800">{selectedPickup.description}</div>
              </div>
            )}

            {selectedPickup.additionalNotes && (
              <div className="p-3 bg-gray-50/70 rounded-xl space-y-1">
                <span className="text-gray-400 block">Additional Notes:</span>
                <div className="text-gray-800">{selectedPickup.additionalNotes}</div>
              </div>
            )}

            {selectedPickup.collectorName && (
              <div className="p-3.5 bg-blue-50/60 border border-blue-100 rounded-xl flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-bold text-blue-800 block">Assigned Collector</span>
                  <div className="font-bold text-gray-900 mt-0.5">{selectedPickup.collectorName}</div>
                  <div className="text-gray-600 text-[11px] flex items-center gap-1 mt-0.5">
                    <Phone className="w-3 h-3 text-blue-600" />
                    <span>{selectedPickup.collectorPhone}</span>
                  </div>
                </div>
                <UserCheck className="w-6 h-6 text-blue-500" />
              </div>
            )}

            {selectedPickup.collection && (
              <div className="p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl space-y-2">
                <span className="text-xs font-bold text-emerald-900 block">Verified Collection Report</span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-gray-500">Actual Weighed:</span>
                    <span className="font-mono font-bold text-emerald-800 ml-1">
                      {selectedPickup.collection.actualQuantity} kg
                    </span>
                  </div>
                  <div>
                    <span className="text-gray-500">Timestamp:</span>
                    <span className="font-mono ml-1">
                      {new Date(selectedPickup.collection.collectedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
                {selectedPickup.collection.collectionRemarks && (
                  <p className="text-[11px] text-emerald-900 italic pt-1 border-t border-emerald-100">
                    "{selectedPickup.collection.collectionRemarks}"
                  </p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-gray-100">
              {selectedPickup.status === 'PENDING' && (
                <button
                  onClick={() => {
                    setPickupToCancel(selectedPickup);
                    setShowCancelModal(true);
                  }}
                  className="px-4 py-2 rounded-xl bg-red-50 text-red-700 hover:bg-red-100 font-semibold text-xs transition-colors"
                >
                  Cancel Request
                </button>
              )}
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* CANCEL CONFIRMATION MODAL */}
      <Modal
        isOpen={showCancelModal}
        onClose={() => setShowCancelModal(false)}
        title="Confirm Cancellation"
        maxWidth="max-w-md"
      >
        <div className="space-y-4 text-xs">
          <div className="flex items-center gap-3 p-3 bg-red-50 rounded-xl border border-red-100 text-red-800">
            <AlertCircle className="w-6 h-6 text-red-500 shrink-0" />
            <p>
              Are you sure you want to cancel pickup request <strong>#{pickupToCancel?.id}</strong> ({pickupToCancel?.wasteCategoryDisplay}, {pickupToCancel?.estimatedQuantity}kg)?
            </p>
          </div>
          <p className="text-gray-500">
            This action cannot be undone. You will need to submit a new pickup request if you still require collection.
          </p>
          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              onClick={() => setShowCancelModal(false)}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
            >
              Keep Request
            </button>
            <button
              onClick={handleCancelPickup}
              disabled={cancelLoading}
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold flex items-center gap-1.5"
            >
              {cancelLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>Yes, Cancel Pickup</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* REDEEM CONFIRMATION MODAL */}
      <Modal
        isOpen={showRedeemModal}
        onClose={() => setShowRedeemModal(false)}
        title={`Redeem ${selectedItemForRedeem?.rewardName}`}
        maxWidth="max-w-md"
      >
        {selectedItemForRedeem && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl space-y-1">
              <span className="text-gray-400 block font-medium">Item Description:</span>
              <p className="text-gray-800">{selectedItemForRedeem.description}</p>
            </div>

            <div className="flex items-center justify-between p-3 bg-emerald-50 rounded-xl border border-emerald-100">
              <div>
                <span className="text-emerald-800 font-semibold block">Item Cost</span>
                <span className="text-lg font-black text-emerald-900 font-mono">
                  {selectedItemForRedeem.pointsRequired} pts
                </span>
              </div>
              <div className="text-right">
                <span className="text-emerald-800 font-semibold block">Available Balance</span>
                <span className="text-lg font-black text-emerald-900 font-mono">
                  {rewardAccount?.availablePoints || 0} pts
                </span>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-gray-700 mb-1">Select Quantity</label>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setRedeemQuantity(Math.max(1, redeemQuantity - 1))}
                  className="w-9 h-9 rounded-xl bg-gray-100 text-gray-800 font-bold hover:bg-gray-200 transition"
                >
                  -
                </button>
                <span className="text-base font-bold font-mono px-3">{redeemQuantity}</span>
                <button
                  type="button"
                  onClick={() => setRedeemQuantity(Math.min(selectedItemForRedeem.availableQuantity, redeemQuantity + 1))}
                  className="w-9 h-9 rounded-xl bg-gray-100 text-gray-800 font-bold hover:bg-gray-200 transition"
                >
                  +
                </button>
                <span className="text-gray-400 text-xs">
                  (Max in stock: {selectedItemForRedeem.availableQuantity})
                </span>
              </div>
            </div>

            <div className="p-3 bg-purple-50 rounded-xl border border-purple-100 space-y-1">
              <div className="flex justify-between items-center text-purple-900 font-bold">
                <span>Total Points to Deduct:</span>
                <span className="text-base font-mono font-black">{selectedItemForRedeem.pointsRequired * redeemQuantity} pts</span>
              </div>
              <div className="flex justify-between items-center text-purple-700 text-[11px]">
                <span>Remaining Balance After:</span>
                <span className="font-mono font-semibold">
                  {(rewardAccount?.availablePoints || 0) - (selectedItemForRedeem.pointsRequired * redeemQuantity)} pts
                </span>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
              <button
                type="button"
                onClick={() => setShowRedeemModal(false)}
                className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmRedeem}
                disabled={redeemLoading || (rewardAccount?.availablePoints || 0) < (selectedItemForRedeem.pointsRequired * redeemQuantity)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-semibold flex items-center gap-1.5 disabled:opacity-50"
              >
                {redeemLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                <span>Confirm Redemption</span>
              </button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
