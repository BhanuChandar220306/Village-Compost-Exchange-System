import api from './client';

export const rewardApi = {
  // ==========================================
  // HOUSEHOLD REWARDS
  // ==========================================

  // Get user's points balance & lifetime stats
  getAccount: async () => {
    const res = await api.get('/household/rewards/account');
    return res.data;
  },

  // Get points transactions history
  getTransactions: async () => {
    const res = await api.get('/household/rewards/transactions');
    return res.data;
  },

  // Browse active catalogue items
  getCatalogue: async (category = '') => {
    const query = category ? `?category=${encodeURIComponent(category)}` : '';
    const res = await api.get(`/household/rewards/catalogue${query}`);
    return res.data;
  },

  // Submit a reward redemption
  redeem: async (data) => {
    const res = await api.post('/household/rewards/redeem', data);
    return res.data;
  },

  // Cancel pending redemption
  cancelRedemption: async (id) => {
    const res = await api.post(`/household/rewards/redemptions/${id}/cancel`);
    return res.data;
  },

  // Get personal redemptions history
  getMyRedemptions: async (status = '') => {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await api.get(`/household/rewards/redemptions${query}`);
    return res.data;
  },

  // ==========================================
  // ADMIN REWARDS MANAGEMENT
  // ==========================================

  // Rules
  getRules: async () => {
    const res = await api.get('/admin/rewards/rules');
    return res.data;
  },

  createRule: async (data) => {
    const res = await api.post('/admin/rewards/rules', data);
    return res.data;
  },

  updateRule: async (id, data) => {
    const res = await api.put(`/admin/rewards/rules/${id}`, data);
    return res.data;
  },

  deleteRule: async (id) => {
    const res = await api.delete(`/admin/rewards/rules/${id}`);
    return res.data;
  },

  // Catalogue Items
  getItems: async () => {
    const res = await api.get('/admin/rewards/items');
    return res.data;
  },

  createItem: async (data) => {
    const res = await api.post('/admin/rewards/items', data);
    return res.data;
  },

  updateItem: async (id, data) => {
    const res = await api.put(`/admin/rewards/items/${id}`, data);
    return res.data;
  },

  deleteItem: async (id) => {
    const res = await api.delete(`/admin/rewards/items/${id}`);
    return res.data;
  },

  // Redemptions Queue
  getRedemptions: async (status = '') => {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await api.get(`/admin/rewards/redemptions${query}`);
    return res.data;
  },

  approveRedemption: async (id) => {
    const res = await api.put(`/admin/rewards/redemptions/${id}/approve`);
    return res.data;
  },

  rejectRedemption: async (id, rejectionReason) => {
    const res = await api.put(`/admin/rewards/redemptions/${id}/reject`, { rejectionReason });
    return res.data;
  },

  fulfilRedemption: async (id) => {
    const res = await api.put(`/admin/rewards/redemptions/${id}/fulfil`);
    return res.data;
  },

  // Stats
  getRewardStats: async () => {
    const res = await api.get('/admin/rewards/stats');
    return res.data;
  }
};
