import api from './client';

export const householdApi = {
  getDashboard: async () => {
    const res = await api.get('/household/dashboard');
    return res.data;
  },

  getPickups: async (status = '') => {
    const url = status ? `/household/pickups?status=${status}` : '/household/pickups';
    const res = await api.get(url);
    return res.data;
  },

  getPickupById: async (id) => {
    const res = await api.get(`/household/pickups/${id}`);
    return res.data;
  },

  createPickup: async (pickupData) => {
    const res = await api.post('/household/pickups', pickupData);
    return res.data;
  },

  cancelPickup: async (id) => {
    const res = await api.put(`/household/pickups/${id}/cancel`);
    return res.data;
  }
};
