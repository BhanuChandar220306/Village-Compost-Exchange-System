import api from './client';

export const facilityApi = {
  // 1. Dashboard
  getDashboardStats: async () => {
    const res = await api.get('/facility/dashboard/stats');
    return res.data;
  },

  // 2. Facilities (Admin)
  getFacilities: async (activeOnly = false) => {
    const res = await api.get(`/admin/facilities${activeOnly ? '?activeOnly=true' : ''}`);
    return res.data;
  },

  createFacility: async (facilityData) => {
    const res = await api.post('/admin/facilities', facilityData);
    return res.data;
  },

  updateFacility: async (id, facilityData) => {
    const res = await api.put(`/admin/facilities/${id}`, facilityData);
    return res.data;
  },

  deactivateFacility: async (id) => {
    const res = await api.patch(`/admin/facilities/${id}/deactivate`);
    return res.data;
  },

  activateFacility: async (id) => {
    const res = await api.patch(`/admin/facilities/${id}/activate`);
    return res.data;
  },

  // 3. Waste Intake
  getAvailableCollections: async () => {
    const res = await api.get('/facility/available-collections');
    return res.data;
  },

  createIntake: async (intakeData) => {
    const res = await api.post('/facility/intakes', intakeData);
    return res.data;
  },

  getIntakes: async (facilityId = null, unconsumedOnly = false) => {
    const params = new URLSearchParams();
    if (facilityId) params.append('facilityId', facilityId);
    if (unconsumedOnly) params.append('unconsumedOnly', 'true');
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await api.get(`/facility/intakes${query}`);
    return res.data;
  },

  // 4. Compost Batches
  getBatches: async (facilityId = null, stage = '', status = '') => {
    const params = new URLSearchParams();
    if (facilityId) params.append('facilityId', facilityId);
    if (stage) params.append('stage', stage);
    if (status) params.append('status', status);
    const query = params.toString() ? `?${params.toString()}` : '';
    const res = await api.get(`/facility/batches${query}`);
    return res.data;
  },

  getBatchDetail: async (id) => {
    const res = await api.get(`/facility/batches/${id}`);
    return res.data;
  },

  createBatch: async (batchData) => {
    const res = await api.post('/facility/batches', batchData);
    return res.data;
  },

  addBatchInputs: async (id, intakeIds) => {
    const res = await api.post(`/facility/batches/${id}/inputs`, { wasteIntakeIds: intakeIds });
    return res.data;
  },

  updateBatchStage: async (id, targetStage, notes = '') => {
    const res = await api.patch(`/facility/batches/${id}/stage`, { targetStage, notes });
    return res.data;
  },

  holdBatch: async (id, reason = '') => {
    const query = reason ? `?reason=${encodeURIComponent(reason)}` : '';
    const res = await api.patch(`/facility/batches/${id}/hold${query}`);
    return res.data;
  },

  resumeBatch: async (id) => {
    const res = await api.patch(`/facility/batches/${id}/resume`);
    return res.data;
  },

  completeBatch: async (id, actualCompostOutputKg, notes = '') => {
    const res = await api.post(`/facility/batches/${id}/complete`, { actualCompostOutputKg, notes });
    return res.data;
  },

  // 5. Monitoring
  recordMonitoring: async (batchId, monitoringData) => {
    const res = await api.post(`/facility/batches/${batchId}/monitoring`, monitoringData);
    return res.data;
  },

  getMonitoringRecords: async (batchId) => {
    const res = await api.get(`/facility/batches/${batchId}/monitoring`);
    return res.data;
  },

  // 6. Quality Inspections & Certificates
  recordInspection: async (batchId, inspectionData) => {
    const res = await api.post(`/facility/batches/${batchId}/inspections`, inspectionData);
    return res.data;
  },

  getInspections: async (batchId) => {
    const res = await api.get(`/facility/batches/${batchId}/inspections`);
    return res.data;
  },

  getAllCertificates: async () => {
    const res = await api.get('/facility/certificates');
    return res.data;
  },

  getCertificateByCode: async (certificateCode) => {
    const res = await api.get(`/facility/certificates/${encodeURIComponent(certificateCode)}`);
    return res.data;
  },

  // 7. Finished Compost Inventory
  getInventory: async (facilityId = null) => {
    const query = facilityId ? `?facilityId=${facilityId}` : '';
    const res = await api.get(`/facility/inventory${query}`);
    return res.data;
  }
};
