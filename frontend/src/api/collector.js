import api from './client';

export const collectorApi = {
  getDashboard: async () => {
    const res = await api.get('/collector/dashboard');
    return res.data;
  },

  getAvailablePickups: async (village = '', category = '') => {
    const params = new URLSearchParams();
    if (village) params.append('village', village);
    if (category) params.append('category', category);
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await api.get(`/collector/pickups/available${query}`);
    return res.data;
  },

  getAssignedPickups: async (status = '') => {
    const url = status ? `/collector/pickups/assigned?status=${status}` : '/collector/pickups/assigned';
    const res = await api.get(url);
    return res.data;
  },

  acceptPickup: async (id) => {
    const res = await api.post(`/collector/pickups/${id}/accept`);
    return res.data;
  },

  startPickup: async (id) => {
    const res = await api.put(`/collector/pickups/${id}/start`);
    return res.data;
  },

  completePickup: async (id, completionData) => {
    const res = await api.put(`/collector/pickups/${id}/complete`, completionData);
    return res.data;
  },

  getHistory: async (search = '') => {
    const url = search ? `/collector/history?search=${encodeURIComponent(search)}` : '/collector/history';
    const res = await api.get(url);
    return res.data;
  },

  getVillages: async () => {
    const res = await api.get('/collector/villages');
    return res.data;
  }
};
