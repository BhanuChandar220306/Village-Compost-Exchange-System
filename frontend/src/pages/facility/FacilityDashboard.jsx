import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { facilityApi } from '../../api/facility';
import DashboardLayout from '../../components/DashboardLayout';
import Modal from '../../components/Modal';
import NotificationToast from '../../components/NotificationToast';
import AdminAllocationModule from '../../components/admin/AdminAllocationModule';
import AdminRewardsAndPanchayatModule from '../../components/admin/AdminRewardsAndPanchayatModule';
import {
  LayoutDashboard,
  Building2,
  Inbox,
  Layers,
  Activity,
  Award,
  Package,
  Plus,
  RefreshCw,
  CheckCircle2,
  AlertCircle,
  Clock,
  Scale,
  MapPin,
  Calendar,
  Thermometer,
  Droplets,
  ArrowRight,
  PauseCircle,
  PlayCircle,
  FileCheck2,
  Eye,
  Search,
  Filter,
  ShieldCheck,
  Check,
  ChevronRight,
  TrendingUp,
  FileText,
  Sparkles,
  Truck,
  Trophy
} from 'lucide-react';

const BATCH_STAGES = [
  { id: 'WASTE_RECEIVED', label: 'Waste Received', desc: 'Raw feedstocks loaded & weighed' },
  { id: 'MIXING', label: 'Mixing', desc: 'C/N ratio and moisture balanced' },
  { id: 'DECOMPOSITION', label: 'Decomposition', desc: 'Active thermophilic phase (55-65°C)' },
  { id: 'MATURATION', label: 'Maturation', desc: 'Mesophilic curing & stabilization' },
  { id: 'QUALITY_CHECK', label: 'Quality Check', desc: 'Testing odor, texture & parameters' },
  { id: 'COMPLETED', label: 'Completed', desc: 'Screened, certified & stocked' }
];

