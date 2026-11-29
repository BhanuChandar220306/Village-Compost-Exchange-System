import api from './client';

export const panchayatApi = {
  // ==========================================
  // ADMIN PANCHAYAT USER MANAGEMENT
  // ==========================================

  createPanchayatUser: async (data) => {
    const res = await api.post('/admin/panchayat/users', data);
    return res.data;
  },

  getAllPanchayatUsers: async () => {
    const res = await api.get('/admin/panchayat/users');
    return res.data;
  },

  updatePanchayatProfile: async (id, data) => {
    const res = await api.put(`/admin/panchayat/profiles/${id}`, data);
    return res.data;
  },

  // ==========================================
  // PANCHAYAT GOVERNANCE SCOPED ENDPOINTS
  // ==========================================

  getProfile: async () => {
    const res = await api.get('/panchayat/profile');
    return res.data;
  },

  getDashboard: async (village = '') => {
    const query = village ? `?village=${encodeURIComponent(village)}` : '';
    const res = await api.get(`/panchayat/dashboard${query}`);
    return res.data;
  },

  getWasteAnalytics: async (village = '') => {
    const query = village ? `?village=${encodeURIComponent(village)}` : '';
    const res = await api.get(`/panchayat/analytics/waste${query}`);
    return res.data;
  },

  getCompostAnalytics: async (village = '') => {
    const query = village ? `?village=${encodeURIComponent(village)}` : '';
    const res = await api.get(`/panchayat/analytics/compost${query}`);
    return res.data;
  },

  // Download CSV summary
  exportWasteSummaryCsv: async (village = '') => {
    const query = village ? `?village=${encodeURIComponent(village)}` : '';
    const res = await api.get(`/panchayat/export/waste-summary${query}`, {
      responseType: 'blob'
    });
    return res.data;
  }
};
