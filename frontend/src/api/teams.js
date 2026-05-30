import api from './axios';

export const getMyTeams = () => api.get('/teams/mine');
export const getAllTeams = (params) => api.get('/teams', { params });
export const getTeamById = (id) => api.get(`/teams/${id}`);
export const createTeam = (data) => api.post('/teams', data);
export const updateTeam = (id, data) => api.put(`/teams/${id}`, data);
export const joinTeam = (id) => api.post(`/teams/${id}/join`);
export const requestJoinTeam = (id, message) => api.post(`/teams/${id}/request-join`, { message });
export const sendInvite = (teamId, userId) => api.post(`/teams/${teamId}/invite/${userId}`);
export const respondToInvite = (teamId, status) => api.put(`/teams/${teamId}/respond`, { status });
export const respondJoinRequest = (teamId, userId, status) => api.put(`/teams/${teamId}/join-requests/${userId}/respond`, { status });
export const kickMember = (teamId, userId) => api.delete(`/teams/${teamId}/members/${userId}`);
export const cancelInvite = (teamId, userId) => api.delete(`/teams/${teamId}/invites/${userId}`);
