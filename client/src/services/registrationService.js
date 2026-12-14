import apiClient from './apiClient';

export const registrationService = {
  mine: () => apiClient.get('/registrations/me'),
  create: (eventId) => apiClient.post('/registrations', { eventId }),
  cancel: (id) => apiClient.delete(`/registrations/${id}`),
};
