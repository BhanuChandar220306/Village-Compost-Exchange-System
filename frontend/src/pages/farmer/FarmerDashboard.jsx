import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { farmerApi } from '../../api/farmer';
import DashboardLayout from '../../components/DashboardLayout';
import Modal from '../../components/Modal';
import NotificationToast from '../../components/NotificationToast';
import {
  LayoutDashboard,
  ShoppingBag,
  FileText,
  Award,
  Truck,
  UserCheck,
  Plus,
  RefreshCw,
  CheckCircle2,
  Clock,
  AlertCircle,
  XCircle,
  Scale,
  MapPin,
  Calendar,
  Layers,
  Building2,
  ArrowRight,
  Sparkles,
  ShieldCheck,
  Leaf,
  Droplets,
  HelpCircle,
  Info,
  ChevronRight,
  Filter
} from 'lucide-react';

const SOIL_TYPES = [
  { value: 'RED', label: 'Red Soil (Chalka)' },
  { value: 'BLACK', label: 'Black Soil (Regur)' },
  { value: 'ALLUVIAL', label: 'Alluvial Soil' },
  { value: 'SANDY', label: 'Sandy Loam' },
  { value: 'LOAMY', label: 'Rich Loam' },
  { value: 'CLAY', label: 'Clay Soil' },
  { value: 'OTHER', label: 'Other Soil Type' }
];

const IRRIGATION_TYPES = [
  { value: 'CANAL', label: 'Canal Irrigation' },
  { value: 'BOREWELL', label: 'Borewell / Tubewell' },
  { value: 'DRIP', label: 'Drip Irrigation (Micro)' },
  { value: 'SPRINKLER', label: 'Sprinkler Irrigation' },
  { value: 'RAINFED', label: 'Rainfed / Natural' },
  { value: 'OTHER', label: 'Other' }
];

