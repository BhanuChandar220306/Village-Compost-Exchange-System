import api from './client';

export const authApi = {
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    return response.data;
  },

  register: async (userData) => {
    const response = await api.post('/auth/register', userData);
    return response.data;
  },

  getCurrentUser: async () => {
    const response = await api.get('/auth/me');
    return response.data;
  },

  testRoleAccess: async (role) => {
    const endpoint = `/test/${role.toLowerCase()}`;
    const response = await api.get(endpoint);
    return response.data;
  },

  testPublicAccess: async () => {
    const response = await api.get('/test/public');
    return response.data;
  }
};
