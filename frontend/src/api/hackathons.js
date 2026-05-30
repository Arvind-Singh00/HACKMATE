import api from './axios';

export const getHackathons = () => api.get('/hackathons');
export const getHackathonById = (id) => api.get(`/hackathons/${id}`);
export const seedHackathons = () => api.post('/hackathons/seed');
export const createHackathon = (data) => api.post('/hackathons', data);
export const updateHackathon = (id, data) => api.put(`/hackathons/${id}`, data);
export const deleteHackathon = (id) => api.delete(`/hackathons/${id}`);
export const getMyHackathons = () => api.get('/hackathons/organizer/mine');
