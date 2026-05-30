import api from './axios';

export const getTeamMessages = (teamId) => api.get(`/messages/${teamId}`);
export const sendTeamMessage = (teamId, text) => api.post(`/messages/${teamId}`, { text });
