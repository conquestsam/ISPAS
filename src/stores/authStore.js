import { makeObservable, observable, action, computed, runInAction } from 'mobx';
import { authAPI } from '../services/api.js';
import toast from 'react-hot-toast';

class AuthStore {
  user = null;
  token = localStorage.getItem('token');
  loading = false;
  error = null;

  constructor() {
    makeObservable(this, {
      user: observable,
      token: observable,
      loading: observable,
      error: observable,
      isAuthenticated: computed,
      userRole: computed,
      login: action.bound,
      register: action.bound,
      logout: action.bound,
      verifyToken: action.bound,
      setLoading: action.bound,
      setError: action.bound,
      clearError: action.bound
    });

    console.log('🔧 AuthStore: Initialized with token:', this.token ? 'present' : 'none');

    // Auto-verify token on app start
    if (this.token) {
      console.log('🔧 AuthStore: Auto-verifying existing token...');
      this.verifyToken();
    }
  }

  get isAuthenticated() {
    const authenticated = !!this.user && !!this.token;
    console.log('🔧 AuthStore: isAuthenticated check:', { 
      user: !!this.user, 
      token: !!this.token, 
      result: authenticated 
    });
    return authenticated;
  }

  get userRole() {
    return this.user?.role || null;
  }

  setLoading(loading) {
    console.log('🔧 AuthStore: Setting loading to:', loading);
    this.loading = loading;
  }

  setError(error) {
    console.log('🔧 AuthStore: Setting error:', error);
    this.error = error;
  }

  clearError() {
    console.log('🔧 AuthStore: Clearing error');
    this.error = null;
  }

  async login(credentials) {
    console.log('🚀 AuthStore: Starting login process for:', credentials.email);
    this.setLoading(true);
    this.clearError();

    try {
      console.log('🚀 AuthStore: Calling authAPI.login...');
      const response = await authAPI.login(credentials);
      console.log('🚀 AuthStore: Login API response:', response);
      
      if (response.success) {
        console.log('✅ AuthStore: Login successful, updating store...');
        runInAction(() => {
          this.user = response.data.user;
          this.token = response.data.token;
        });
        
        console.log('✅ AuthStore: Store updated - User:', this.user, 'Token present:', !!this.token);
        toast.success('Login successful!');
        return response.data.user;
      } else {
        console.error('❌ AuthStore: Login failed - response not successful:', response);
        throw new Error(response.error || 'Login failed');
      }
    } catch (error) {
      console.error('❌ AuthStore: Login error caught:', error);
      console.error('❌ AuthStore: Error details:', {
        message: error.message,
        response: error.response?.data,
        status: error.response?.status,
        stack: error.stack
      });
      
      const errorMessage = error.response?.data?.error || error.message || 'Login failed';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async register(userData) {
    console.log('🚀 AuthStore: Starting registration process for:', userData.email);
    this.setLoading(true);
    this.clearError();

    try {
      const response = await authAPI.register(userData);
      console.log('🚀 AuthStore: Registration API response:', response);
      
      if (response.success) {
        runInAction(() => {
          this.user = response.data.user;
          this.token = response.data.token;
        });
        
        toast.success('Registration successful!');
        return response.data.user;
      } else {
        throw new Error(response.error || 'Registration failed');
      }
    } catch (error) {
      console.error('❌ AuthStore: Registration error:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Registration failed';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async verifyToken() {
    if (!this.token) {
      console.log('🔧 AuthStore: No token to verify');
      return false;
    }

    console.log('🔧 AuthStore: Verifying token...');
    this.setLoading(true);

    try {
      const response = await authAPI.verifyToken();
      console.log('🔧 AuthStore: Token verification response:', response);
      
      if (response.success) {
        runInAction(() => {
          this.user = response.data.user;
        });
        console.log('✅ AuthStore: Token verified successfully');
        return true;
      } else {
        console.log('❌ AuthStore: Token verification failed, logging out');
        this.logout();
        return false;
      }
    } catch (error) {
      console.error('❌ AuthStore: Token verification error:', error);
      this.logout();
      return false;
    } finally {
      this.setLoading(false);
    }
  }

  async logout() {
    console.log('🚀 AuthStore: Starting logout process');
    this.setLoading(true);

    try {
      await authAPI.logout();
      console.log('✅ AuthStore: Logout API call completed');
    } catch (error) {
      console.log('⚠️ AuthStore: Logout API error (ignoring):', error);
    } finally {
      runInAction(() => {
        this.user = null;
        this.token = null;
        this.error = null;
      });
      
      localStorage.removeItem('token');
      this.setLoading(false);
      console.log('✅ AuthStore: Logout completed, store cleared');
      toast.success('Logged out successfully');
    }
  }

  async refreshToken() {
    console.log('🔧 AuthStore: Refreshing token...');
    try {
      const response = await authAPI.refreshToken();
      
      if (response.success) {
        runInAction(() => {
          this.user = response.data.user;
          this.token = response.data.token;
        });
        console.log('✅ AuthStore: Token refreshed successfully');
        return true;
      } else {
        console.log('❌ AuthStore: Token refresh failed, logging out');
        this.logout();
        return false;
      }
    } catch (error) {
      console.error('❌ AuthStore: Token refresh error:', error);
      this.logout();
      return false;
    }
  }
}

export default new AuthStore();