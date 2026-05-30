import api from './axios';

export const browseUsers = (params) => api.get('/users/browse', { params });
export const getUserById = (id) => api.get(`/users/${id}`);
export const updateProfile = (data) => api.put('/users/profile', data);
export const getMatches = (params) => api.get('/users/match', { params });
