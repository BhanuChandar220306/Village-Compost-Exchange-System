import api from './client';

export const farmerApi = {
  // 1. Farmer Profile Management
  getProfile: async () => {
    const res = await api.get('/farmer/profile');
    return res.data;
  },

  createProfile: async (profileData) => {
    const res = await api.post('/farmer/profile', profileData);
    return res.data;
  },

  updateProfile: async (profileData) => {
    const res = await api.put('/farmer/profile', profileData);
    return res.data;
  },

  // 2. Available Certified Compost Marketplace
  getCertifiedInventory: async () => {
    const res = await api.get('/farmer/inventory');
    return res.data;
  },

  // 3. Farmer Compost Requests
  createRequest: async (requestData) => {
    const res = await api.post('/farmer/requests', requestData);
    return res.data;
  },

  getMyRequests: async (status = '') => {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await api.get(`/farmer/requests${query}`);
    return res.data;
  },

  getRequestDetails: async (id) => {
    const res = await api.get(`/farmer/requests/${id}`);
    return res.data;
  },

  cancelRequest: async (id) => {
    const res = await api.patch(`/farmer/requests/${id}/cancel`);
    return res.data;
  },

  // 4. Farmer Allocations & Deliveries History
  getMyAllocations: async () => {
    const res = await api.get('/farmer/allocations');
    return res.data;
  },

  getMyDeliveries: async () => {
    const res = await api.get('/farmer/deliveries');
    return res.data;
  },

  // 5. Farmer Dashboard Stats
  getDashboard: async () => {
    const res = await api.get('/farmer/dashboard');
    return res.data;
  },

  // 6. Admin Allocation Engine Endpoints
  getAdminRequests: async (status = '') => {
    const query = status ? `?status=${encodeURIComponent(status)}` : '';
    const res = await api.get(`/admin/compost-requests${query}`);
    return res.data;
  },

  getAdminRequestById: async (id) => {
    const res = await api.get(`/admin/compost-requests/${id}`);
    return res.data;
  },

  approveRequest: async (id) => {
    const res = await api.patch(`/admin/compost-requests/${id}/approve`);
    return res.data;
  },

  rejectRequest: async (id, reason) => {
    const res = await api.patch(`/admin/compost-requests/${id}/reject`, { reason });
    return res.data;
  },

  getAllocationRecommendations: async (requestId) => {
    const res = await api.post(`/admin/allocations/recommend?requestId=${requestId}`);
    return res.data;
  },

  confirmAllocation: async (allocationData) => {
    const res = await api.post('/admin/allocations/confirm', allocationData);
    return res.data;
  },

  getAllocations: async () => {
    const res = await api.get('/admin/allocations');
    return res.data;
  },

  getDistributions: async () => {
    const res = await api.get('/admin/distributions');
    return res.data;
  },

  dispatchDistribution: async (id, data) => {
    const res = await api.post(`/admin/distributions/${id}/dispatch`, data);
    return res.data;
  },

  deliverDistribution: async (id, data) => {
    const res = await api.post(`/admin/distributions/${id}/deliver`, data);
    return res.data;
  },

  getDemandAnalytics: async () => {
    const res = await api.get('/admin/demand-analytics');
    return res.data;
  },

  // 7. Village Distances
  getVillageDistances: async (activeOnly = false) => {
    const query = activeOnly ? '?activeOnly=true' : '';
    const res = await api.get(`/admin/village-distances${query}`);
    return res.data;
  },

  createVillageDistance: async (data) => {
    const res = await api.post('/admin/village-distances', data);
    return res.data;
  },

  updateVillageDistance: async (id, data) => {
    const res = await api.put(`/admin/village-distances/${id}`, data);
    return res.data;
  }
};
