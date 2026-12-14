import axios from 'axios';

const apiClient = axios.create({ baseURL: '/api', withCredentials: true, timeout: 10000 });

// Devuelve solo los datos y normaliza los errores a un mensaje legible
apiClient.interceptors.response.use(
  (response) => response.data,
  (error) => Promise.reject(new Error(error.response?.data?.message ?? 'No se pudo conectar con el servidor')),
);

export default apiClient;