export default function FarmerDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Core Data
  const [dashboardData, setDashboardData] = useState(null);
  const [profile, setProfile] = useState(null);
  const [inventory, setInventory] = useState([]);
  const [requests, setRequests] = useState([]);
  const [allocations, setAllocations] = useState([]);
  const [deliveries, setDeliveries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Notification Toast
  const [toast, setToast] = useState(null);

  // Modals
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showRequestModal, setShowRequestModal] = useState(false);
  const [showDetailModal, setShowDetailModal] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [showExplanationModal, setShowExplanationModal] = useState(false);
  const [selectedAllocation, setSelectedAllocation] = useState(null);

  // Filter
  const [requestFilter, setRequestFilter] = useState('ALL');

  // Forms
  const [profileFormData, setProfileFormData] = useState({
    farmName: '',
    village: '',
    farmAddress: '',
    farmSizeAcres: '',
    soilType: 'BLACK',
    primaryCrop: '',
    secondaryCrop: '',
    irrigationType: 'DRIP'
  });

  const tomorrowStr = new Date(Date.now() + 86400000).toISOString().split('T')[0];
  const [requestFormData, setRequestFormData] = useState({
    requestedQuantityKg: '',
    cropType: '',
    soilType: 'BLACK',
    farmSizeAcres: '',
    village: '',
    deliveryAddress: '',
    preferredDeliveryDate: tomorrowStr,
    additionalNotes: ''
  });

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const loadAllData = async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      // 1. Dashboard summary
      try {
        const dashRes = await farmerApi.getDashboard();
        setDashboardData(dashRes.data);
      } catch (e) {
        console.warn('Dashboard stats error', e);
      }

      // 2. Profile
      try {
        const profRes = await farmerApi.getProfile();
        setProfile(profRes.data);
        if (profRes.data) {
          setProfileFormData({
            farmName: profRes.data.farmName || '',
            village: profRes.data.village || '',
            farmAddress: profRes.data.farmAddress || '',
            farmSizeAcres: profRes.data.farmSizeAcres || '',
            soilType: profRes.data.soilType || 'BLACK',
            primaryCrop: profRes.data.primaryCrop || '',
            secondaryCrop: profRes.data.secondaryCrop || '',
            irrigationType: profRes.data.irrigationType || 'DRIP'
          });
        }
      } catch (e) {
        // 404 is normal if profile not yet created
        setProfile(null);
      }

      // 3. Certified Inventory
      try {
        const invRes = await farmerApi.getCertifiedInventory();
        setInventory(invRes.data || []);
      } catch (e) {
        setInventory([]);
      }

      // 4. Requests
      try {
        const reqRes = await farmerApi.getMyRequests();
        setRequests(reqRes.data || []);
      } catch (e) {
        setRequests([]);
      }

      // 5. Allocations
      try {
        const allocRes = await farmerApi.getMyAllocations();
        setAllocations(allocRes.data || []);
      } catch (e) {
        setAllocations([]);
      }

      // 6. Deliveries
      try {
        const delivRes = await farmerApi.getMyDeliveries();
        setDeliveries(delivRes.data || []);
      } catch (e) {
        setDeliveries([]);
      }

    } catch (err) {
      showToast('Error refreshing farmer data', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  // Pre-fill request form when profile is loaded
  const openNewRequestModal = (prefillInventory = null) => {
    setRequestFormData({
      requestedQuantityKg: prefillInventory ? Math.min(prefillInventory.availableQuantityKg, 100) : '',
      cropType: profile?.primaryCrop || '',
      soilType: profile?.soilType || 'BLACK',
      farmSizeAcres: profile?.farmSizeAcres || '',
      village: profile?.village || '',
      deliveryAddress: profile?.farmAddress || '',
      preferredDeliveryDate: tomorrowStr,
      additionalNotes: prefillInventory ? `Preferred from certified batch: ${prefillInventory.batchCode} (${prefillInventory.facilityName})` : ''
    });
    setShowRequestModal(true);
  };

  // Submit Profile (Create or Update)
  const handleSaveProfile = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...profileFormData,
        farmSizeAcres: parseFloat(profileFormData.farmSizeAcres)
      };

      if (profile) {
        const res = await farmerApi.updateProfile(payload);
        setProfile(res.data);
        showToast('Farm profile updated successfully');
      } else {
        const res = await farmerApi.createProfile(payload);
        setProfile(res.data);
        showToast('Farm profile created successfully');
      }
      setShowProfileModal(false);
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to save farm profile', 'error');
    }
  };

  // Submit Compost Request
  const handleCreateRequest = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        ...requestFormData,
        requestedQuantityKg: parseFloat(requestFormData.requestedQuantityKg),
        farmSizeAcres: parseFloat(requestFormData.farmSizeAcres)
      };

      await farmerApi.createRequest(payload);
      showToast('Compost request submitted successfully! Awaiting allocation approval.');
      setShowRequestModal(false);
      loadAllData();
      setActiveTab('requests');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to submit compost request', 'error');
    }
  };

  // Cancel Request
  const handleCancelRequest = async (id) => {
    if (!window.confirm('Are you sure you want to cancel this compost request?')) return;
    try {
      await farmerApi.cancelRequest(id);
      showToast('Compost request cancelled');
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to cancel request', 'error');
    }
  };

  // Helper status badge
  const getStatusBadge = (status, display) => {
    const s = status || '';
    if (s === 'PENDING') {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-50 text-amber-700 border border-amber-200"><Clock className="w-3 h-3" /> {display || 'Pending Review'}</span>;
    }
    if (s === 'APPROVED') {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200"><CheckCircle2 className="w-3 h-3" /> {display || 'Approved'}</span>;
    }
    if (s === 'ALLOCATED') {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200"><Sparkles className="w-3 h-3" /> {display || 'Allocated'}</span>;
    }
    if (s === 'PARTIALLY_ALLOCATED') {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-50 text-teal-700 border border-teal-200"><Sparkles className="w-3 h-3" /> {display || 'Partially Allocated'}</span>;
    }
    if (s === 'DISPATCHED') {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-purple-50 text-purple-700 border border-purple-200"><Truck className="w-3 h-3" /> {display || 'Dispatched'}</span>;
    }
    if (s === 'DELIVERED') {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-green-50 text-green-700 border border-green-200"><CheckCircle2 className="w-3 h-3" /> {display || 'Delivered'}</span>;
    }
    if (s === 'REJECTED') {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-red-50 text-red-700 border border-red-200"><XCircle className="w-3 h-3" /> {display || 'Rejected'}</span>;
    }
    if (s === 'CANCELLED') {
      return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-600 border border-gray-200"><XCircle className="w-3 h-3" /> {display || 'Cancelled'}</span>;
    }
    return <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">{s}</span>;
  };

  const navItems = [
    { id: 'overview', label: 'Farm Overview', icon: LayoutDashboard },
    { id: 'marketplace', label: 'Certified Compost', icon: ShoppingBag, badge: inventory.length },
    { id: 'requests', label: 'My Compost Orders', icon: FileText, badge: requests.filter(r => ['PENDING', 'APPROVED', 'ALLOCATED', 'DISPATCHED'].includes(r.requestStatus)).length },
    { id: 'allocations', label: 'Allocations & Scoring', icon: Award, badge: allocations.length },
    { id: 'deliveries', label: 'Farm Deliveries', icon: Truck, badge: deliveries.filter(d => d.deliveryStatus === 'DISPATCHED').length },
    { id: 'profile', label: 'Farm Profile', icon: UserCheck }
  ];

  const filteredRequests = requests.filter(r => {
    if (requestFilter === 'ALL') return true;
    return r.requestStatus === requestFilter;
  });

  return (
    <DashboardLayout
      roleTitle="Farmer Compost Exchange"
      roleSubtitle="Organic Compost Ordering & Quality Allocation"
      roleBadgeColor="bg-emerald-100 text-emerald-800"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {/* Toast Alert */}
      {toast && (
        <NotificationToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Top Welcome & Quick Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-gray-200">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-forest-950">
              {profile ? profile.farmName : `Welcome, ${user?.fullName || 'Farmer'}`}
            </h1>
            {profile && (
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-forest-100 text-forest-800 border border-forest-200">
                {profile.village}
              </span>
            )}
          </div>
          <p className="text-xs text-gray-500 mt-1">
            {profile
              ? `${profile.farmSizeAcres} Acres • ${profile.soilTypeDisplay || profile.soilType} • ${profile.primaryCrop}`
              : 'Setup your farm profile to get personalized organic compost recommendations.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => loadAllData(true)}
            disabled={refreshing}
            className="p-2 text-gray-500 hover:text-forest-800 hover:bg-forest-50 rounded-xl border border-gray-200 transition-colors cursor-pointer"
            title="Refresh Data"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={() => openNewRequestModal()}
            className="flex items-center gap-2 px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-emerald-400" />
            <span>Request Compost</span>
          </button>
        </div>
      </div>

      {/* Profile Setup Prompt Banner if no profile exists */}
      {!profile && !loading && (
        <div className="mt-6 bg-linear-to-r from-emerald-50 via-teal-50 to-forest-50 border border-emerald-200/80 rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="p-3 bg-emerald-600 text-white rounded-xl shadow-xs">
              <Leaf className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-forest-950">Complete Your Farm Profile</h3>
              <p className="text-xs text-gray-600 mt-0.5">
                Tell us about your soil type, acreage, and crop requirements so our explainable allocation engine can match certified compost batches for optimal crop yield.
              </p>
            </div>
          </div>
          <button
            onClick={() => setShowProfileModal(true)}
            className="px-4 py-2.5 bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold rounded-xl shadow-xs shrink-0 cursor-pointer transition-all"
          >
            Setup Farm Profile
          </button>
        </div>
      )}

      {/* Main Tab Content */}
      <div className="mt-6">
        {/* ========================================================
            TAB 1: FARM OVERVIEW
        ======================================================== */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Total Requested</span>
                  <div className="p-2 bg-blue-50 text-blue-700 rounded-lg">
                    <FileText className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-black text-forest-950">
                    {dashboardData?.totalRequestedKg ? dashboardData.totalRequestedKg.toLocaleString() : 0}
                  </span>
                  <span className="text-xs text-gray-500 font-semibold">kg</span>
                </div>
                <p className="text-[11px] text-gray-500 mt-1">Across all order requests</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Allocated Compost</span>
                  <div className="p-2 bg-emerald-50 text-emerald-700 rounded-lg">
                    <Sparkles className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-black text-forest-950">
                    {dashboardData?.totalAllocatedKg ? dashboardData.totalAllocatedKg.toLocaleString() : 0}
                  </span>
                  <span className="text-xs text-gray-500 font-semibold">kg</span>
                </div>
                <p className="text-[11px] text-emerald-600 font-medium mt-1">Reserved from certified stock</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Delivered to Farm</span>
                  <div className="p-2 bg-purple-50 text-purple-700 rounded-lg">
                    <Truck className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-black text-forest-950">
                    {dashboardData?.totalDeliveredKg ? dashboardData.totalDeliveredKg.toLocaleString() : 0}
                  </span>
                  <span className="text-xs text-gray-500 font-semibold">kg</span>
                </div>
                <p className="text-[11px] text-gray-500 mt-1">Completed field deliveries</p>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">Marketplace Stock</span>
                  <div className="p-2 bg-amber-50 text-amber-700 rounded-lg">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                </div>
                <div className="mt-3 flex items-baseline gap-2">
                  <span className="text-2xl font-black text-forest-950">
                    {dashboardData?.certifiedInventoryCount !== undefined ? dashboardData.certifiedInventoryCount : inventory.length}
                  </span>
                  <span className="text-xs text-gray-500 font-semibold">Certified Batches</span>
                </div>
                <p className="text-[11px] text-amber-600 font-medium mt-1">Ready for application</p>
              </div>
            </div>

            {/* Quick Two Columns: Certified Inventory Highlights + Recent Requests */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Left 2 Cols: Certified Compost Available */}
              <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="text-sm font-bold text-forest-950">Available Certified Compost Batches</h3>
                    <p className="text-xs text-gray-500">Certified by composting facility inspectors with organic quality parameters</p>
                  </div>
                  <button
                    onClick={() => setActiveTab('marketplace')}
                    className="text-xs font-bold text-forest-800 hover:text-forest-950 flex items-center gap-1 cursor-pointer"
                  >
                    <span>View All</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {inventory.length === 0 ? (
                  <div className="py-10 text-center text-gray-400">
                    <Leaf className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                    <p className="text-xs">No certified compost batches currently in inventory.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {inventory.slice(0, 4).map((item) => (
                      <div
                        key={item.id}
                        className="p-4 rounded-xl border border-gray-200 hover:border-emerald-300 transition-all bg-[#fafcf9] flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-[11px] font-mono font-bold text-forest-900 bg-forest-100 px-2 py-0.5 rounded">
                              {item.batchCode}
                            </span>
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-emerald-100 text-emerald-800">
                              <ShieldCheck className="w-3 h-3" />
                              {item.qualityScore}/100
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-forest-950 line-clamp-1">{item.facilityName}</h4>
                          <p className="text-[11px] text-gray-500 flex items-center gap-1 mt-0.5">
                            <MapPin className="w-3 h-3" /> {item.facilityVillage}
                          </p>

                          <div className="mt-3 flex items-center justify-between text-xs pt-2 border-t border-gray-100">
                            <span className="text-gray-500">Stock:</span>
                            <span className="font-bold text-forest-900">{item.availableQuantityKg} kg</span>
                          </div>
                        </div>

                        <button
                          onClick={() => openNewRequestModal(item)}
                          className="mt-3 w-full py-1.5 bg-forest-800 hover:bg-forest-900 text-white rounded-lg text-xs font-bold transition-colors cursor-pointer"
                        >
                          Request from Batch
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right 1 Col: Farm Profile Card / Summary */}
              <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-bold text-forest-950">Farm Profile Details</h3>
                    <button
                      onClick={() => setShowProfileModal(true)}
                      className="text-xs font-bold text-emerald-700 hover:text-emerald-900 cursor-pointer"
                    >
                      {profile ? 'Edit' : 'Create'}
                    </button>
                  </div>

                  {profile ? (
                    <div className="space-y-3 text-xs">
                      <div className="p-3 bg-forest-50/60 rounded-xl border border-forest-100">
                        <span className="text-gray-500 text-[11px] block">Farm Name</span>
                        <span className="font-bold text-forest-950 text-sm">{profile.farmName}</span>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2.5 bg-gray-50 rounded-lg">
                          <span className="text-gray-400 text-[10px] block">Village</span>
                          <span className="font-bold text-gray-800">{profile.village}</span>
                        </div>
                        <div className="p-2.5 bg-gray-50 rounded-lg">
                          <span className="text-gray-400 text-[10px] block">Farm Size</span>
                          <span className="font-bold text-gray-800">{profile.farmSizeAcres} Acres</span>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div className="p-2.5 bg-gray-50 rounded-lg">
                          <span className="text-gray-400 text-[10px] block">Soil Type</span>
                          <span className="font-bold text-gray-800">{profile.soilTypeDisplay || profile.soilType}</span>
                        </div>
                        <div className="p-2.5 bg-gray-50 rounded-lg">
                          <span className="text-gray-400 text-[10px] block">Irrigation</span>
                          <span className="font-bold text-gray-800">{profile.irrigationTypeDisplay || profile.irrigationType}</span>
                        </div>
                      </div>

                      <div className="p-2.5 bg-gray-50 rounded-lg">
                        <span className="text-gray-400 text-[10px] block">Primary Crop</span>
                        <span className="font-bold text-emerald-800">{profile.primaryCrop} {profile.secondaryCrop ? `& ${profile.secondaryCrop}` : ''}</span>
                      </div>
                    </div>
                  ) : (
                    <div className="py-8 text-center text-gray-400">
                      <UserCheck className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                      <p className="text-xs">No profile set up yet.</p>
                      <button
                        onClick={() => setShowProfileModal(true)}
                        className="mt-3 px-3 py-1.5 bg-forest-800 text-white rounded-lg text-xs font-bold"
                      >
                        Create Profile
                      </button>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-[11px] text-gray-500">
                  <span>Soil-to-Compost AI Match</span>
                  <span className="font-bold text-emerald-700">Active</span>
                </div>
              </div>
            </div>

            {/* Recent Orders Overview */}
            <div className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-sm font-bold text-forest-950">Recent Compost Requests</h3>
                <button
                  onClick={() => setActiveTab('requests')}
                  className="text-xs font-bold text-forest-800 hover:text-forest-950 flex items-center gap-1 cursor-pointer"
                >
                  <span>View All Requests</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {requests.length === 0 ? (
                <div className="py-8 text-center text-gray-400">
                  <FileText className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                  <p className="text-xs">No compost requests placed yet.</p>
                  <button
                    onClick={() => openNewRequestModal()}
                    className="mt-3 px-3 py-1.5 bg-forest-800 text-white rounded-lg text-xs font-bold cursor-pointer"
                  >
                    Place First Request
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-100 text-gray-400 font-semibold">
                        <th className="py-2.5 px-3">Order #</th>
                        <th className="py-2.5 px-3">Requested Qty</th>
                        <th className="py-2.5 px-3">Crop & Soil</th>
                        <th className="py-2.5 px-3">Preferred Date</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-50">
                      {requests.slice(0, 5).map((req) => (
                        <tr key={req.id} className="hover:bg-forest-50/30">
                          <td className="py-3 px-3 font-mono font-bold text-gray-800">REQ-{req.id}</td>
                          <td className="py-3 px-3 font-bold text-forest-950">{req.requestedQuantityKg} kg</td>
                          <td className="py-3 px-3 text-gray-600">
                            {req.cropType} <span className="text-gray-400">({req.soilTypeDisplay || req.soilType})</span>
                          </td>
                          <td className="py-3 px-3 text-gray-600">{req.preferredDeliveryDate}</td>
                          <td className="py-3 px-3">{getStatusBadge(req.requestStatus, req.requestStatusDisplay)}</td>
                          <td className="py-3 px-3 text-right">
                            <button
                              onClick={() => { setSelectedRequest(req); setShowDetailModal(true); }}
                              className="px-2 py-1 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded text-[11px] font-bold cursor-pointer"
                            >
                              Details
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ========================================================
            TAB 2: CERTIFIED COMPOST MARKETPLACE
        ======================================================== */}
        {activeTab === 'marketplace' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-forest-950">Certified Compost Marketplace</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Every batch here is lab-tested and certified by agricultural inspectors. Browse quality scores and available tonnage.
                </p>
              </div>
              <button
                onClick={() => openNewRequestModal()}
                className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>Submit Custom Order</span>
              </button>
            </div>

            {inventory.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center">
                <ShoppingBag className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                <h3 className="text-sm font-bold text-gray-700">No Certified Compost in Inventory</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                  Composting batches are currently undergoing active decomposition and maturation in village facilities. They will appear here once inspected and certified.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {inventory.map((item) => (
                  <div
                    key={item.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs hover:border-emerald-400 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Batch Header */}
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-mono text-xs font-bold text-forest-900 bg-forest-50 px-2.5 py-1 rounded-lg border border-forest-200/60">
                          {item.batchCode}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          <Award className="w-3.5 h-3.5" />
                          QC: {item.qualityScore}/100
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-forest-950 mb-1">{item.facilityName}</h3>
                      <p className="text-xs text-gray-500 flex items-center gap-1 mb-4">
                        <MapPin className="w-3.5 h-3.5 text-gray-400" /> {item.facilityVillage} • Capacity: {item.facilityCapacityKg ? `${item.facilityCapacityKg.toLocaleString()} kg` : 'Standard'}
                      </p>

                      {/* Stock Info Grid */}
                      <div className="grid grid-cols-2 gap-2 p-3 bg-gray-50/80 rounded-xl border border-gray-100 text-xs mb-4">
                        <div>
                          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Available Stock</span>
                          <span className="font-black text-forest-950 text-sm">{item.availableQuantityKg} kg</span>
                        </div>
                        <div>
                          <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Total Produced</span>
                          <span className="font-semibold text-gray-700 text-sm">{item.totalProducedKg} kg</span>
                        </div>
                      </div>

                      {/* Certificate details */}
                      <div className="text-[11px] text-gray-500 space-y-1 pb-2">
                        <div className="flex justify-between">
                          <span>Certificate Code:</span>
                          <span className="font-mono font-semibold text-gray-700">{item.certificateCode || 'QC-CERT-APPROVED'}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Status:</span>
                          <span className="font-bold text-emerald-700">Lab Certified & Approved</span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => openNewRequestModal(item)}
                      className="mt-4 w-full py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <span>Request Compost from Batch</span>
                      <ArrowRight className="w-3.5 h-3.5 text-emerald-400" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            TAB 3: MY COMPOST ORDERS / REQUESTS
        ======================================================== */}
        {activeTab === 'requests' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h2 className="text-base font-bold text-forest-950">My Compost Orders</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Track request status, review intelligent allocation recommendations, and inspect dispatch timelines.
                </p>
              </div>
              <button
                onClick={() => openNewRequestModal()}
                className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer flex items-center gap-2"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>New Request</span>
              </button>
            </div>

            {/* Filter Tabs */}
            <div className="flex flex-wrap gap-1.5 bg-gray-100 p-1.5 rounded-xl text-xs">
              {['ALL', 'PENDING', 'APPROVED', 'ALLOCATED', 'DISPATCHED', 'DELIVERED', 'REJECTED', 'CANCELLED'].map((f) => (
                <button
                  key={f}
                  onClick={() => setRequestFilter(f)}
                  className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                    requestFilter === f
                      ? 'bg-white text-forest-900 shadow-xs'
                      : 'text-gray-500 hover:text-gray-900'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {filteredRequests.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center">
                <FileText className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                <h3 className="text-sm font-bold text-gray-700">No requests found</h3>
                <p className="text-xs text-gray-500 mt-1">
                  {requestFilter === 'ALL'
                    ? "You haven't submitted any compost requests yet."
                    : `No compost requests matching status: ${requestFilter}`}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredRequests.map((req) => (
                  <div
                    key={req.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs hover:border-gray-300 transition-all"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-mono text-xs font-black text-forest-900">REQ-{req.id}</span>
                          {getStatusBadge(req.requestStatus, req.requestStatusDisplay)}
                          <span className="text-xs text-gray-400">• Requested on {req.requestedAt ? new Date(req.requestedAt).toLocaleDateString() : 'Recent'}</span>
                        </div>
                        <h4 className="text-sm font-bold text-forest-950">
                          {req.requestedQuantityKg} kg Organic Compost for {req.cropType}
                        </h4>
                        <p className="text-xs text-gray-500 mt-0.5">
                          Soil: <span className="font-semibold text-gray-700">{req.soilTypeDisplay || req.soilType}</span> • Farm Size: <span className="font-semibold text-gray-700">{req.farmSizeAcres} Acres</span> • Delivery Village: <span className="font-semibold text-gray-700">{req.village}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2 self-end sm:self-center">
                        {req.requestStatus === 'PENDING' && (
                          <button
                            onClick={() => handleCancelRequest(req.id)}
                            className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 rounded-xl text-xs font-bold transition-all cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}

                        <button
                          onClick={() => { setSelectedRequest(req); setShowDetailModal(true); }}
                          className="px-3.5 py-1.5 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                        >
                          View Details
                        </button>
                      </div>
                    </div>

                    {/* Rejection notice banner if rejected */}
                    {req.requestStatus === 'REJECTED' && req.rejectionReason && (
                      <div className="mt-3 p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold">Rejection Reason: </span>
                          <span>{req.rejectionReason}</span>
                        </div>
                      </div>
                    )}

                    {/* Allocation info banner if allocated */}
                    {(req.requestStatus === 'ALLOCATED' || req.requestStatus === 'PARTIALLY_ALLOCATED') && (
                      <div className="mt-3 p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl text-xs text-forest-900 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-emerald-600" />
                          <span>
                            Allocated: <strong>{req.allocatedQuantityKg} kg</strong>
                            {req.unfulfilledQuantityKg && req.unfulfilledQuantityKg > 0
                              ? ` (Unfulfilled: ${req.unfulfilledQuantityKg} kg from next cycle)`
                              : ' (100% Full Fulfillment)'}
                          </span>
                        </div>
                        <button
                          onClick={() => setActiveTab('allocations')}
                          className="text-xs font-bold text-emerald-800 hover:underline cursor-pointer"
                        >
                          View Allocation
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            TAB 4: ALLOCATIONS & SCORING EXPLANATIONS
        ======================================================== */}
        {activeTab === 'allocations' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
              <h2 className="text-base font-bold text-forest-950">Intelligent Allocations & Suitability Scoring</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Transparent and explainable organic compost allocation. Learn exactly why a specific facility batch was recommended for your field.
              </p>
            </div>

            {allocations.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center">
                <Award className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                <h3 className="text-sm font-bold text-gray-700">No confirmed allocations yet</h3>
                <p className="text-xs text-gray-500 mt-1 max-w-md mx-auto">
                  Once your compost order is reviewed and approved by administrators, the intelligent allocation engine will match an optimal certified batch.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {allocations.map((alloc) => (
                  <div
                    key={alloc.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs hover:border-emerald-300 transition-all flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-mono text-xs font-black text-forest-900 bg-forest-50 px-2 py-0.5 rounded border border-forest-200">
                          ALLOC-{alloc.id}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                          Suitability: {alloc.suitabilityScore}/100
                        </span>
                      </div>

                      <h3 className="text-sm font-bold text-forest-950">
                        {alloc.allocatedQuantityKg} kg from {alloc.facilityName}
                      </h3>
                      <p className="text-xs text-gray-500 mt-0.5">
                        Batch: <span className="font-mono font-bold text-gray-700">{alloc.batchCode}</span> • Certificate: <span className="font-mono font-semibold text-gray-600">{alloc.certificateCode || 'Certified'}</span>
                      </p>

                      {/* Explanation box */}
                      <div className="mt-4 p-3 bg-gray-50 rounded-xl border border-gray-100 text-xs text-gray-600">
                        <p className="line-clamp-3 italic">
                          "{alloc.allocationExplanation || 'Allocation confirmed according to village soil and crop suitability matrix.'}"
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between">
                      <span className="text-[11px] text-gray-400">
                        Allocated {alloc.allocatedAt ? new Date(alloc.allocatedAt).toLocaleDateString() : 'Recently'}
                      </span>
                      <button
                        onClick={() => { setSelectedAllocation(alloc); setShowExplanationModal(true); }}
                        className="text-xs font-bold text-forest-800 hover:text-forest-950 flex items-center gap-1 cursor-pointer"
                      >
                        <Info className="w-3.5 h-3.5" />
                        <span>Inspect Explanation</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            TAB 5: FARM DELIVERIES TRACKING
        ======================================================== */}
        {activeTab === 'deliveries' && (
          <div className="space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
              <h2 className="text-base font-bold text-forest-950">Farm Deliveries Tracking</h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Track transportation of allocated compost from the facility processing warehouse directly to your farm gates.
              </p>
            </div>

            {deliveries.length === 0 ? (
              <div className="bg-white p-12 rounded-2xl border border-gray-200/80 text-center">
                <Truck className="w-10 h-10 mx-auto text-gray-300 mb-2" />
                <h3 className="text-sm font-bold text-gray-700">No active deliveries</h3>
                <p className="text-xs text-gray-500 mt-1">
                  Deliveries are initiated automatically once your compost allocation is dispatched from the facility.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {deliveries.map((deliv) => (
                  <div
                    key={deliv.id}
                    className="bg-white rounded-2xl border border-gray-200/80 p-5 shadow-xs"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-black text-forest-900">DIST-{deliv.id}</span>
                          {deliv.deliveryStatus === 'DELIVERED' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-green-100 text-green-800 border border-green-200">
                              <CheckCircle2 className="w-3 h-3" /> Delivered
                            </span>
                          ) : deliv.deliveryStatus === 'DISPATCHED' ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-200">
                              <Truck className="w-3 h-3" /> In Transit
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
                              <Clock className="w-3 h-3" /> Awaiting Dispatch
                            </span>
                          )}
                        </div>
                        <h4 className="text-sm font-bold text-forest-950 mt-1">
                          Delivery to: {deliv.deliveryAddress}
                        </h4>
                      </div>

                      <div className="text-right">
                        <span className="text-xs text-gray-400 block">Quantity</span>
                        <span className="text-base font-black text-forest-950">
                          {deliv.deliveredQuantityKg || deliv.dispatchedQuantityKg} kg
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-gray-600">
                      <div>
                        <span className="text-gray-400 text-[10px] block">Facility Source</span>
                        <span className="font-bold text-gray-800">{deliv.facilityName} (Batch: {deliv.batchCode})</span>
                      </div>
                      <div>
                        <span className="text-gray-400 text-[10px] block">Dispatched At</span>
                        <span className="font-semibold text-gray-800">
                          {deliv.dispatchedAt ? new Date(deliv.dispatchedAt).toLocaleString() : 'Pending'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-400 text-[10px] block">Delivered At</span>
                        <span className="font-semibold text-emerald-800">
                          {deliv.deliveredAt ? new Date(deliv.deliveredAt).toLocaleString() : 'In Progress'}
                        </span>
                      </div>
                    </div>

                    {deliv.deliveryRemarks && (
                      <div className="mt-3 p-2.5 bg-gray-50 rounded-lg text-xs text-gray-600">
                        <span className="font-bold text-gray-700">Remarks: </span>
                        <span>{deliv.deliveryRemarks}</span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ========================================================
            TAB 6: FARM PROFILE MANAGEMENT
        ======================================================== */}
        {activeTab === 'profile' && (
          <div className="space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs max-w-3xl">
              <div className="flex items-center justify-between pb-4 border-b border-gray-100 mb-6">
                <div>
                  <h2 className="text-base font-bold text-forest-950">Farm Profile Details</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    Maintain accurate farm soil and cropping details to receive optimized compost recommendations.
                  </p>
                </div>
                {profile && (
                  <span className="agri-badge bg-emerald-50 text-emerald-800 border-emerald-200">
                    Profile Active
                  </span>
                )}
              </div>

              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Farm Name *</label>
                    <input
                      type="text"
                      required
                      value={profileFormData.farmName}
                      onChange={(e) => setProfileFormData({ ...profileFormData, farmName: e.target.value })}
                      placeholder="e.g. Patel Organic Bio-Farm"
                      className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Village / Panchayat *</label>
                    <input
                      type="text"
                      required
                      value={profileFormData.village}
                      onChange={(e) => setProfileFormData({ ...profileFormData, village: e.target.value })}
                      placeholder="e.g. Green Valley"
                      className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-gray-700 mb-1">Farm Address / Survey No. *</label>
                  <input
                    type="text"
                    required
                    value={profileFormData.farmAddress}
                    onChange={(e) => setProfileFormData({ ...profileFormData, farmAddress: e.target.value })}
                    placeholder="e.g. Survey 44, North Canal Road"
                    className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Farm Size (Acres) *</label>
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      required
                      value={profileFormData.farmSizeAcres}
                      onChange={(e) => setProfileFormData({ ...profileFormData, farmSizeAcres: e.target.value })}
                      placeholder="e.g. 5.5"
                      className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Soil Type *</label>
                    <select
                      value={profileFormData.soilType}
                      onChange={(e) => setProfileFormData({ ...profileFormData, soilType: e.target.value })}
                      className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                    >
                      {SOIL_TYPES.map(st => (
                        <option key={st.value} value={st.value}>{st.label}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Irrigation System</label>
                    <select
                      value={profileFormData.irrigationType}
                      onChange={(e) => setProfileFormData({ ...profileFormData, irrigationType: e.target.value })}
                      className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                    >
                      {IRRIGATION_TYPES.map(it => (
                        <option key={it.value} value={it.value}>{it.label}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Primary Crop *</label>
                    <input
                      type="text"
                      required
                      value={profileFormData.primaryCrop}
                      onChange={(e) => setProfileFormData({ ...profileFormData, primaryCrop: e.target.value })}
                      placeholder="e.g. Cotton, Paddy, Vegetables"
                      className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-gray-700 mb-1">Secondary / Rotation Crop</label>
                    <input
                      type="text"
                      value={profileFormData.secondaryCrop}
                      onChange={(e) => setProfileFormData({ ...profileFormData, secondaryCrop: e.target.value })}
                      placeholder="e.g. Pulses, Wheat, Sugarcane"
                      className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    type="submit"
                    className="px-6 py-2.5 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
                  >
                    {profile ? 'Save Profile Changes' : 'Create Farm Profile'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>

      {/* ========================================================
          MODAL 1: REQUEST COMPOST MODAL
      ======================================================== */}
      {showRequestModal && (
        <Modal
          isOpen={showRequestModal}
          onClose={() => setShowRequestModal(false)}
          title="Submit Compost Request"
        >
          <form onSubmit={handleCreateRequest} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Requested Quantity (kg) *
                </label>
                <input
                  type="number"
                  step="1"
                  min="1"
                  required
                  value={requestFormData.requestedQuantityKg}
                  onChange={(e) => setRequestFormData({ ...requestFormData, requestedQuantityKg: e.target.value })}
                  placeholder="e.g. 250"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Target Crop *
                </label>
                <input
                  type="text"
                  required
                  value={requestFormData.cropType}
                  onChange={(e) => setRequestFormData({ ...requestFormData, cropType: e.target.value })}
                  placeholder="e.g. Cotton, Wheat, Vegetables"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Farm Soil Type *
                </label>
                <select
                  value={requestFormData.soilType}
                  onChange={(e) => setRequestFormData({ ...requestFormData, soilType: e.target.value })}
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                >
                  {SOIL_TYPES.map(st => (
                    <option key={st.value} value={st.value}>{st.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Farm Size (Acres) *
                </label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={requestFormData.farmSizeAcres}
                  onChange={(e) => setRequestFormData({ ...requestFormData, farmSizeAcres: e.target.value })}
                  placeholder="e.g. 6.0"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Village *
                </label>
                <input
                  type="text"
                  required
                  value={requestFormData.village}
                  onChange={(e) => setRequestFormData({ ...requestFormData, village: e.target.value })}
                  placeholder="e.g. Green Valley"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Preferred Delivery Date *
                </label>
                <input
                  type="date"
                  min={tomorrowStr}
                  required
                  value={requestFormData.preferredDeliveryDate}
                  onChange={(e) => setRequestFormData({ ...requestFormData, preferredDeliveryDate: e.target.value })}
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Farm Delivery Address *
              </label>
              <input
                type="text"
                required
                value={requestFormData.deliveryAddress}
                onChange={(e) => setRequestFormData({ ...requestFormData, deliveryAddress: e.target.value })}
                placeholder="e.g. Survey 44, North Canal Road"
                className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">
                Additional Organic Requirements / Notes
              </label>
              <textarea
                rows={2}
                value={requestFormData.additionalNotes}
                onChange={(e) => setRequestFormData({ ...requestFormData, additionalNotes: e.target.value })}
                placeholder="e.g. Vegetative conditioning for cotton crop; requires high nitrogen balance."
                className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowRequestModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                Submit Request
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ========================================================
          MODAL 2: REQUEST DETAIL & TRACKING MODAL
      ======================================================== */}
      {showDetailModal && selectedRequest && (
        <Modal
          isOpen={showDetailModal}
          onClose={() => setShowDetailModal(false)}
          title={`Compost Request #REQ-${selectedRequest.id}`}
        >
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-gray-100">
              <span className="text-gray-500">Current Status:</span>
              {getStatusBadge(selectedRequest.requestStatus, selectedRequest.requestStatusDisplay)}
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-gray-50 rounded-xl">
              <div>
                <span className="text-gray-400 block text-[10px]">Requested Quantity</span>
                <span className="font-bold text-forest-950 text-sm">{selectedRequest.requestedQuantityKg} kg</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Allocated Quantity</span>
                <span className="font-bold text-emerald-800 text-sm">{selectedRequest.allocatedQuantityKg || 0} kg</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Crop Type</span>
                <span className="font-bold text-gray-800">{selectedRequest.cropType}</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Soil Type</span>
                <span className="font-bold text-gray-800">{selectedRequest.soilTypeDisplay || selectedRequest.soilType}</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Farm Size</span>
                <span className="font-bold text-gray-800">{selectedRequest.farmSizeAcres} Acres</span>
              </div>
              <div>
                <span className="text-gray-400 block text-[10px]">Preferred Delivery</span>
                <span className="font-bold text-gray-800">{selectedRequest.preferredDeliveryDate}</span>
              </div>
            </div>

            <div>
              <span className="text-gray-400 block text-[10px] mb-0.5">Delivery Address</span>
              <p className="font-semibold text-gray-800">{selectedRequest.deliveryAddress}, {selectedRequest.village}</p>
            </div>

            {selectedRequest.additionalNotes && (
              <div>
                <span className="text-gray-400 block text-[10px] mb-0.5">Additional Notes</span>
                <p className="p-2.5 bg-forest-50/50 rounded-lg text-forest-900 italic">"{selectedRequest.additionalNotes}"</p>
              </div>
            )}

            {selectedRequest.rejectionReason && (
              <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700">
                <span className="font-bold block mb-0.5">Rejection Reason:</span>
                <span>{selectedRequest.rejectionReason}</span>
              </div>
            )}

            <div className="pt-3 border-t border-gray-100 flex justify-end">
              <button
                onClick={() => setShowDetailModal(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ========================================================
          MODAL 3: ALLOCATION EXPLANATION MODAL
      ======================================================== */}
      {showExplanationModal && selectedAllocation && (
        <Modal
          isOpen={showExplanationModal}
          onClose={() => setShowExplanationModal(false)}
          title={`Allocation Explanation #${selectedAllocation.id}`}
        >
          <div className="space-y-4 text-xs">
            <div className="p-4 bg-emerald-50/80 rounded-2xl border border-emerald-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider block">Suitability Match Score</span>
                <span className="text-2xl font-black text-forest-950">{selectedAllocation.suitabilityScore} / 100</span>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-emerald-700 font-bold uppercase tracking-wider block">Allocated Batch</span>
                <span className="font-mono font-bold text-forest-900">{selectedAllocation.batchCode}</span>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-bold text-gray-800">Explainable Algorithm Reasoning:</h4>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-200 text-gray-700 leading-relaxed">
                {selectedAllocation.allocationExplanation || 'Allocation matched based on optimal soil nutrient compatibility, farm application rates, and village transportation distance.'}
              </div>
            </div>

            <div className="p-3 bg-forest-50/50 rounded-xl border border-forest-100 text-[11px] text-forest-900 space-y-1">
              <div className="flex justify-between">
                <span>Facility:</span>
                <span className="font-bold">{selectedAllocation.facilityName}</span>
              </div>
              <div className="flex justify-between">
                <span>Quality Certificate:</span>
                <span className="font-mono font-bold">{selectedAllocation.certificateCode || 'Certified QC-Grade-A'}</span>
              </div>
              <div className="flex justify-between">
                <span>Approved By:</span>
                <span className="font-semibold">{selectedAllocation.allocatedByName || 'System Administrator'}</span>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={() => setShowExplanationModal(false)}
                className="px-4 py-2 bg-forest-800 text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Understood
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ========================================================
          MODAL 4: FARM PROFILE MODAL
      ======================================================== */}
      {showProfileModal && (
        <Modal
          isOpen={showProfileModal}
          onClose={() => setShowProfileModal(false)}
          title={profile ? 'Update Farm Profile' : 'Setup Farm Profile'}
        >
          <form onSubmit={handleSaveProfile} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Farm Name *</label>
                <input
                  type="text"
                  required
                  value={profileFormData.farmName}
                  onChange={(e) => setProfileFormData({ ...profileFormData, farmName: e.target.value })}
                  placeholder="e.g. Patel Organic Bio-Farm"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Village / Panchayat *</label>
                <input
                  type="text"
                  required
                  value={profileFormData.village}
                  onChange={(e) => setProfileFormData({ ...profileFormData, village: e.target.value })}
                  placeholder="e.g. Green Valley"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1">Farm Address / Survey No. *</label>
              <input
                type="text"
                required
                value={profileFormData.farmAddress}
                onChange={(e) => setProfileFormData({ ...profileFormData, farmAddress: e.target.value })}
                placeholder="e.g. Survey 44, North Canal Road"
                className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Farm Size (Acres) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0.1"
                  required
                  value={profileFormData.farmSizeAcres}
                  onChange={(e) => setProfileFormData({ ...profileFormData, farmSizeAcres: e.target.value })}
                  placeholder="e.g. 5.5"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Soil Type *</label>
                <select
                  value={profileFormData.soilType}
                  onChange={(e) => setProfileFormData({ ...profileFormData, soilType: e.target.value })}
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                >
                  {SOIL_TYPES.map(st => (
                    <option key={st.value} value={st.value}>{st.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Irrigation System</label>
                <select
                  value={profileFormData.irrigationType}
                  onChange={(e) => setProfileFormData({ ...profileFormData, irrigationType: e.target.value })}
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                >
                  {IRRIGATION_TYPES.map(it => (
                    <option key={it.value} value={it.value}>{it.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Primary Crop *</label>
                <input
                  type="text"
                  required
                  value={profileFormData.primaryCrop}
                  onChange={(e) => setProfileFormData({ ...profileFormData, primaryCrop: e.target.value })}
                  placeholder="e.g. Cotton, Paddy, Vegetables"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-700 mb-1">Secondary Crop</label>
                <input
                  type="text"
                  value={profileFormData.secondaryCrop}
                  onChange={(e) => setProfileFormData({ ...profileFormData, secondaryCrop: e.target.value })}
                  placeholder="e.g. Pulses, Wheat"
                  className="w-full text-xs p-2.5 border border-gray-300 rounded-xl focus:ring-2 focus:ring-forest-800 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-gray-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowProfileModal(false)}
                className="px-4 py-2 border border-gray-200 text-gray-600 rounded-xl text-xs font-bold hover:bg-gray-50 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl text-xs font-bold transition-all shadow-xs cursor-pointer"
              >
                {profile ? 'Save Profile' : 'Create Profile'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
}
