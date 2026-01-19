import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5001/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    }
});

// Incidents API
export const incidentsAPI = {
    getAll: (params) => api.get('/incidents', { params }),
    getById: (id) => api.get(`/incidents/${id}`),
    create: (data) => api.post('/incidents', data),
    dispatch: (id, unitId) => api.put(`/incidents/${id}/dispatch`, { unitId }),
    resolve: (id) => api.put(`/incidents/${id}/resolve`),
    getMetrics: () => api.get('/incidents/stats/metrics')
};

// Units API
export const unitsAPI = {
    getAll: (params) => api.get('/units', { params }),
    getById: (id) => api.get(`/units/${id}`),
    create: (data) => api.post('/units', data),
    updateStatus: (id, status) => api.put(`/units/${id}/status`, { status }),
    updateLocation: (id, coordinates) => api.put(`/units/${id}/location`, { coordinates }),
    getNearby: (incidentId, limit = 5) => api.get(`/units/nearby/${incidentId}`, { params: { limit } }),
    getStats: () => api.get('/units/stats/summary')
};

export default api;
