import axios from 'axios';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

console.log('🌐 API Base URL:', API_BASE_URL);

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
  timeout: 10000, // 10 second timeout
});

// Token management
const getToken = () => {
  const token = localStorage.getItem('token');
  console.log('🔑 Getting token from localStorage:', token ? 'present' : 'none');
  return token;
};

const setToken = (token) => {
  console.log('🔑 Setting token in localStorage:', token ? 'present' : 'none');
  localStorage.setItem('token', token);
};

const removeToken = () => {
  console.log('🔑 Removing token from localStorage');
  localStorage.removeItem('token');
};

// Request interceptor to add token
api.interceptors.request.use(
  (config) => {
    const token = getToken();
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
      console.log('🔑 Added Authorization header to request:', config.url);
    }
    console.log('📤 Making request to:', config.baseURL + config.url, 'with method:', config.method);
    console.log('📤 Request headers:', config.headers);
    console.log('📤 Request data:', config.data);
    return config;
  },
  (error) => {
    console.error('❌ Request interceptor error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('📥 Response received:', {
      url: response.config.url,
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('❌ API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      statusText: error.response?.statusText,
      data: error.response?.data,
      message: error.message
    });
    
    const { response } = error;
    
    if (response?.status === 401) {
      console.log('🔒 Unauthorized - removing token and redirecting to login');
      removeToken();
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
        toast.error('Session expired. Please login again.');
      }
    } else if (response?.status === 403) {
      toast.error('Access denied. Insufficient permissions.');
    } else if (response?.status >= 500) {
      toast.error('Server error. Please try again later.');
    } else if (error.code === 'ECONNABORTED') {
      toast.error('Request timeout. Please check your connection.');
    } else if (error.code === 'ERR_NETWORK') {
      toast.error('Network error. Please check your connection and server status.');
    }
    
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: async (credentials) => {
    console.log('🚀 authAPI.login called with:', { email: credentials.email });
    try {
      const response = await api.post('/auth/login', credentials);
      console.log('✅ authAPI.login response:', response.data);
      
      if (response.data.success && response.data.data.token) {
        setToken(response.data.data.token);
        console.log('✅ Token saved to localStorage');
      }
      return response.data;
    } catch (error) {
      console.error('❌ authAPI.login error:', error);
      throw error;
    }
  },

  register: async (userData) => {
    console.log('🚀 authAPI.register called with:', { email: userData.email });
    try {
      const response = await api.post('/auth/register', userData);
      console.log('✅ authAPI.register response:', response.data);
      
      if (response.data.success && response.data.data.token) {
        setToken(response.data.data.token);
        console.log('✅ Token saved to localStorage');
      }
      return response.data;
    } catch (error) {
      console.error('❌ authAPI.register error:', error);
      throw error;
    }
  },

  verifyToken: async () => {
    console.log('🚀 authAPI.verifyToken called');
    try {
      const response = await api.get('/auth/verify');
      console.log('✅ authAPI.verifyToken response:', response.data);
      return response.data;
    } catch (error) {
      console.error('❌ authAPI.verifyToken error:', error);
      throw error;
    }
  },

  logout: async () => {
    console.log('🚀 authAPI.logout called');
    try {
      await api.post('/auth/logout');
      console.log('✅ authAPI.logout completed');
    } catch (error) {
      console.error('❌ authAPI.logout error:', error);
    } finally {
      removeToken();
    }
  },

  refreshToken: async () => {
    console.log('🚀 authAPI.refreshToken called');
    try {
      const token = getToken();
      const response = await api.post('/auth/refresh-token', { token });
      console.log('✅ authAPI.refreshToken response:', response.data);
      
      if (response.data.success && response.data.data.token) {
        setToken(response.data.data.token);
        console.log('✅ New token saved to localStorage');
      }
      return response.data;
    } catch (error) {
      console.error('❌ authAPI.refreshToken error:', error);
      throw error;
    }
  }
};

