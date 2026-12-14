import apiClient from './apiClient';

export const adminService = {
  stats: () => apiClient.get('/admin/stats'),
  participants: () => apiClient.get('/admin/participants'),
  createParticipant: (data) => apiClient.post('/admin/participants', data),
};