export default function FacilityDashboard() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('overview');

  // Core Data
  const [stats, setStats] = useState(null);
  const [facilities, setFacilities] = useState([]);
  const [intakes, setIntakes] = useState([]);
  const [availableCollections, setAvailableCollections] = useState([]);
  const [batches, setBatches] = useState([]);
  const [certificates, setCertificates] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Notifications
  const [toast, setToast] = useState(null);

  // Modals & Selected items
  const [showFacilityModal, setShowFacilityModal] = useState(false);
  const [facilityFormData, setFacilityFormData] = useState({
    facilityName: '',
    facilityCode: '',
    village: '',
    address: '',
    capacityKg: ''
  });

  const [showIntakeModal, setShowIntakeModal] = useState(false);
  const [selectedCollection, setSelectedCollection] = useState(null);
  const [intakeFormData, setIntakeFormData] = useState({
    facilityId: '',
    receivedQuantityKg: '',
    remarks: ''
  });

  const [showBatchModal, setShowBatchModal] = useState(false);
  const [unconsumedIntakes, setUnconsumedIntakes] = useState([]);
  const [batchFormData, setBatchFormData] = useState({
    facilityId: '',
    batchName: '',
    startDate: new Date().toISOString().split('T')[0],
    expectedCompletionDate: new Date(Date.now() + 45 * 86400000).toISOString().split('T')[0],
    notes: '',
    wasteIntakeIds: []
  });

  const [selectedBatchDetail, setSelectedBatchDetail] = useState(null);
  const [showDetailModal, setShowDetailModal] = useState(false);

  // Monitoring modal
  const [showMonitoringModal, setShowMonitoringModal] = useState(false);
  const [targetBatchForMon, setTargetBatchForMon] = useState(null);
  const [monFormData, setMonFormData] = useState({
    temperatureCelsius: '',
    moisturePercentage: '',
    remarks: '',
    monitoringMethod: 'Digital Core Probe'
  });

  // Inspection modal
  const [showInspectionModal, setShowInspectionModal] = useState(false);
  const [targetBatchForInsp, setTargetBatchForInsp] = useState(null);
  const [inspFormData, setInspFormData] = useState({
    appearance: 'Dark brown, uniform crumbly texture',
    smell: 'Rich earthy aroma, no foul odor',
    texture: 'Fine granular, passes 4mm mesh',
    moisturePercentage: '32.0',
    temperatureCelsius: '28.0',
    qualityScore: '92',
    inspectionResult: 'APPROVED',
    remarks: 'Grade-A organic certified compost ready for soil replenishment'
  });

  // Completion modal
  const [showCompleteModal, setShowCompleteModal] = useState(false);
  const [targetBatchForComplete, setTargetBatchForComplete] = useState(null);
  const [completeFormData, setCompleteFormData] = useState({
    actualCompostOutputKg: '',
    notes: ''
  });

  // Certificate Viewer modal
  const [selectedCertificate, setSelectedCertificate] = useState(null);
  const [showCertModal, setShowCertModal] = useState(false);

  // Batch filters
  const [batchFacilityFilter, setBatchFacilityFilter] = useState('');
  const [batchStageFilter, setBatchStageFilter] = useState('');
  const [batchStatusFilter, setBatchStatusFilter] = useState('');

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
  };

  const loadAllData = async () => {
    try {
      setLoading(true);
      const [
        statsData,
        facsData,
        intakesData,
        availColsData,
        batchesData,
        certsData,
        invData
      ] = await Promise.all([
        facilityApi.getDashboardStats().catch(() => ({ data: null })),
        facilityApi.getFacilities().catch(() => ({ data: [] })),
        facilityApi.getIntakes().catch(() => ({ data: [] })),
        facilityApi.getAvailableCollections().catch(() => ({ data: [] })),
        facilityApi.getBatches().catch(() => ({ data: [] })),
        facilityApi.getAllCertificates().catch(() => ({ data: [] })),
        facilityApi.getInventory().catch(() => ({ data: [] }))
      ]);

      setStats(statsData?.data || null);
      setFacilities(facsData?.data || []);
      setIntakes(intakesData?.data || []);
      setAvailableCollections(availColsData?.data || []);
      setBatches(batchesData?.data || []);
      setCertificates(certsData?.data || []);
      setInventory(invData?.data || []);
    } catch (err) {
      showToast('Error loading facility operations data', 'error');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadAllData();
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadAllData();
  };

  // Nav Items
  const navItems = [
    { id: 'overview', label: 'Operations Overview', icon: LayoutDashboard },
    { id: 'facilities', label: 'Compost Facilities', icon: Building2, badge: facilities.length },
    { id: 'intakes', label: 'Waste Intake', icon: Inbox, badge: availableCollections.length },
    { id: 'batches', label: 'Compost Batches', icon: Layers, badge: batches.filter(b => b.batchStatus === 'ACTIVE').length },
    { id: 'monitoring', label: 'Monitoring Logs', icon: Activity },
    { id: 'quality', label: 'Quality & Certificates', icon: Award, badge: certificates.length },
    { id: 'inventory', label: 'Finished Inventory', icon: Package },
    { id: 'farmer-requests', label: 'Farmer Orders', icon: FileText },
    { id: 'allocation-engine', label: 'Intelligent Allocation', icon: Sparkles },
    { id: 'distributions', label: 'Distributions & Delivery', icon: Truck },
    { id: 'village-distances', label: 'Village Distances', icon: MapPin },
    { id: 'demand-analytics', label: 'Demand Analytics', icon: TrendingUp },
    { id: 'rewards-panchayat', label: 'Rewards & Governance', icon: Trophy }
  ];

  // 1. Create Facility
  const handleCreateFacility = async (e) => {
    e.preventDefault();
    try {
      await facilityApi.createFacility({
        ...facilityFormData,
        capacityKg: parseFloat(facilityFormData.capacityKg)
      });
      showToast('Compost facility created successfully');
      setShowFacilityModal(false);
      setFacilityFormData({ facilityName: '', facilityCode: '', village: '', address: '', capacityKg: '' });
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create facility', 'error');
    }
  };

  // 2. Toggle Facility Status
  const handleToggleFacility = async (fac) => {
    try {
      if (fac.active) {
        await facilityApi.deactivateFacility(fac.id);
        showToast(`Facility ${fac.facilityName} deactivated`);
      } else {
        await facilityApi.activateFacility(fac.id);
        showToast(`Facility ${fac.facilityName} activated`);
      }
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Status update failed', 'error');
    }
  };

  // 3. Open Intake Modal
  const openIntakeModal = (col) => {
    setSelectedCollection(col);
    setIntakeFormData({
      facilityId: facilities.find(f => f.active)?.id || '',
      receivedQuantityKg: col.actualQuantity || '',
      remarks: ''
    });
    setShowIntakeModal(true);
  };

  const handleRecordIntake = async (e) => {
    e.preventDefault();
    try {
      await facilityApi.createIntake({
        facilityId: parseInt(intakeFormData.facilityId, 10),
        wasteCollectionId: selectedCollection.id,
        receivedQuantityKg: parseFloat(intakeFormData.receivedQuantityKg),
        remarks: intakeFormData.remarks
      });
      showToast(`Intake recorded: ${intakeFormData.receivedQuantityKg} kg added to facility stock`);
      setShowIntakeModal(false);
      setSelectedCollection(null);
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record intake', 'error');
    }
  };

  // 4. Open Create Batch Modal
  const openCreateBatchModal = async () => {
    const defaultFacId = facilities.find(f => f.active)?.id || '';
    setBatchFormData({
      facilityId: defaultFacId,
      batchName: `Batch-${new Date().toISOString().slice(2, 10).replace(/-/g, '')}-A`,
      startDate: new Date().toISOString().split('T')[0],
      expectedCompletionDate: new Date(Date.now() + 45 * 86400000).toISOString().split('T')[0],
      notes: '',
      wasteIntakeIds: []
    });

    if (defaultFacId) {
      try {
        const res = await facilityApi.getIntakes(defaultFacId, true);
        setUnconsumedIntakes(res.data || []);
      } catch (e) {
        setUnconsumedIntakes([]);
      }
    }
    setShowBatchModal(true);
  };

  const handleFacilityChangeInBatch = async (facId) => {
    setBatchFormData(prev => ({ ...prev, facilityId: facId, wasteIntakeIds: [] }));
    if (facId) {
      try {
        const res = await facilityApi.getIntakes(facId, true);
        setUnconsumedIntakes(res.data || []);
      } catch (e) {
        setUnconsumedIntakes([]);
      }
    } else {
      setUnconsumedIntakes([]);
    }
  };

  const toggleIntakeSelection = (intakeId) => {
    setBatchFormData(prev => {
      const exists = prev.wasteIntakeIds.includes(intakeId);
      return {
        ...prev,
        wasteIntakeIds: exists
          ? prev.wasteIntakeIds.filter(id => id !== intakeId)
          : [...prev.wasteIntakeIds, intakeId]
      };
    });
  };

  const handleCreateBatch = async (e) => {
    e.preventDefault();
    try {
      await facilityApi.createBatch({
        ...batchFormData,
        facilityId: parseInt(batchFormData.facilityId, 10)
      });
      showToast('Compost batch successfully created and started');
      setShowBatchModal(false);
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create batch', 'error');
    }
  };

  // 5. View Batch Detail
  const handleViewBatch = async (batchId) => {
    try {
      const res = await facilityApi.getBatchDetail(batchId);
      setSelectedBatchDetail(res.data);
      setShowDetailModal(true);
    } catch (err) {
      showToast('Failed to load batch details', 'error');
    }
  };

  // 6. Advance Stage
  const handleAdvanceStage = async (batchId, nextStage) => {
    try {
      await facilityApi.updateBatchStage(batchId, nextStage, `Advanced stage to ${nextStage}`);
      showToast(`Batch moved to stage: ${nextStage}`);
      if (selectedBatchDetail && selectedBatchDetail.id === batchId) {
        const res = await facilityApi.getBatchDetail(batchId);
        setSelectedBatchDetail(res.data);
      }
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Stage transition failed', 'error');
    }
  };

  // 7. Hold / Resume
  const handleHoldBatch = async (batchId) => {
    const reason = prompt('Please enter the reason for placing this batch ON HOLD:');
    if (reason === null) return;
    try {
      await facilityApi.holdBatch(batchId, reason);
      showToast('Batch placed ON HOLD');
      if (selectedBatchDetail && selectedBatchDetail.id === batchId) {
        const res = await facilityApi.getBatchDetail(batchId);
        setSelectedBatchDetail(res.data);
      }
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Hold failed', 'error');
    }
  };

  const handleResumeBatch = async (batchId) => {
    try {
      await facilityApi.resumeBatch(batchId);
      showToast('Batch resumed to ACTIVE status');
      if (selectedBatchDetail && selectedBatchDetail.id === batchId) {
        const res = await facilityApi.getBatchDetail(batchId);
        setSelectedBatchDetail(res.data);
      }
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Resume failed', 'error');
    }
  };

  // 8. Open Monitoring Modal
  const openMonitoringModal = (batch) => {
    setTargetBatchForMon(batch);
    setMonFormData({
      temperatureCelsius: '55.0',
      moisturePercentage: '52.0',
      remarks: '',
      monitoringMethod: 'Digital Core Probe'
    });
    setShowMonitoringModal(true);
  };

  const handleRecordMonitoring = async (e) => {
    e.preventDefault();
    try {
      await facilityApi.recordMonitoring(targetBatchForMon.id, {
        temperatureCelsius: parseFloat(monFormData.temperatureCelsius),
        moisturePercentage: parseFloat(monFormData.moisturePercentage),
        remarks: monFormData.remarks,
        monitoringMethod: monFormData.monitoringMethod
      });
      showToast('Decomposition temperature & moisture reading recorded');
      setShowMonitoringModal(false);
      if (selectedBatchDetail && selectedBatchDetail.id === targetBatchForMon.id) {
        const res = await facilityApi.getBatchDetail(targetBatchForMon.id);
        setSelectedBatchDetail(res.data);
      }
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to record reading', 'error');
    }
  };

  // 9. Open Inspection Modal
  const openInspectionModal = (batch) => {
    setTargetBatchForInsp(batch);
    setInspFormData({
      appearance: 'Dark brown, uniform crumbly texture',
      smell: 'Rich earthy forest aroma, zero ammonia smell',
      texture: 'Fine granular, passes 4mm mesh',
      moisturePercentage: '32.0',
      temperatureCelsius: '28.0',
      qualityScore: '94',
      inspectionResult: 'APPROVED',
      remarks: 'Grade-A Organic Compost certified for agricultural enrichment'
    });
    setShowInspectionModal(true);
  };

  const handleRecordInspection = async (e) => {
    e.preventDefault();
    try {
      const res = await facilityApi.recordInspection(targetBatchForInsp.id, {
        appearance: inspFormData.appearance,
        smell: inspFormData.smell,
        texture: inspFormData.texture,
        moisturePercentage: parseFloat(inspFormData.moisturePercentage),
        temperatureCelsius: parseFloat(inspFormData.temperatureCelsius),
        qualityScore: parseInt(inspFormData.qualityScore, 10),
        inspectionResult: inspFormData.inspectionResult,
        remarks: inspFormData.remarks
      });
      showToast(`Inspection saved! Certificate code: ${res.data.certificateCode || 'None'}`);
      setShowInspectionModal(false);
      if (selectedBatchDetail && selectedBatchDetail.id === targetBatchForInsp.id) {
        const detailRes = await facilityApi.getBatchDetail(targetBatchForInsp.id);
        setSelectedBatchDetail(detailRes.data);
      }
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Inspection failed', 'error');
    }
  };

  // 10. Open Complete Modal
  const openCompleteModal = (batch) => {
    setTargetBatchForComplete(batch);
    setCompleteFormData({
      actualCompostOutputKg: batch.estimatedCompostOutputKg || '',
      notes: 'Screened, bagged into 25kg sacks and warehoused'
    });
    setShowCompleteModal(true);
  };

  const handleCompleteBatch = async (e) => {
    e.preventDefault();
    try {
      await facilityApi.completeBatch(
        targetBatchForComplete.id,
        parseFloat(completeFormData.actualCompostOutputKg),
        completeFormData.notes
      );
      showToast('Batch successfully completed and registered into available inventory!');
      setShowCompleteModal(false);
      if (selectedBatchDetail && selectedBatchDetail.id === targetBatchForComplete.id) {
        const detailRes = await facilityApi.getBatchDetail(targetBatchForComplete.id);
        setSelectedBatchDetail(detailRes.data);
      }
      loadAllData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Completion failed', 'error');
    }
  };

  // 11. View Certificate
  const handleViewCertificate = async (certCode) => {
    try {
      const res = await facilityApi.getCertificateByCode(certCode);
      setSelectedCertificate(res.data);
      setShowCertModal(true);
    } catch (err) {
      showToast('Failed to load certificate', 'error');
    }
  };

  // Filtered Batches
  const filteredBatches = batches.filter(b => {
    if (batchFacilityFilter && b.facilityId !== parseInt(batchFacilityFilter, 10)) return false;
    if (batchStageFilter && b.currentStage !== batchStageFilter) return false;
    if (batchStatusFilter && b.batchStatus !== batchStatusFilter) return false;
    return true;
  });

  return (
    <DashboardLayout
      roleTitle="Composting Facility Operations"
      roleSubtitle="Organic waste intake, batch decomposition & quality certification"
      roleBadgeColor="bg-forest-800 text-emerald-300"
      navItems={navItems}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    >
      {toast && (
        <NotificationToast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}

      {/* Main Tab Views */}
      <div className="space-y-6">

        {/* ================= TAB 1: OVERVIEW ================= */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Top Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span className="text-xs font-semibold text-forest-800 tracking-wider uppercase">Facility Command Center</span>
                </div>
                <h1 className="text-2xl font-black text-forest-950 mt-1">
                  Composting Operations & Quality Control
                </h1>
                <p className="text-xs text-gray-500 mt-0.5">
                  Real-time monitoring of decentralized village composting facilities, batch maturation & inventory.
                </p>
              </div>
              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  onClick={handleRefresh}
                  disabled={refreshing}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 text-xs font-semibold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-forest-700' : ''}`} />
                  <span>Refresh</span>
                </button>
                <button
                  onClick={openCreateBatchModal}
                  className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-sm transition-colors cursor-pointer"
                >
                  <Plus className="w-4 h-4 text-emerald-400" />
                  <span>New Compost Batch</span>
                </button>
              </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
                <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
                  <span>Active Facilities</span>
                  <Building2 className="w-4 h-4 text-forest-700" />
                </div>
                <div className="mt-2 text-2xl font-black text-forest-950">
                  {stats?.activeFacilities || 0}
                  <span className="text-xs font-normal text-gray-400 ml-1.5">/ {stats?.totalFacilities || 0}</span>
                </div>
                <div className="text-[11px] text-emerald-700 font-medium mt-1">Village composting plants</div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
                <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
                  <span>Waste Intake</span>
                  <Inbox className="w-4 h-4 text-emerald-600" />
                </div>
                <div className="mt-2 text-2xl font-black text-forest-950">
                  {stats?.totalWasteReceivedKg ? parseFloat(stats.totalWasteReceivedKg).toLocaleString() : '0'}
                  <span className="text-xs font-normal text-gray-400 ml-1">kg</span>
                </div>
                <div className="text-[11px] text-gray-500 mt-1">
                  In batches: {stats?.totalWasteInBatchesKg || '0'} kg
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
                <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
                  <span>Batches In Process</span>
                  <Layers className="w-4 h-4 text-amber-600" />
                </div>
                <div className="mt-2 text-2xl font-black text-forest-950">
                  {stats?.activeBatchesCount || 0}
                  <span className="text-xs font-normal text-gray-400 ml-1.5">active</span>
                </div>
                <div className="text-[11px] text-gray-500 mt-1">
                  Completed: {stats?.completedBatchesCount || 0}
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs">
                <div className="flex items-center justify-between text-gray-500 text-xs font-medium">
                  <span>Available Inventory</span>
                  <Package className="w-4 h-4 text-forest-800" />
                </div>
                <div className="mt-2 text-2xl font-black text-emerald-700">
                  {stats?.availableInventoryKg ? parseFloat(stats.availableInventoryKg).toLocaleString() : '0'}
                  <span className="text-xs font-normal text-gray-400 ml-1">kg</span>
                </div>
                <div className="text-[11px] text-gray-500 mt-1">
                  {stats?.approvedCertificatesCount || 0} Certified Batches
                </div>
              </div>
            </div>

            {/* Composting Stage Pipeline Tracker */}
            <div className="bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-forest-950">Compost Transformation Pipeline</h3>
                  <p className="text-xs text-gray-500">Live distribution of active batches across stages</p>
                </div>
                <span className="text-xs font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
                  Cycle Time: ~45 Days
                </span>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-6 gap-3">
                {BATCH_STAGES.map((st, idx) => {
                  const count = stats?.batchesByStage?.[st.id] || 0;
                  return (
                    <div
                      key={st.id}
                      className="p-3.5 rounded-xl border border-gray-100 bg-[#fbfdfa] flex flex-col justify-between"
                    >
                      <div className="flex items-center justify-between text-[11px] font-bold text-gray-500">
                        <span>STAGE {idx + 1}</span>
                        <span className={`px-2 py-0.5 rounded-full text-xs font-black ${
                          count > 0 ? 'bg-forest-800 text-white' : 'bg-gray-100 text-gray-500'
                        }`}>
                          {count}
                        </span>
                      </div>
                      <div className="mt-2">
                        <div className="text-xs font-bold text-forest-900">{st.label}</div>
                        <div className="text-[10px] text-gray-400 leading-tight mt-0.5">{st.desc}</div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Quick Actions and Recent Batches Row */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Ready for Intake Section */}
              <div className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-forest-950">Pending Waste Intake</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
                      {availableCollections.length} Ready
                    </span>
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Collected village waste awaiting weighment & facility intake</p>

                  <div className="mt-4 space-y-2.5 max-h-64 overflow-y-auto">
                    {availableCollections.length === 0 ? (
                      <div className="text-center py-8 text-xs text-gray-400">
                        No pending collections. All collected waste is intaken.
                      </div>
                    ) : (
                      availableCollections.slice(0, 4).map(col => (
                        <div key={col.id} className="p-3 rounded-xl bg-gray-50/70 border border-gray-100 flex items-center justify-between text-xs">
                          <div>
                            <div className="font-bold text-gray-900">{col.wasteCategoryDisplay || 'Organic Waste'}</div>
                            <div className="text-[11px] text-gray-500">{col.village} • By: {col.collectorName || 'Collector'}</div>
                          </div>
                          <button
                            onClick={() => openIntakeModal(col)}
                            className="px-2.5 py-1.5 bg-forest-800 hover:bg-forest-900 text-white rounded-lg text-[11px] font-semibold cursor-pointer"
                          >
                            Receive ({col.actualQuantity} kg)
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <button
                  onClick={() => setActiveTab('intakes')}
                  className="mt-4 w-full py-2 bg-forest-50 hover:bg-forest-100 text-forest-900 text-xs font-semibold rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  <span>View All Intake Records</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {/* Active Batches List */}
              <div className="lg:col-span-2 bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-forest-950">Recent Compost Batches</h3>
                    <button
                      onClick={() => setActiveTab('batches')}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
                    >
                      View All ({batches.length})
                    </button>
                  </div>
                  <p className="text-xs text-gray-500 mt-0.5">Currently actively fermenting and curing batches</p>

                  <div className="mt-4 space-y-2.5">
                    {batches.length === 0 ? (
                      <div className="text-center py-8 text-xs text-gray-400">
                        No batches created yet. Click "New Compost Batch" to start.
                      </div>
                    ) : (
                      batches.slice(0, 4).map(b => (
                        <div
                          key={b.id}
                          className="p-3.5 rounded-xl border border-gray-100 bg-gray-50/60 hover:bg-white hover:border-gray-200 transition-all flex items-center justify-between cursor-pointer"
                          onClick={() => handleViewBatch(b.id)}
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 rounded-xl bg-forest-100 text-forest-800 flex items-center justify-center font-bold text-xs shrink-0">
                              <Layers className="w-4 h-4" />
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-bold text-xs text-gray-900">{b.batchName}</span>
                                <span className="text-[10px] text-gray-400 font-mono">{b.batchCode}</span>
                              </div>
                              <div className="text-[11px] text-gray-500 mt-0.5">
                                {b.facilityName} • Feedstock: {b.wasteInputQuantityKg} kg • Yield: {b.actualCompostOutputKg || b.estimatedCompostOutputKg} kg
                              </div>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-forest-100 text-forest-800 border border-forest-200">
                              {b.currentStage}
                            </span>
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              b.batchStatus === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                              b.batchStatus === 'ON_HOLD' ? 'bg-amber-100 text-amber-800' :
                              b.batchStatus === 'QUALITY_APPROVED' ? 'bg-blue-100 text-blue-800' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {b.batchStatus}
                            </span>
                            <ChevronRight className="w-4 h-4 text-gray-400" />
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between text-xs text-gray-500">
                  <span>Farm-to-Soil Transparency: 100% Traceable</span>
                  <span className="text-emerald-700 font-semibold">Active Organic Verification</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 2: FACILITIES ================= */}
        {activeTab === 'facilities' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
              <div>
                <h2 className="text-xl font-bold text-forest-950">Composting Facilities & Yards</h2>
                <p className="text-xs text-gray-500 mt-0.5">Manage centralized and cluster-level village compost processing centers</p>
              </div>
              <button
                onClick={() => setShowFacilityModal(true)}
                className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>Add New Facility</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {facilities.map(fac => (
                <div key={fac.id} className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono font-bold text-gray-500 bg-gray-100 px-2 py-0.5 rounded">
                        {fac.facilityCode}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        fac.active ? 'bg-emerald-100 text-emerald-800' : 'bg-red-100 text-red-800'
                      }`}>
                        {fac.active ? 'OPERATIONAL' : 'INACTIVE'}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-forest-950 mt-3">{fac.facilityName}</h3>

                    <div className="mt-3 space-y-1.5 text-xs text-gray-600">
                      <div className="flex items-center gap-2">
                        <MapPin className="w-3.5 h-3.5 text-forest-700" />
                        <span>{fac.village} — {fac.address}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Scale className="w-3.5 h-3.5 text-forest-700" />
                        <span>Capacity: <strong className="text-gray-900">{parseFloat(fac.capacityKg).toLocaleString()} kg</strong></span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[11px] text-gray-400">Created: {new Date(fac.createdAt).toLocaleDateString()}</span>
                    <button
                      onClick={() => handleToggleFacility(fac)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
                        fac.active ? 'bg-red-50 text-red-700 hover:bg-red-100' : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                      }`}
                    >
                      {fac.active ? 'Deactivate' : 'Activate'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 3: WASTE INTAKE ================= */}
        {activeTab === 'intakes' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
              <div>
                <h2 className="text-xl font-bold text-forest-950">Facility Waste Intake Log</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Receive verified waste collected by village collectors and record into facility storage
                </p>
              </div>
              <div className="flex items-center gap-2 text-xs">
                <span className="bg-forest-100 text-forest-800 font-bold px-3 py-1.5 rounded-xl">
                  {availableCollections.length} Collections Ready for Intake
                </span>
              </div>
            </div>

            {/* Available for Intake Table */}
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="p-4 bg-gray-50/80 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Collections Awaiting Facility Intake ({availableCollections.length})
                </h3>
              </div>

              {availableCollections.length === 0 ? (
                <div className="p-8 text-center text-xs text-gray-400">
                  No pending collections awaiting intake.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50/50 text-gray-500 font-semibold border-b border-gray-100">
                      <tr>
                        <th className="p-3.5">Collection ID</th>
                        <th className="p-3.5">Category</th>
                        <th className="p-3.5">Village & Household</th>
                        <th className="p-3.5">Collector</th>
                        <th className="p-3.5">Actual Weight</th>
                        <th className="p-3.5">Collected Date</th>
                        <th className="p-3.5 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {availableCollections.map(col => (
                        <tr key={col.id} className="hover:bg-gray-50/50">
                          <td className="p-3.5 font-mono font-bold text-forest-900">#COL-{col.id}</td>
                          <td className="p-3.5">
                            <span className="px-2 py-0.5 rounded-full font-bold bg-forest-50 text-forest-800 border border-forest-100">
                              {col.wasteCategoryDisplay}
                            </span>
                          </td>
                          <td className="p-3.5">
                            <div className="font-semibold text-gray-900">{col.village}</div>
                            <div className="text-[11px] text-gray-400">{col.householdName}</div>
                          </td>
                          <td className="p-3.5 font-medium text-gray-700">{col.collectorName}</td>
                          <td className="p-3.5 font-black text-gray-900">{col.actualQuantity} kg</td>
                          <td className="p-3.5 text-gray-500">{new Date(col.collectedAt).toLocaleDateString()}</td>
                          <td className="p-3.5 text-right">
                            <button
                              onClick={() => openIntakeModal(col)}
                              className="px-3 py-1.5 bg-forest-800 hover:bg-forest-900 text-white rounded-lg font-bold text-xs cursor-pointer shadow-xs"
                            >
                              Intake Waste
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Intake History */}
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="p-4 bg-gray-50/80 border-b border-gray-100">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Facility Intake History ({intakes.length})
                </h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50/50 text-gray-500 font-semibold border-b border-gray-100">
                    <tr>
                      <th className="p-3.5">Intake ID</th>
                      <th className="p-3.5">Facility</th>
                      <th className="p-3.5">Category & Village</th>
                      <th className="p-3.5">Received Weight</th>
                      <th className="p-3.5">Status</th>
                      <th className="p-3.5">Received By</th>
                      <th className="p-3.5">Received At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {intakes.map(item => (
                      <tr key={item.id} className="hover:bg-gray-50/50">
                        <td className="p-3.5 font-mono font-bold text-forest-900">#INT-{item.id}</td>
                        <td className="p-3.5 font-semibold text-gray-800">{item.facilityName}</td>
                        <td className="p-3.5">
                          <span className="font-semibold text-gray-900">{item.wasteCategory}</span>
                          <span className="text-gray-400 text-[11px] block">{item.householdVillage}</span>
                        </td>
                        <td className="p-3.5 font-bold text-forest-950">{item.receivedQuantityKg} kg</td>
                        <td className="p-3.5">
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            item.consumed ? 'bg-gray-100 text-gray-600' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {item.consumed ? 'CONSUMED IN BATCH' : 'AVAILABLE IN STOCK'}
                          </span>
                        </td>
                        <td className="p-3.5 text-gray-600">{item.receivedByName || 'Supervisor'}</td>
                        <td className="p-3.5 text-gray-500">{new Date(item.receivedAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 4: COMPOST BATCHES ================= */}
        {activeTab === 'batches' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
              <div>
                <h2 className="text-xl font-bold text-forest-950">Compost Batches</h2>
                <p className="text-xs text-gray-500 mt-0.5">Track and control the aerobic decomposition stages of organic batches</p>
              </div>
              <button
                onClick={openCreateBatchModal}
                className="px-4 py-2 bg-forest-800 hover:bg-forest-900 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4 text-emerald-400" />
                <span>Start New Batch</span>
              </button>
            </div>

            {/* Filters Bar */}
            <div className="bg-white p-4 rounded-xl border border-gray-200/80 shadow-xs flex flex-wrap items-center gap-3 text-xs">
              <div className="flex items-center gap-2 text-gray-600 font-semibold">
                <Filter className="w-4 h-4 text-forest-700" />
                <span>Filters:</span>
              </div>

              <select
                value={batchFacilityFilter}
                onChange={e => setBatchFacilityFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-800 font-medium"
              >
                <option value="">All Facilities</option>
                {facilities.map(f => (
                  <option key={f.id} value={f.id}>{f.facilityName}</option>
                ))}
              </select>

              <select
                value={batchStageFilter}
                onChange={e => setBatchStageFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-800 font-medium"
              >
                <option value="">All Stages</option>
                {BATCH_STAGES.map(s => (
                  <option key={s.id} value={s.id}>{s.label}</option>
                ))}
              </select>

              <select
                value={batchStatusFilter}
                onChange={e => setBatchStatusFilter(e.target.value)}
                className="px-3 py-1.5 rounded-lg border border-gray-200 bg-gray-50 text-gray-800 font-medium"
              >
                <option value="">All Statuses</option>
                <option value="ACTIVE">ACTIVE</option>
                <option value="ON_HOLD">ON_HOLD</option>
                <option value="QUALITY_APPROVED">QUALITY_APPROVED</option>
                <option value="COMPLETED">COMPLETED</option>
              </select>

              {(batchFacilityFilter || batchStageFilter || batchStatusFilter) && (
                <button
                  onClick={() => { setBatchFacilityFilter(''); setBatchStageFilter(''); setBatchStatusFilter(''); }}
                  className="text-xs text-red-600 hover:text-red-800 font-semibold ml-auto cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>

            {/* Batches Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {filteredBatches.map(b => (
                <div
                  key={b.id}
                  className="bg-white p-5 rounded-2xl border border-gray-200/80 shadow-xs flex flex-col justify-between hover:border-forest-200 transition-all"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-forest-800 bg-forest-50 px-2.5 py-1 rounded-lg border border-forest-100">
                        {b.batchCode}
                      </span>
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        b.batchStatus === 'COMPLETED' ? 'bg-emerald-100 text-emerald-800' :
                        b.batchStatus === 'ON_HOLD' ? 'bg-amber-100 text-amber-800' :
                        b.batchStatus === 'QUALITY_APPROVED' ? 'bg-blue-100 text-blue-800' :
                        'bg-forest-100 text-forest-800'
                      }`}>
                        {b.batchStatus}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-forest-950 mt-3">{b.batchName}</h3>
                    <div className="text-xs text-gray-500 mt-0.5">{b.facilityName}</div>

                    {/* Stage Badge & Progress */}
                    <div className="mt-4 p-3 bg-gray-50/80 rounded-xl border border-gray-100 space-y-2">
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-gray-500">Current Stage:</span>
                        <span className="text-forest-900 font-black">{b.currentStage}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-emerald-600 h-1.5 rounded-full"
                          style={{
                            width: `${
                              b.currentStage === 'WASTE_RECEIVED' ? 16 :
                              b.currentStage === 'MIXING' ? 33 :
                              b.currentStage === 'DECOMPOSITION' ? 50 :
                              b.currentStage === 'MATURATION' ? 66 :
                              b.currentStage === 'QUALITY_CHECK' ? 83 : 100
                            }%`
                          }}
                        ></div>
                      </div>
                    </div>

                    {/* Metrics Grid */}
                    <div className="grid grid-cols-2 gap-3 mt-4 text-xs">
                      <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                        <span className="text-gray-400 text-[10px] block">Raw Input</span>
                        <strong className="text-gray-900 text-sm font-black">{b.wasteInputQuantityKg} kg</strong>
                      </div>
                      <div className="p-2.5 rounded-lg bg-gray-50 border border-gray-100">
                        <span className="text-gray-400 text-[10px] block">Finished Output</span>
                        <strong className="text-emerald-700 text-sm font-black">
                          {b.actualCompostOutputKg ? `${b.actualCompostOutputKg} kg` : `~${b.estimatedCompostOutputKg} kg (Est)`}
                        </strong>
                      </div>
                    </div>

                    {/* Quality Certificate badge if certified */}
                    {b.certificateCode && (
                      <div className="mt-3 p-2 bg-emerald-50 rounded-lg border border-emerald-200 flex items-center justify-between text-xs text-emerald-900">
                        <span className="flex items-center gap-1.5 font-bold">
                          <ShieldCheck className="w-4 h-4 text-emerald-700" />
                          <span>Cert: {b.certificateCode}</span>
                        </span>
                        <span className="font-black bg-white px-2 py-0.5 rounded text-[11px] border border-emerald-300">
                          Score: {b.qualityScore}/100
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-5 pt-4 border-t border-gray-100 flex flex-wrap items-center justify-between gap-2">
                    <button
                      onClick={() => handleViewBatch(b.id)}
                      className="px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Traceability & Details</span>
                    </button>

                    <div className="flex items-center gap-2">
                      {b.batchStatus !== 'COMPLETED' && (
                        <button
                          onClick={() => openMonitoringModal(b)}
                          className="px-2.5 py-1.5 bg-forest-50 hover:bg-forest-100 text-forest-800 border border-forest-200 rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                        >
                          <Thermometer className="w-3.5 h-3.5" />
                          <span>Monitor</span>
                        </button>
                      )}

                      {/* Stage Advancement dropdown or quick actions */}
                      {b.currentStage === 'WASTE_RECEIVED' && (
                        <button
                          onClick={() => handleAdvanceStage(b.id, 'MIXING')}
                          className="px-2.5 py-1.5 bg-forest-800 text-white rounded-lg text-xs font-bold cursor-pointer"
                        >
                          To Mixing →
                        </button>
                      )}
                      {b.currentStage === 'MIXING' && (
                        <button
                          onClick={() => handleAdvanceStage(b.id, 'DECOMPOSITION')}
                          className="px-2.5 py-1.5 bg-forest-800 text-white rounded-lg text-xs font-bold cursor-pointer"
                        >
                          To Decomposition →
                        </button>
                      )}
                      {b.currentStage === 'DECOMPOSITION' && (
                        <button
                          onClick={() => handleAdvanceStage(b.id, 'MATURATION')}
                          className="px-2.5 py-1.5 bg-forest-800 text-white rounded-lg text-xs font-bold cursor-pointer"
                        >
                          To Maturation →
                        </button>
                      )}
                      {b.currentStage === 'MATURATION' && !b.certificateCode && (
                        <button
                          onClick={() => openInspectionModal(b)}
                          className="px-2.5 py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-lg text-xs font-bold cursor-pointer"
                        >
                          Inspect Quality
                        </button>
                      )}
                      {(b.currentStage === 'MATURATION' || b.currentStage === 'QUALITY_CHECK') && b.certificateCode && b.batchStatus !== 'COMPLETED' && (
                        <button
                          onClick={() => openCompleteModal(b)}
                          className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-black cursor-pointer shadow-xs"
                        >
                          Complete & Stock
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 5: MONITORING ================= */}
        {activeTab === 'monitoring' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
              <div>
                <h2 className="text-xl font-bold text-forest-950">Decomposition Monitoring Logs</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Record thermophilic temperature spikes, moisture levels and aeration cycles for active batches
                </p>
              </div>
            </div>

            {/* Batches Table with Monitoring Quick-Log */}
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="p-4 bg-gray-50/80 border-b border-gray-100">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Active Batches Monitored ({batches.filter(b => b.batchStatus === 'ACTIVE').length})
                </h3>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-gray-50/50 text-gray-500 font-semibold border-b border-gray-100">
                    <tr>
                      <th className="p-3.5">Batch Code</th>
                      <th className="p-3.5">Facility</th>
                      <th className="p-3.5">Stage</th>
                      <th className="p-3.5">Start Date</th>
                      <th className="p-3.5">Expected Ready</th>
                      <th className="p-3.5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {batches.map(b => (
                      <tr key={b.id} className="hover:bg-gray-50/50">
                        <td className="p-3.5 font-mono font-bold text-forest-900">{b.batchCode}</td>
                        <td className="p-3.5 font-semibold text-gray-800">{b.facilityName}</td>
                        <td className="p-3.5">
                          <span className="px-2 py-0.5 rounded-full font-bold bg-forest-100 text-forest-800">
                            {b.currentStage}
                          </span>
                        </td>
                        <td className="p-3.5 text-gray-600">{b.startDate}</td>
                        <td className="p-3.5 text-gray-600">{b.expectedCompletionDate}</td>
                        <td className="p-3.5 text-right space-x-2">
                          <button
                            onClick={() => handleViewBatch(b.id)}
                            className="px-2.5 py-1 bg-gray-100 hover:bg-gray-200 text-gray-800 rounded-lg text-xs font-semibold cursor-pointer"
                          >
                            View Logs
                          </button>
                          {b.batchStatus !== 'COMPLETED' && (
                            <button
                              onClick={() => openMonitoringModal(b)}
                              className="px-3 py-1 bg-forest-800 hover:bg-forest-900 text-white rounded-lg text-xs font-bold cursor-pointer"
                            >
                              + Log Reading
                            </button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= TAB 6: QUALITY & CERTIFICATES ================= */}
        {activeTab === 'quality' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
              <div>
                <h2 className="text-xl font-bold text-forest-950">Quality Inspection & Organic Certification</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Verify maturity, odor, crumbly texture, and issue official village quality seals
                </p>
              </div>
              <span className="bg-emerald-100 text-emerald-800 px-3 py-1.5 rounded-xl font-bold text-xs flex items-center gap-1.5 border border-emerald-200">
                <Award className="w-4 h-4 text-emerald-700" />
                <span>{certificates.length} Quality Certificates Issued</span>
              </span>
            </div>

            {/* Certificates Gallery */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {certificates.map(cert => (
                <div
                  key={cert.id}
                  className="bg-white p-5 rounded-2xl border-2 border-emerald-100 hover:border-emerald-300 shadow-xs transition-all flex flex-col justify-between"
                >
                  <div>
                    {/* Header */}
                    <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                      <div className="flex items-center gap-1.5">
                        <Award className="w-5 h-5 text-emerald-600" />
                        <span className="font-black text-xs text-forest-950">CERTIFIED ORGANIC</span>
                      </div>
                      <span className="px-2 py-0.5 rounded text-[11px] font-mono font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {cert.certificateCode}
                      </span>
                    </div>

                    <div className="mt-4">
                      <div className="text-xs text-gray-500">Batch Code:</div>
                      <div className="font-mono font-bold text-sm text-forest-900">{cert.batchCode}</div>
                      <div className="text-xs text-gray-600 mt-0.5">{cert.facilityName}</div>
                    </div>

                    {/* Parameters Grid */}
                    <div className="grid grid-cols-2 gap-2 mt-4 text-[11px]">
                      <div className="p-2 bg-gray-50 rounded-lg">
                        <span className="text-gray-400 block">Quality Score</span>
                        <strong className="text-emerald-700 text-sm font-black">{cert.qualityScore} / 100</strong>
                      </div>
                      <div className="p-2 bg-gray-50 rounded-lg">
                        <span className="text-gray-400 block">Moisture</span>
                        <strong className="text-gray-800 font-bold">{cert.moisturePercentage}%</strong>
                      </div>
                      <div className="p-2 bg-gray-50 rounded-lg">
                        <span className="text-gray-400 block">Temperature</span>
                        <strong className="text-gray-800 font-bold">{cert.temperatureCelsius}°C</strong>
                      </div>
                      <div className="p-2 bg-gray-50 rounded-lg">
                        <span className="text-gray-400 block">Result</span>
                        <strong className="text-emerald-700 font-black">{cert.inspectionResult}</strong>
                      </div>
                    </div>

                    <div className="mt-3 text-[11px] text-gray-600 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100/50 italic">
                      "{cert.remarks || 'Standard certified quality'}"
                    </div>
                  </div>

                  <div className="mt-5 pt-3 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-[10px] text-gray-400">Inspected by {cert.inspectedByName || 'Supervisor'}</span>
                    <button
                      onClick={() => handleViewCertificate(cert.certificateCode)}
                      className="px-3 py-1.5 bg-forest-800 hover:bg-forest-900 text-white rounded-lg text-xs font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>View Seal</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ================= TAB 7: INVENTORY ================= */}
        {activeTab === 'inventory' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-gray-200/80 shadow-xs">
              <div>
                <h2 className="text-xl font-bold text-forest-950">Finished Compost Stock & Inventory</h2>
                <p className="text-xs text-gray-500 mt-0.5">
                  Available certified organic compost ready for farmer allocation and soil distribution
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs text-gray-500 block">Total Available Stock</span>
                <span className="text-2xl font-black text-emerald-700">
                  {stats?.availableInventoryKg ? parseFloat(stats.availableInventoryKg).toLocaleString() : '0'} kg
                </span>
              </div>
            </div>

            {/* Inventory Table */}
            <div className="bg-white rounded-2xl border border-gray-200/80 shadow-xs overflow-hidden">
              <div className="p-4 bg-gray-50/80 border-b border-gray-100 flex items-center justify-between">
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">
                  Stock Breakdown by Batch ({inventory.length})
                </h3>
              </div>

              {inventory.length === 0 ? (
                <div className="p-10 text-center text-xs text-gray-400">
                  No completed compost inventory yet. Batches must finish curing and pass quality inspection to enter inventory.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-gray-50/50 text-gray-500 font-semibold border-b border-gray-100">
                      <tr>
                        <th className="p-3.5">Batch Code</th>
                        <th className="p-3.5">Facility</th>
                        <th className="p-3.5">Certificate</th>
                        <th className="p-3.5">Quality Score</th>
                        <th className="p-3.5">Total Produced</th>
                        <th className="p-3.5">Available Stock</th>
                        <th className="p-3.5">Reserved / Distributed</th>
                        <th className="p-3.5">Last Updated</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {inventory.map(inv => (
                        <tr key={inv.id} className="hover:bg-gray-50/50">
                          <td className="p-3.5 font-mono font-bold text-forest-900">{inv.batchCode}</td>
                          <td className="p-3.5 font-semibold text-gray-800">{inv.facilityName}</td>
                          <td className="p-3.5">
                            {inv.certificateCode ? (
                              <button
                                onClick={() => handleViewCertificate(inv.certificateCode)}
                                className="font-mono text-xs font-bold text-emerald-700 underline cursor-pointer"
                              >
                                {inv.certificateCode}
                              </button>
                            ) : (
                              <span className="text-gray-400">-</span>
                            )}
                          </td>
                          <td className="p-3.5">
                            <span className="px-2 py-0.5 rounded font-black bg-emerald-100 text-emerald-800">
                              {inv.qualityScore ? `${inv.qualityScore} / 100` : 'N/A'}
                            </span>
                          </td>
                          <td className="p-3.5 font-bold text-gray-800">{inv.totalProducedKg} kg</td>
                          <td className="p-3.5 font-black text-emerald-700 text-sm">{inv.availableQuantityKg} kg</td>
                          <td className="p-3.5 text-gray-500">
                            {inv.reservedQuantityKg} kg res / {inv.distributedQuantityKg} kg dist
                          </td>
                          <td className="p-3.5 text-gray-400">{new Date(inv.lastUpdatedAt || inv.createdAt).toLocaleDateString()}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ================= TAB: PHASE 4 ALLOCATION & DEMAND ================= */}
        {['farmer-requests', 'allocation-engine', 'distributions', 'village-distances', 'demand-analytics'].includes(activeTab) && (
          <AdminAllocationModule
            subTab={activeTab}
            showToast={showToast}
            refreshTrigger={refreshing}
          />
        )}

        {/* ================= TAB: PHASE 5 REWARDS & PANCHAYAT GOVERNANCE ================= */}
        {activeTab === 'rewards-panchayat' && (
          <AdminRewardsAndPanchayatModule showToast={showToast} />
        )}

      </div>

      {/* ================= MODAL: CREATE FACILITY ================= */}
      {showFacilityModal && (
        <Modal
          isOpen={showFacilityModal}
          onClose={() => setShowFacilityModal(false)}
          title="Create New Compost Facility"
        >
          <form onSubmit={handleCreateFacility} className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-700 font-semibold mb-1">Facility Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Rampur Village Composting Unit"
                value={facilityFormData.facilityName}
                onChange={e => setFacilityFormData({ ...facilityFormData, facilityName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Facility Code (Unique) *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. RAMPUR-CU1"
                  value={facilityFormData.facilityCode}
                  onChange={e => setFacilityFormData({ ...facilityFormData, facilityCode: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600 font-mono"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Village Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Rampur"
                  value={facilityFormData.village}
                  onChange={e => setFacilityFormData({ ...facilityFormData, village: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Address / Survey Number *</label>
              <input
                type="text"
                required
                placeholder="e.g. Survey No. 84, East Panchayat Land"
                value={facilityFormData.address}
                onChange={e => setFacilityFormData({ ...facilityFormData, address: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Total Processing Capacity (kg) *</label>
              <input
                type="number"
                step="0.01"
                min="10"
                required
                placeholder="e.g. 15000"
                value={facilityFormData.capacityKg}
                onChange={e => setFacilityFormData({ ...facilityFormData, capacityKg: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowFacilityModal(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl font-bold cursor-pointer shadow-sm"
              >
                Create Facility
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================= MODAL: INTAKE WASTE ================= */}
      {showIntakeModal && selectedCollection && (
        <Modal
          isOpen={showIntakeModal}
          onClose={() => { setShowIntakeModal(false); setSelectedCollection(null); }}
          title={`Waste Intake: Collection #COL-${selectedCollection.id}`}
        >
          <form onSubmit={handleRecordIntake} className="space-y-4 text-xs">
            <div className="p-3 bg-gray-50 rounded-xl border border-gray-100 space-y-1">
              <div className="flex justify-between">
                <span className="text-gray-500">Source Waste:</span>
                <strong className="text-gray-900">{selectedCollection.wasteCategoryDisplay}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Village:</span>
                <strong className="text-gray-900">{selectedCollection.village}</strong>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Collected Weight:</span>
                <strong className="text-emerald-700">{selectedCollection.actualQuantity} kg</strong>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Destination Facility *</label>
              <select
                required
                value={intakeFormData.facilityId}
                onChange={e => setIntakeFormData({ ...intakeFormData, facilityId: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              >
                <option value="">Select an active facility...</option>
                {facilities.filter(f => f.active).map(f => (
                  <option key={f.id} value={f.id}>{f.facilityName} ({f.village})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Received Weight (kg) *</label>
              <input
                type="number"
                step="0.01"
                min="0.1"
                required
                value={intakeFormData.receivedQuantityKg}
                onChange={e => setIntakeFormData({ ...intakeFormData, receivedQuantityKg: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600 font-black text-sm"
              />
              <span className="text-[11px] text-gray-400 mt-0.5 block">Confirm weight upon digital bridge scale check.</span>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Intake Remarks / Feedstock Quality</label>
              <textarea
                rows={2}
                placeholder="e.g. Good moisture content, minimal non-biodegradable debris"
                value={intakeFormData.remarks}
                onChange={e => setIntakeFormData({ ...intakeFormData, remarks: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setShowIntakeModal(false); setSelectedCollection(null); }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl font-bold cursor-pointer shadow-sm"
              >
                Record Intake
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================= MODAL: CREATE BATCH ================= */}
      {showBatchModal && (
        <Modal
          isOpen={showBatchModal}
          onClose={() => setShowBatchModal(false)}
          title="Create New Compost Batch"
        >
          <form onSubmit={handleCreateBatch} className="space-y-4 text-xs">
            <div>
              <label className="block text-gray-700 font-semibold mb-1">Compost Facility *</label>
              <select
                required
                value={batchFormData.facilityId}
                onChange={e => handleFacilityChangeInBatch(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              >
                <option value="">Select Facility...</option>
                {facilities.filter(f => f.active).map(f => (
                  <option key={f.id} value={f.id}>{f.facilityName} ({f.village})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Batch Name / Reference *</label>
              <input
                type="text"
                required
                placeholder="e.g. Batch Summer Green-01"
                value={batchFormData.batchName}
                onChange={e => setBatchFormData({ ...batchFormData, batchName: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Start Date *</label>
                <input
                  type="date"
                  required
                  value={batchFormData.startDate}
                  onChange={e => setBatchFormData({ ...batchFormData, startDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Expected Completion</label>
                <input
                  type="date"
                  value={batchFormData.expectedCompletionDate}
                  onChange={e => setBatchFormData({ ...batchFormData, expectedCompletionDate: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
                />
              </div>
            </div>

            {/* Select Available Intakes */}
            <div>
              <label className="block text-gray-700 font-semibold mb-1">
                Select Available Waste Intakes to Combine ({unconsumedIntakes.length} in stock)
              </label>
              {unconsumedIntakes.length === 0 ? (
                <div className="p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-400 text-center">
                  No unconsumed intakes at this facility. You can still create an empty batch and add inputs later.
                </div>
              ) : (
                <div className="max-h-40 overflow-y-auto space-y-1.5 border border-gray-200 rounded-xl p-2 bg-gray-50">
                  {unconsumedIntakes.map(item => {
                    const isChecked = batchFormData.wasteIntakeIds.includes(item.id);
                    return (
                      <div
                        key={item.id}
                        onClick={() => toggleIntakeSelection(item.id)}
                        className={`p-2 rounded-lg border flex items-center justify-between cursor-pointer transition-all ${
                          isChecked ? 'bg-forest-800 text-white border-forest-900' : 'bg-white text-gray-700 border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => {}}
                            className="rounded"
                          />
                          <span className="font-semibold">#INT-{item.id} ({item.wasteCategory})</span>
                        </div>
                        <span className="font-bold">{item.receivedQuantityKg} kg</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Notes / Microbial Additives</label>
              <textarea
                rows={2}
                placeholder="e.g. Added EM liquid inoculant and wood chips for carbon ratio"
                value={batchFormData.notes}
                onChange={e => setBatchFormData({ ...batchFormData, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setShowBatchModal(false)}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl font-bold cursor-pointer shadow-sm"
              >
                Start Batch
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================= MODAL: BATCH DETAIL & TRACEABILITY ================= */}
      {showDetailModal && selectedBatchDetail && (
        <Modal
          isOpen={showDetailModal}
          onClose={() => { setShowDetailModal(false); setSelectedBatchDetail(null); }}
          title={`Batch Traceability & Control: ${selectedBatchDetail.batchName}`}
        >
          <div className="space-y-5 text-xs max-h-[75vh] overflow-y-auto pr-1">
            {/* Header summary */}
            <div className="p-4 bg-gray-50 rounded-2xl border border-gray-200/80 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-mono text-xs font-bold text-forest-900">{selectedBatchDetail.batchCode}</span>
                <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-forest-100 text-forest-800 border border-forest-200">
                  {selectedBatchDetail.currentStage}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-gray-200/60">
                <div>
                  <span className="text-[10px] text-gray-400 block">Facility</span>
                  <span className="font-bold text-gray-800">{selectedBatchDetail.facilityName}</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block">Total Waste Input</span>
                  <span className="font-black text-gray-900">{selectedBatchDetail.wasteInputQuantityKg} kg</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block">Est. Finished Compost</span>
                  <span className="font-bold text-emerald-700">~{selectedBatchDetail.estimatedCompostOutputKg} kg</span>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 block">Actual Stock</span>
                  <span className="font-black text-emerald-800">{selectedBatchDetail.actualCompostOutputKg ? `${selectedBatchDetail.actualCompostOutputKg} kg` : 'Pending'}</span>
                </div>
              </div>
            </div>

            {/* Traceability: Feedstock Sources */}
            <div>
              <h4 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                <Inbox className="w-3.5 h-3.5 text-forest-700" />
                <span>Feedstock Traceability & Waste Intakes ({selectedBatchDetail.inputs?.length || 0})</span>
              </h4>
              {(!selectedBatchDetail.inputs || selectedBatchDetail.inputs.length === 0) ? (
                <div className="p-3 bg-gray-50 rounded-xl text-gray-400 text-center">No waste inputs linked to this batch yet.</div>
              ) : (
                <div className="space-y-1.5">
                  {selectedBatchDetail.inputs.map(inp => (
                    <div key={inp.id} className="p-2.5 rounded-xl border border-gray-100 bg-white flex items-center justify-between">
                      <div>
                        <span className="font-bold text-gray-900">{inp.wasteCategory}</span>
                        <span className="text-gray-400 ml-2">from {inp.householdVillage}</span>
                      </div>
                      <div className="font-bold text-forest-900">{inp.quantityKg} kg</div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Monitoring Readings */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h4 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-forest-700" />
                  <span>Temperature & Moisture Log ({selectedBatchDetail.monitoringRecords?.length || 0})</span>
                </h4>
                {selectedBatchDetail.batchStatus !== 'COMPLETED' && (
                  <button
                    onClick={() => openMonitoringModal(selectedBatchDetail)}
                    className="text-xs text-forest-800 font-bold hover:underline cursor-pointer"
                  >
                    + Record Probe
                  </button>
                )}
              </div>
              {(!selectedBatchDetail.monitoringRecords || selectedBatchDetail.monitoringRecords.length === 0) ? (
                <div className="p-3 bg-gray-50 rounded-xl text-gray-400 text-center">No monitoring logs recorded yet.</div>
              ) : (
                <div className="space-y-1.5 max-h-36 overflow-y-auto">
                  {selectedBatchDetail.monitoringRecords.map(m => (
                    <div key={m.id} className="p-2.5 rounded-xl border border-gray-100 bg-white flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <span className="font-bold text-amber-700 flex items-center gap-1">
                          <Thermometer className="w-3.5 h-3.5" />
                          <span>{m.temperatureCelsius}°C</span>
                        </span>
                        <span className="font-bold text-blue-700 flex items-center gap-1">
                          <Droplets className="w-3.5 h-3.5" />
                          <span>{m.moisturePercentage}%</span>
                        </span>
                        <span className="text-[10px] text-gray-400 italic">"{m.remarks || m.monitoringMethod}"</span>
                      </div>
                      <span className="text-[10px] text-gray-400">{new Date(m.recordedAt).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Quality Certificate if present */}
            {selectedBatchDetail.inspections && selectedBatchDetail.inspections.length > 0 && (
              <div>
                <h4 className="font-bold text-gray-900 uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-emerald-600" />
                  <span>Quality Inspections ({selectedBatchDetail.inspections.length})</span>
                </h4>
                <div className="space-y-2">
                  {selectedBatchDetail.inspections.map(insp => (
                    <div key={insp.id} className="p-3 rounded-xl border border-emerald-200 bg-emerald-50/40 flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-2">
                          <strong className="text-forest-950 font-bold">{insp.inspectionResult}</strong>
                          {insp.certificateCode && (
                            <span className="font-mono font-bold text-emerald-800 text-[11px]">
                              Cert: {insp.certificateCode}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] text-gray-600 mt-0.5">
                          Score: {insp.qualityScore}/100 • Moisture: {insp.moisturePercentage}% • Temp: {insp.temperatureCelsius}°C
                        </div>
                      </div>
                      {insp.certificateCode && (
                        <button
                          onClick={() => handleViewCertificate(insp.certificateCode)}
                          className="px-2.5 py-1 bg-forest-800 text-white rounded text-[11px] font-bold cursor-pointer"
                        >
                          View Certificate
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Stage control and lifecycle actions */}
            <div className="pt-3 border-t border-gray-200 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {selectedBatchDetail.batchStatus === 'ON_HOLD' ? (
                  <button
                    onClick={() => handleResumeBatch(selectedBatchDetail.id)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold cursor-pointer"
                  >
                    Resume Batch
                  </button>
                ) : selectedBatchDetail.batchStatus !== 'COMPLETED' ? (
                  <button
                    onClick={() => handleHoldBatch(selectedBatchDetail.id)}
                    className="px-3 py-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 rounded-lg font-semibold cursor-pointer"
                  >
                    Put ON HOLD
                  </button>
                ) : null}
              </div>

              <button
                type="button"
                onClick={() => { setShowDetailModal(false); setSelectedBatchDetail(null); }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </Modal>
      )}

      {/* ================= MODAL: RECORD MONITORING ================= */}
      {showMonitoringModal && targetBatchForMon && (
        <Modal
          isOpen={showMonitoringModal}
          onClose={() => { setShowMonitoringModal(false); setTargetBatchForMon(null); }}
          title={`Log Monitoring: ${targetBatchForMon.batchCode}`}
        >
          <form onSubmit={handleRecordMonitoring} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Temperature (°C) *</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={monFormData.temperatureCelsius}
                  onChange={e => setMonFormData({ ...monFormData, temperatureCelsius: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600 font-black text-sm"
                />
                <span className="text-[10px] text-gray-400 mt-0.5 block">Ideal thermophilic: 55°C - 65°C</span>
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Moisture Percentage (%) *</label>
                <input
                  type="number"
                  step="0.1"
                  min="0"
                  max="100"
                  required
                  value={monFormData.moisturePercentage}
                  onChange={e => setMonFormData({ ...monFormData, moisturePercentage: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600 font-black text-sm"
                />
                <span className="text-[10px] text-gray-400 mt-0.5 block">Optimal range: 45% - 60%</span>
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Measurement Instrument / Method</label>
              <select
                value={monFormData.monitoringMethod}
                onChange={e => setMonFormData({ ...monFormData, monitoringMethod: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              >
                <option value="Digital Core Probe">Digital Core Thermocouple Probe</option>
                <option value="T-Bar Analog Dial Probe">T-Bar Analog Dial Probe</option>
                <option value="Hand Squeeze Moisture Test">Hand Squeeze Moisture Test</option>
                <option value="Continuous Sensor Telemetry">Continuous Sensor Telemetry</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Aeration / Moisture Remarks</label>
              <textarea
                rows={2}
                placeholder="e.g. Pile turned with tractor loader; moisture adjusted with recycled leachate"
                value={monFormData.remarks}
                onChange={e => setMonFormData({ ...monFormData, remarks: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setShowMonitoringModal(false); setTargetBatchForMon(null); }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-forest-800 hover:bg-forest-900 text-white rounded-xl font-bold cursor-pointer shadow-sm"
              >
                Save Reading
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================= MODAL: QUALITY INSPECTION ================= */}
      {showInspectionModal && targetBatchForInsp && (
        <Modal
          isOpen={showInspectionModal}
          onClose={() => { setShowInspectionModal(false); setTargetBatchForInsp(null); }}
          title={`Quality Inspection: ${targetBatchForInsp.batchCode}`}
        >
          <form onSubmit={handleRecordInspection} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Appearance Description *</label>
                <input
                  type="text"
                  required
                  value={inspFormData.appearance}
                  onChange={e => setInspFormData({ ...inspFormData, appearance: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Smell / Odor Evaluation *</label>
                <input
                  type="text"
                  required
                  value={inspFormData.smell}
                  onChange={e => setInspFormData({ ...inspFormData, smell: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Texture / Granulometry *</label>
              <input
                type="text"
                required
                value={inspFormData.texture}
                onChange={e => setInspFormData({ ...inspFormData, texture: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Moisture (%) *</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={inspFormData.moisturePercentage}
                  onChange={e => setInspFormData({ ...inspFormData, moisturePercentage: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600 font-bold"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Cooled Temp (°C) *</label>
                <input
                  type="number"
                  step="0.1"
                  required
                  value={inspFormData.temperatureCelsius}
                  onChange={e => setInspFormData({ ...inspFormData, temperatureCelsius: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600 font-bold"
                />
              </div>
              <div>
                <label className="block text-gray-700 font-semibold mb-1">Quality Score (0-100) *</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  required
                  value={inspFormData.qualityScore}
                  onChange={e => setInspFormData({ ...inspFormData, qualityScore: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600 font-black text-emerald-700"
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Inspection Decision *</label>
              <select
                value={inspFormData.inspectionResult}
                onChange={e => setInspFormData({ ...inspFormData, inspectionResult: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600 font-bold text-gray-800"
              >
                <option value="APPROVED">APPROVED (Issue Quality Certificate)</option>
                <option value="REJECTED">REJECTED (Requires further maturation)</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Certification Remarks</label>
              <textarea
                rows={2}
                value={inspFormData.remarks}
                onChange={e => setInspFormData({ ...inspFormData, remarks: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setShowInspectionModal(false); setTargetBatchForInsp(null); }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-bold cursor-pointer shadow-sm"
              >
                Submit & Certify
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================= MODAL: COMPLETE BATCH & STOCK INVENTORY ================= */}
      {showCompleteModal && targetBatchForComplete && (
        <Modal
          isOpen={showCompleteModal}
          onClose={() => { setShowCompleteModal(false); setTargetBatchForComplete(null); }}
          title={`Complete Batch: ${targetBatchForComplete.batchCode}`}
        >
          <form onSubmit={handleCompleteBatch} className="space-y-4 text-xs">
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-900 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                <span>Quality Inspection Approved & Certified</span>
              </div>
              <p className="text-[11px] text-emerald-800">
                Completing this batch will transition it to COMPLETED status and register the weighed finished compost into Available Inventory.
              </p>
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Actual Finished Compost Output (kg) *</label>
              <input
                type="number"
                step="0.01"
                min="0.1"
                required
                placeholder="Weighed output in kg"
                value={completeFormData.actualCompostOutputKg}
                onChange={e => setCompleteFormData({ ...completeFormData, actualCompostOutputKg: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600 font-black text-sm text-emerald-800"
              />
            </div>

            <div>
              <label className="block text-gray-700 font-semibold mb-1">Warehousing / Bagging Remarks</label>
              <textarea
                rows={2}
                value={completeFormData.notes}
                onChange={e => setCompleteFormData({ ...completeFormData, notes: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-300 focus:outline-emerald-600"
              />
            </div>

            <div className="pt-3 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => { setShowCompleteModal(false); setTargetBatchForComplete(null); }}
                className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl font-black cursor-pointer shadow-sm"
              >
                Complete & Register in Inventory
              </button>
            </div>
          </form>
        </Modal>
      )}

      {/* ================= MODAL: CERTIFICATE VIEWER / SEAL ================= */}
      {showCertModal && selectedCertificate && (
        <Modal
          isOpen={showCertModal}
          onClose={() => { setShowCertModal(false); setSelectedCertificate(null); }}
          title="Official Village Organic Compost Certificate"
        >
          <div className="p-6 bg-linear-to-b from-white to-[#f4f8f3] rounded-2xl border-4 border-double border-emerald-600 text-center space-y-4 shadow-sm">
            {/* Top Seal Header */}
            <div className="flex justify-center">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-800 border-2 border-emerald-500 flex items-center justify-center">
                <Award className="w-8 h-8 text-emerald-700" />
              </div>
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-widest text-emerald-800 block">
                INTELLIGENT VILLAGE COMPOST EXCHANGE SYSTEM
              </span>
              <h3 className="text-xl font-black text-forest-950 mt-1">CERTIFICATE OF QUALITY & PURITY</h3>
              <div className="text-xs text-gray-500">Government Panchayat Soil Enrichment Standards</div>
            </div>

            {/* Certificate Code Pill */}
            <div className="inline-block bg-white px-4 py-1.5 rounded-full border border-emerald-400 font-mono font-bold text-xs text-forest-900 shadow-xs">
              CERTIFICATE #{selectedCertificate.certificateCode}
            </div>

            {/* Certification Details */}
            <div className="bg-white p-4 rounded-xl border border-gray-200 text-left text-xs space-y-2">
              <div className="flex justify-between border-b pb-1.5">
                <span className="text-gray-500">Compost Batch:</span>
                <span className="font-mono font-bold text-gray-900">{selectedCertificate.batchCode}</span>
              </div>
              <div className="flex justify-between border-b pb-1.5">
                <span className="text-gray-500">Processing Facility:</span>
                <span className="font-semibold text-gray-900">{selectedCertificate.facilityName}</span>
              </div>
              <div className="flex justify-between border-b pb-1.5">
                <span className="text-gray-500">Quality Score:</span>
                <span className="font-black text-emerald-700">{selectedCertificate.qualityScore} / 100 (GRADE-A)</span>
              </div>
              <div className="flex justify-between border-b pb-1.5">
                <span className="text-gray-500">Moisture Content:</span>
                <span className="font-bold text-gray-900">{selectedCertificate.moisturePercentage}%</span>
              </div>
              <div className="flex justify-between border-b pb-1.5">
                <span className="text-gray-500">Stabilized Core Temp:</span>
                <span className="font-bold text-gray-900">{selectedCertificate.temperatureCelsius}°C</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Appearance & Smell:</span>
                <span className="text-gray-800 text-right">{selectedCertificate.appearance} • {selectedCertificate.smell}</span>
              </div>
            </div>

            <div className="text-[11px] text-gray-500 italic">
              Certified compliant with agricultural organic farming norms. Tested for complete pathogen elimination and thermophilic maturity.
            </div>

            <div className="pt-2 flex justify-between items-center text-[10px] text-gray-400 border-t border-gray-200">
              <span>Date: {new Date(selectedCertificate.inspectionDate || selectedCertificate.createdAt).toLocaleDateString()}</span>
              <span>Supervisor: {selectedCertificate.inspectedByName || 'Certified Agronomist'}</span>
            </div>
          </div>
        </Modal>
      )}

    </DashboardLayout>
  );
}