// Student API
export const studentAPI = {
  createProfile: async (profileData) => {
    console.log('🚀 studentAPI.createProfile called');
    const response = await api.post('/students/profile', profileData);
    return response.data;
  },

  getProfile: async (id = null) => {
    console.log('🚀 studentAPI.getProfile called with id:', id);
    const url = id ? `/students/profile/${id}` : '/students/profile';
    const response = await api.get(url);
    return response.data;
  },

  updateProfile: async (profileData) => {
    console.log('🚀 studentAPI.updateProfile called');
    const response = await api.put('/students/profile', profileData);
    return response.data;
  },

  getAllStudents: async (params = {}) => {
    console.log('🚀 studentAPI.getAllStudents called with params:', params);
    const response = await api.get('/students', { params });
    return response.data;
  },

  getStudentAllocation: async () => {
    console.log('🚀 studentAPI.getStudentAllocation called');
    const response = await api.get('/students/allocation');
    return response.data;
  },

  deleteProfile: async (id) => {
    console.log('🚀 studentAPI.deleteProfile called with id:', id);
    const response = await api.delete(`/students/${id}`);
    return response.data;
  }
};

// Supervisor API
export const supervisorAPI = {
  createProfile: async (profileData) => {
    console.log('🚀 supervisorAPI.createProfile called');
    const response = await api.post('/supervisors/profile', profileData);
    return response.data;
  },

  getProfile: async (id = null) => {
    console.log('🚀 supervisorAPI.getProfile called with id:', id);
    const url = id ? `/supervisors/profile/${id}` : '/supervisors/profile';
    const response = await api.get(url);
    return response.data;
  },

  updateProfile: async (profileData) => {
    console.log('🚀 supervisorAPI.updateProfile called');
    const response = await api.put('/supervisors/profile', profileData);
    return response.data;
  },

  getAllSupervisors: async (params = {}) => {
    console.log('🚀 supervisorAPI.getAllSupervisors called with params:', params);
    const response = await api.get('/supervisors', { params });
    return response.data;
  },

  getSupervisorStudents: async (id = null) => {
    console.log('🚀 supervisorAPI.getSupervisorStudents called with id:', id);
    const url = id ? `/supervisors/${id}/students` : '/supervisors/students';
    const response = await api.get(url);
    return response.data;
  },

  updateCapacity: async (id, maxStudents) => {
    console.log('🚀 supervisorAPI.updateCapacity called with id:', id, 'maxStudents:', maxStudents);
    const response = await api.put(`/supervisors/${id}/capacity`, { maxStudents });
    return response.data;
  },

  deleteProfile: async (id) => {
    console.log('🚀 supervisorAPI.deleteProfile called with id:', id);
    const response = await api.delete(`/supervisors/${id}`);
    return response.data;
  }
};

// Admin API
export const adminAPI = {
  getDashboardStats: async () => {
    console.log('🚀 adminAPI.getDashboardStats called');
    const response = await api.get('/admin/dashboard');
    return response.data;
  },

  getAllUsers: async (params = {}) => {
    console.log('🚀 adminAPI.getAllUsers called with params:', params);
    const response = await api.get('/admin/users', { params });
    return response.data;
  },

  updateUserStatus: async (id, isActive) => {
    console.log('🚀 adminAPI.updateUserStatus called with id:', id, 'isActive:', isActive);
    const response = await api.put(`/admin/users/${id}/status`, { isActive });
    return response.data;
  },

  deleteUser: async (id) => {
    console.log('🚀 adminAPI.deleteUser called with id:', id);
    const response = await api.delete(`/admin/users/${id}`);
    return response.data;
  },

  getAllAllocations: async (params = {}) => {
    console.log('🚀 adminAPI.getAllAllocations called with params:', params);
    const response = await api.get('/admin/allocations', { params });
    return response.data;
  },

  createManualAllocation: async (allocationData) => {
    console.log('🚀 adminAPI.createManualAllocation called');
    const response = await api.post('/admin/allocations', allocationData);
    return response.data;
  },

  deleteAllocation: async (id) => {
    console.log('🚀 adminAPI.deleteAllocation called with id:', id);
    const response = await api.delete(`/admin/allocations/${id}`);
    return response.data;
  },

  runMatching: async () => {
    console.log('🚀 adminAPI.runMatching called');
    const response = await api.post('/admin/matching/run');
    return response.data;
  },

  getMatchingHistory: async () => {
    console.log('🚀 adminAPI.getMatchingHistory called');
    const response = await api.get('/admin/matching/history');
    return response.data;
  },

  generateReport: async (params = {}) => {
    console.log('🚀 adminAPI.generateReport called with params:', params);
    const response = await api.get('/admin/reports', { params });
    return response.data;
  }
};

export default api;