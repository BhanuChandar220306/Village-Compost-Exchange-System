import React, { useState, useEffect } from 'react';
import { rewardApi } from '../../api/reward';
import { panchayatApi } from '../../api/panchayat';
import Modal from '../Modal';
import {
  Trophy,
  Gift,
  Coins,
  Landmark,
  Plus,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle,
  Edit2,
  Trash2,
  Filter,
  Users,
  Check,
  Send,
  Sparkles
} from 'lucide-react';

export default function AdminRewardsAndPanchayatModule({ showToast }) {
  const [activeSection, setActiveSection] = useState('rules');
  const [loading, setLoading] = useState(false);

  // 1. Rules State
  const [rules, setRules] = useState([]);
  const [showRuleModal, setShowRuleModal] = useState(false);
  const [editingRule, setEditingRule] = useState(null);
  const [ruleForm, setRuleForm] = useState({
    wasteCategory: 'VEGETABLE_WASTE',
    pointsPerKg: 10,
    minimumEligibleWeightKg: 0.5,
    maximumPointsPerCollection: 500,
    active: true
  });

  // 2. Catalogue Items State
  const [items, setItems] = useState([]);
  const [showItemModal, setShowItemModal] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [itemForm, setItemForm] = useState({
    rewardName: '',
    description: '',
    category: 'Seeds & Gardening',
    pointsRequired: 50,
    availableQuantity: 20,
    imageUrl: '',
    active: true
  });

  // 3. Redemptions State
  const [redemptions, setRedemptions] = useState([]);
  const [redemptionStatusFilter, setRedemptionStatusFilter] = useState('');
  const [rejectingRedemption, setRejectingRedemption] = useState(null);
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');

  // 4. Panchayat Accounts State
  const [panchayatUsers, setPanchayatUsers] = useState([]);
  const [showPanchayatModal, setShowPanchayatModal] = useState(false);
  const [panchayatForm, setPanchayatForm] = useState({
    fullName: '',
    email: '',
    password: '',
    phoneNumber: '',
    assignedVillage: '',
    officeName: '',
    designation: 'Panchayat Secretary'
  });

  // Load section data
  const loadSectionData = async () => {
    setLoading(true);
    try {
      if (activeSection === 'rules') {
        const res = await rewardApi.getRules();
        if (res.success) setRules(res.data);
      } else if (activeSection === 'items') {
        const res = await rewardApi.getItems();
        if (res.success) setItems(res.data);
      } else if (activeSection === 'redemptions') {
        const res = await rewardApi.getRedemptions(redemptionStatusFilter);
        if (res.success) setRedemptions(res.data);
      } else if (activeSection === 'panchayat') {
        const res = await panchayatApi.getAllPanchayatUsers();
        if (res.success) setPanchayatUsers(res.data);
      }
    } catch (err) {
      console.error('Error fetching admin rewards data:', err);
      showToast?.(err.response?.data?.message || 'Error syncing data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSectionData();
  }, [activeSection, redemptionStatusFilter]);

  // Rule Handlers
  const handleSaveRule = async (e) => {
    e.preventDefault();
    try {
      if (editingRule) {
        await rewardApi.updateRule(editingRule.id, ruleForm);
        showToast?.('Reward rule updated successfully');
      } else {
        await rewardApi.createRule(ruleForm);
        showToast?.('Reward rule created successfully');
      }
      setShowRuleModal(false);
      setEditingRule(null);
      loadSectionData();
    } catch (err) {
      showToast?.(err.response?.data?.message || 'Failed to save rule', 'error');
    }
  };

  const handleDeleteRule = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reward rule?')) return;
    try {
      await rewardApi.deleteRule(id);
      showToast?.('Reward rule deleted');
      loadSectionData();
    } catch (err) {
      showToast?.(err.response?.data?.message || 'Failed to delete rule', 'error');
    }
  };

  // Item Handlers
  const handleSaveItem = async (e) => {
    e.preventDefault();
    try {
      if (editingItem) {
        await rewardApi.updateItem(editingItem.id, itemForm);
        showToast?.('Catalogue item updated successfully');
      } else {
        await rewardApi.createItem(itemForm);
        showToast?.('Catalogue item created successfully');
      }
      setShowItemModal(false);
      setEditingItem(null);
      loadSectionData();
    } catch (err) {
      showToast?.(err.response?.data?.message || 'Failed to save item', 'error');
    }
  };

  const handleDeleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this reward item?')) return;
    try {
      await rewardApi.deleteItem(id);
      showToast?.('Reward item deleted');
      loadSectionData();
    } catch (err) {
      showToast?.(err.response?.data?.message || 'Failed to delete item', 'error');
    }
  };

  // Redemption Action Handlers
  const handleApproveRedemption = async (id) => {
    try {
      await rewardApi.approveRedemption(id);
      showToast?.('Redemption approved');
      loadSectionData();
    } catch (err) {
      showToast?.(err.response?.data?.message || 'Failed to approve', 'error');
    }
  };

  const handleFulfilRedemption = async (id) => {
    try {
      await rewardApi.fulfilRedemption(id);
      showToast?.('Redemption fulfilled and finalized');
      loadSectionData();
    } catch (err) {
      showToast?.(err.response?.data?.message || 'Failed to fulfil', 'error');
    }
  };

  const handleConfirmReject = async (e) => {
    e.preventDefault();
    if (!rejectingRedemption) return;
    try {
      await rewardApi.rejectRedemption(rejectingRedemption.id, rejectionReason);
      showToast?.('Redemption rejected and points refunded to user');
      setShowRejectModal(false);
      setRejectingRedemption(null);
      setRejectionReason('');
      loadSectionData();
    } catch (err) {
      showToast?.(err.response?.data?.message || 'Failed to reject', 'error');
    }
  };

  // Panchayat Account Handler
  const handleCreatePanchayat = async (e) => {
    e.preventDefault();
    try {
      await panchayatApi.createPanchayatUser(panchayatForm);
      showToast?.('Panchayat governance account created successfully');
      setShowPanchayatModal(false);
      setPanchayatForm({
        fullName: '',
        email: '',
        password: '',
        phoneNumber: '',
        assignedVillage: '',
        officeName: '',
        designation: 'Panchayat Secretary'
      });
      loadSectionData();
    } catch (err) {
      showToast?.(err.response?.data?.message || 'Failed to create Panchayat account', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs Bar */}
      <div className="bg-white p-3 rounded-2xl border border-gray-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSection('rules')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'rules'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Coins className="w-3.5 h-3.5" />
            <span>Reward Rules</span>
          </button>

          <button
            onClick={() => setActiveSection('items')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'items'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Gift className="w-3.5 h-3.5" />
            <span>Reward Catalogue</span>
          </button>

          <button
            onClick={() => setActiveSection('redemptions')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'redemptions'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Redemptions Queue</span>
          </button>

          <button
            onClick={() => setActiveSection('panchayat')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              activeSection === 'panchayat'
                ? 'bg-purple-700 text-white shadow-xs'
                : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
            }`}
          >
            <Landmark className="w-3.5 h-3.5" />
            <span>Panchayat Accounts</span>
          </button>
        </div>

        <button
          onClick={loadSectionData}
          disabled={loading}
          className="p-2 rounded-xl bg-gray-50 hover:bg-gray-100 text-gray-600 border border-gray-200 transition"
          title="Refresh"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-purple-600' : ''}`} />
        </button>
      </div>

      {/* SECTION 1: REWARD RULES */}
      {activeSection === 'rules' && (
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Configurable Community Reward Rules</h3>
              <p className="text-xs text-gray-500 mt-0.5">Control the points awarded per kilogram for each verified waste category.</p>
            </div>
            <button
              onClick={() => {
                setEditingRule(null);
                setRuleForm({
                  wasteCategory: 'VEGETABLE_WASTE',
                  pointsPerKg: 10,
                  minimumEligibleWeightKg: 0.5,
                  maximumPointsPerCollection: 500,
                  active: true
                });
                setShowRuleModal(true);
              }}
              className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Reward Rule</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Waste Category</th>
                  <th className="py-3 px-4">Points / kg</th>
                  <th className="py-3 px-4">Min. Weight</th>
                  <th className="py-3 px-4">Max Cap</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {rules.map((rule) => (
                  <tr key={rule.id} className="hover:bg-gray-50/60">
                    <td className="py-3.5 px-4 font-bold text-gray-900">
                      {rule.categoryDisplayName}
                      <span className="block text-[10px] text-gray-400 font-mono font-normal">{rule.wasteCategory}</span>
                    </td>
                    <td className="py-3.5 px-4 font-mono font-black text-purple-700 text-sm">
                      {rule.pointsPerKg} pts/kg
                    </td>
                    <td className="py-3.5 px-4 font-mono text-gray-600">
                      {rule.minimumEligibleWeightKg} kg
                    </td>
                    <td className="py-3.5 px-4 font-mono text-gray-600">
                      {rule.maximumPointsPerCollection ? `${rule.maximumPointsPerCollection} pts` : 'No Cap'}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        rule.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                      }`}>
                        {rule.active ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => {
                            setEditingRule(rule);
                            setRuleForm({
                              wasteCategory: rule.wasteCategory,
                              pointsPerKg: rule.pointsPerKg,
                              minimumEligibleWeightKg: rule.minimumEligibleWeightKg,
                              maximumPointsPerCollection: rule.maximumPointsPerCollection,
                              active: rule.active
                            });
                            setShowRuleModal(true);
                          }}
                          className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 hover:text-purple-700 transition"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteRule(rule.id)}
                          className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SECTION 2: REWARD CATALOGUE ITEMS */}
      {activeSection === 'items' && (
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Reward Items Catalogue</h3>
              <p className="text-xs text-gray-500 mt-0.5">Manage items, stock counts, and points redemption pricing.</p>
            </div>
            <button
              onClick={() => {
                setEditingItem(null);
                setItemForm({
                  rewardName: '',
                  description: '',
                  category: 'Seeds & Gardening',
                  pointsRequired: 50,
                  availableQuantity: 20,
                  imageUrl: '',
                  active: true
                });
                setShowItemModal(true);
              }}
              className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Add Catalogue Item</span>
            </button>
          </div>

          <div className="p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {items.map((item) => (
              <div key={item.id} className="border border-gray-200 rounded-2xl p-4 flex flex-col justify-between space-y-3">
                <div className="flex items-start gap-3">
                  <div className="w-14 h-14 rounded-xl bg-gray-100 overflow-hidden shrink-0">
                    {item.imageUrl ? (
                      <img src={item.imageUrl} alt={item.rewardName} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        <Gift className="w-6 h-6" />
                      </div>
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">{item.category}</span>
                    <h4 className="font-bold text-gray-900 text-sm line-clamp-1">{item.rewardName}</h4>
                    <p className="text-xs text-gray-500 line-clamp-1 mt-0.5">{item.description}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 flex items-center justify-between text-xs">
                  <div>
                    <span className="text-gray-400 text-[10px] block">Points Cost</span>
                    <span className="font-mono font-black text-purple-700">{item.pointsRequired} pts</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] block">Stock</span>
                    <span className="font-bold text-gray-800">{item.availableQuantity} units</span>
                  </div>
                  <div>
                    <span className="text-gray-400 text-[10px] block">Status</span>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      item.active ? 'bg-emerald-100 text-emerald-800' : 'bg-gray-100 text-gray-600'
                    }`}>
                      {item.active ? 'ACTIVE' : 'OFF'}
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-gray-100 flex justify-end gap-2">
                  <button
                    onClick={() => {
                      setEditingItem(item);
                      setItemForm({
                        rewardName: item.rewardName,
                        description: item.description || '',
                        category: item.category,
                        pointsRequired: item.pointsRequired,
                        availableQuantity: item.availableQuantity,
                        imageUrl: item.imageUrl || '',
                        active: item.active
                      });
                      setShowItemModal(true);
                    }}
                    className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-600 hover:text-purple-700 transition"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDeleteItem(item.id)}
                    className="p-1.5 hover:bg-red-50 rounded-lg text-gray-400 hover:text-red-600 transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SECTION 3: REDEMPTIONS QUEUE */}
      {activeSection === 'redemptions' && (
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="text-base font-bold text-gray-900">Household Redemptions Queue</h3>
              <p className="text-xs text-gray-500 mt-0.5">Review, approve, reject, or fulfil pending household item claims.</p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <Filter className="w-3.5 h-3.5 text-gray-400" />
              <select
                value={redemptionStatusFilter}
                onChange={(e) => setRedemptionStatusFilter(e.target.value)}
                className="px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl text-xs font-medium text-gray-700"
              >
                <option value="">All Statuses</option>
                <option value="PENDING">PENDING</option>
                <option value="APPROVED">APPROVED</option>
                <option value="FULFILLED">FULFILLED</option>
                <option value="REJECTED">REJECTED</option>
                <option value="CANCELLED">CANCELLED</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">ID</th>
                  <th className="py-3 px-4">Household</th>
                  <th className="py-3 px-4">Reward Item</th>
                  <th className="py-3 px-4">Qty</th>
                  <th className="py-3 px-4">Points</th>
                  <th className="py-3 px-4">Date</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {redemptions.map((red) => (
                  <tr key={red.id} className="hover:bg-gray-50/60">
                    <td className="py-3.5 px-4 font-mono font-bold text-gray-800">#{red.id}</td>
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-900">{red.householdName}</div>
                      <div className="text-[10px] text-gray-400">{red.householdEmail} • {red.village}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-gray-800">{red.rewardName}</div>
                      <div className="text-[10px] text-purple-700">{red.rewardCategory}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-gray-900">{red.quantity}x</td>
                    <td className="py-3.5 px-4 font-mono font-black text-purple-700">{red.pointsSpent} pts</td>
                    <td className="py-3.5 px-4 font-mono text-gray-500">
                      {new Date(red.requestedAt).toLocaleDateString()}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        red.redemptionStatus === 'FULFILLED'
                          ? 'bg-emerald-100 text-emerald-800'
                          : red.redemptionStatus === 'APPROVED'
                          ? 'bg-blue-100 text-blue-800'
                          : red.redemptionStatus === 'REJECTED'
                          ? 'bg-red-100 text-red-800'
                          : red.redemptionStatus === 'CANCELLED'
                          ? 'bg-gray-100 text-gray-700'
                          : 'bg-amber-100 text-amber-800'
                      }`}>
                        {red.redemptionStatus}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {red.redemptionStatus === 'PENDING' && (
                          <button
                            onClick={() => handleApproveRedemption(red.id)}
                            className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[11px] font-semibold transition"
                          >
                            Approve
                          </button>
                        )}
                        {(red.redemptionStatus === 'PENDING' || red.redemptionStatus === 'APPROVED') && (
                          <button
                            onClick={() => handleFulfilRedemption(red.id)}
                            className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[11px] font-semibold transition"
                          >
                            Fulfil
                          </button>
                        )}
                        {(red.redemptionStatus === 'PENDING' || red.redemptionStatus === 'APPROVED') && (
                          <button
                            onClick={() => {
                              setRejectingRedemption(red);
                              setRejectionReason('');
                              setShowRejectModal(true);
                            }}
                            className="px-2.5 py-1 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg text-[11px] font-semibold transition"
                          >
                            Reject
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

      {/* SECTION 4: PANCHAYAT GOVERNANCE ACCOUNTS */}
      {activeSection === 'panchayat' && (
        <div className="bg-white rounded-2xl border border-gray-200/90 shadow-2xs overflow-hidden">
          <div className="p-5 border-b border-gray-100 flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-gray-900">Gram Panchayat Governance Accounts</h3>
              <p className="text-xs text-gray-500 mt-0.5">Assign dedicated governance accounts restricted strictly to their village jurisdiction.</p>
            </div>
            <button
              onClick={() => setShowPanchayatModal(true)}
              className="px-3.5 py-2 bg-purple-700 hover:bg-purple-800 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Plus className="w-4 h-4" />
              <span>Create Panchayat Account</span>
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 text-gray-500 font-semibold border-b border-gray-100">
                <tr>
                  <th className="py-3 px-4">Official Name</th>
                  <th className="py-3 px-4">Assigned Village</th>
                  <th className="py-3 px-4">Office & Designation</th>
                  <th className="py-3 px-4">Contact</th>
                  <th className="py-3 px-4">Created Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {panchayatUsers.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50/60">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-gray-900">{p.fullName}</div>
                      <div className="text-[10px] text-gray-400">{p.email}</div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-emerald-800">
                      <span className="px-2.5 py-0.5 bg-emerald-50 rounded-full border border-emerald-200">
                        {p.assignedVillage}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-gray-800">{p.officeName}</div>
                      <div className="text-[10px] text-gray-500">{p.designation}</div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-gray-600">{p.phoneNumber}</td>
                    <td className="py-3.5 px-4 font-mono text-gray-400">
                      {new Date(p.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* RULE MODAL */}
      <Modal
        isOpen={showRuleModal}
        onClose={() => setShowRuleModal(false)}
        title={editingRule ? 'Edit Reward Rule' : 'Create New Reward Rule'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveRule} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-gray-800 mb-1">Waste Category</label>
            <select
              value={ruleForm.wasteCategory}
              disabled={!!editingRule}
              onChange={(e) => setRuleForm({ ...ruleForm, wasteCategory: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
            >
              <option value="VEGETABLE_WASTE">Vegetable Waste</option>
              <option value="FRUIT_WASTE">Fruit Waste</option>
              <option value="LEFTOVER_FOOD">Leftover Food</option>
              <option value="DRY_LEAVES">Dry Leaves</option>
              <option value="COW_DUNG">Cow Dung</option>
              <option value="CROP_RESIDUES">Crop Residues</option>
              <option value="OTHER_BIODEGRADABLE">Other Biodegradable</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-800 mb-1">Points / kg</label>
              <input
                type="number"
                step="0.5"
                min="0.1"
                required
                value={ruleForm.pointsPerKg}
                onChange={(e) => setRuleForm({ ...ruleForm, pointsPerKg: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-800 mb-1">Min. Weight (kg)</label>
              <input
                type="number"
                step="0.1"
                min="0"
                value={ruleForm.minimumEligibleWeightKg}
                onChange={(e) => setRuleForm({ ...ruleForm, minimumEligibleWeightKg: parseFloat(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-800 mb-1">Max Cap (points per collection, optional)</label>
            <input
              type="number"
              placeholder="e.g. 500"
              value={ruleForm.maximumPointsPerCollection || ''}
              onChange={(e) => setRuleForm({ ...ruleForm, maximumPointsPerCollection: e.target.value ? parseInt(e.target.value) : null })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="ruleActiveCheck"
              checked={ruleForm.active}
              onChange={(e) => setRuleForm({ ...ruleForm, active: e.target.checked })}
              className="rounded text-purple-600 focus:ring-purple-500"
            />
            <label htmlFor="ruleActiveCheck" className="text-gray-700 font-semibold">Rule is active</label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setShowRuleModal(false)}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold"
            >
              Save Rule
            </button>
          </div>
        </form>
      </Modal>

      {/* CATALOGUE ITEM MODAL */}
      <Modal
        isOpen={showItemModal}
        onClose={() => setShowItemModal(false)}
        title={editingItem ? 'Edit Reward Item' : 'Create New Reward Item'}
        maxWidth="max-w-md"
      >
        <form onSubmit={handleSaveItem} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-gray-800 mb-1">Item Name *</label>
            <input
              type="text"
              required
              value={itemForm.rewardName}
              onChange={(e) => setItemForm({ ...itemForm, rewardName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-800 mb-1">Category *</label>
              <select
                value={itemForm.category}
                onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
              >
                <option value="Seeds & Gardening">Seeds & Gardening</option>
                <option value="Fertilizer">Fertilizer</option>
                <option value="Home Composting">Home Composting</option>
                <option value="Tools">Tools</option>
                <option value="Pest Management">Pest Management</option>
              </select>
            </div>
            <div>
              <label className="block font-bold text-gray-800 mb-1">Points Required *</label>
              <input
                type="number"
                min="1"
                required
                value={itemForm.pointsRequired}
                onChange={(e) => setItemForm({ ...itemForm, pointsRequired: parseInt(e.target.value) })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-800 mb-1">Available Stock Quantity *</label>
            <input
              type="number"
              min="0"
              required
              value={itemForm.availableQuantity}
              onChange={(e) => setItemForm({ ...itemForm, availableQuantity: parseInt(e.target.value) })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-800 mb-1">Image URL</label>
            <input
              type="url"
              placeholder="https://example.com/item.jpg"
              value={itemForm.imageUrl}
              onChange={(e) => setItemForm({ ...itemForm, imageUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-800 mb-1">Description</label>
            <textarea
              rows="2"
              value={itemForm.description}
              onChange={(e) => setItemForm({ ...itemForm, description: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="itemActiveCheck"
              checked={itemForm.active}
              onChange={(e) => setItemForm({ ...itemForm, active: e.target.checked })}
              className="rounded text-purple-600 focus:ring-purple-500"
            />
            <label htmlFor="itemActiveCheck" className="text-gray-700 font-semibold">Item is active in catalogue</label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setShowItemModal(false)}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold"
            >
              Save Item
            </button>
          </div>
        </form>
      </Modal>

      {/* REJECT MODAL */}
      <Modal
        isOpen={showRejectModal}
        onClose={() => setShowRejectModal(false)}
        title="Reject Redemption Claim"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleConfirmReject} className="space-y-4 text-xs">
          <div className="p-3 bg-red-50 rounded-xl border border-red-100 text-red-800 space-y-1">
            <p>Rejecting will cancel the claim and instantly refund <strong>{rejectingRedemption?.pointsSpent} points</strong> and restore stock.</p>
          </div>

          <div>
            <label className="block font-bold text-gray-800 mb-1">Rejection Reason *</label>
            <textarea
              rows="3"
              required
              placeholder="e.g. Out of delivery coverage, verification issue, or requested cancel"
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setShowRejectModal(false)}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white font-semibold"
            >
              Confirm Rejection & Refund
            </button>
          </div>
        </form>
      </Modal>

      {/* PANCHAYAT ACCOUNT CREATION MODAL */}
      <Modal
        isOpen={showPanchayatModal}
        onClose={() => setShowPanchayatModal(false)}
        title="Create Panchayat Governance Account"
        maxWidth="max-w-md"
      >
        <form onSubmit={handleCreatePanchayat} className="space-y-4 text-xs">
          <div>
            <label className="block font-bold text-gray-800 mb-1">Official Full Name *</label>
            <input
              type="text"
              required
              value={panchayatForm.fullName}
              onChange={(e) => setPanchayatForm({ ...panchayatForm, fullName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-800 mb-1">Official Email *</label>
              <input
                type="email"
                required
                value={panchayatForm.email}
                onChange={(e) => setPanchayatForm({ ...panchayatForm, email: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-800 mb-1">Password *</label>
              <input
                type="password"
                required
                value={panchayatForm.password}
                onChange={(e) => setPanchayatForm({ ...panchayatForm, password: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-gray-800 mb-1">Phone Number *</label>
              <input
                type="tel"
                required
                value={panchayatForm.phoneNumber}
                onChange={(e) => setPanchayatForm({ ...panchayatForm, phoneNumber: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
            <div>
              <label className="block font-bold text-gray-800 mb-1">Assigned Village *</label>
              <input
                type="text"
                required
                placeholder="e.g. Greenfield"
                value={panchayatForm.assignedVillage}
                onChange={(e) => setPanchayatForm({ ...panchayatForm, assignedVillage: e.target.value })}
                className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-gray-800 mb-1">Office Name *</label>
            <input
              type="text"
              required
              placeholder="e.g. Greenfield Gram Panchayat Office"
              value={panchayatForm.officeName}
              onChange={(e) => setPanchayatForm({ ...panchayatForm, officeName: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div>
            <label className="block font-bold text-gray-800 mb-1">Designation</label>
            <input
              type="text"
              value={panchayatForm.designation}
              onChange={(e) => setPanchayatForm({ ...panchayatForm, designation: e.target.value })}
              className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
            <button
              type="button"
              onClick={() => setShowPanchayatModal(false)}
              className="px-4 py-2 rounded-xl bg-gray-100 hover:bg-gray-200 text-gray-700 font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-800 text-white font-semibold"
            >
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
