/**
 * PolyLib - Axios API Client Configuration
 * Base URL targets /api/v1 with request and response interceptors.
 */

import axios from 'axios';

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true,
});

// Request Interceptor (attaches JWT auth tokens when connected)
api.interceptors.request.use(
  (config) => {
    // JWT token will be retrieved from localStorage/cookie in later phases
    const token = localStorage.getItem('polylib_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response Interceptor (handles global API errors gracefully)
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const customError = {
      message: error.response?.data?.message || error.message || 'An unexpected network error occurred',
      status: error.response?.status || 500,
      data: error.response?.data || null,
    };
    return Promise.reject(customError);
  }
);

export default api;
