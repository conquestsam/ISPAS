import { makeObservable, observable, action, runInAction } from 'mobx';
import { adminAPI } from '../services/api.js';
import toast from 'react-hot-toast';

class AdminStore {
  dashboardStats = null;
  users = [];
  allocations = [];
  matchingHistory = [];
  loading = false;
  error = null;
  matchingInProgress = false;
  pagination = {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  };

  constructor() {
    makeObservable(this, {
      dashboardStats: observable,
      users: observable,
      allocations: observable,
      matchingHistory: observable,
      loading: observable,
      error: observable,
      matchingInProgress: observable,
      pagination: observable,
      getDashboardStats: action.bound,
      getAllUsers: action.bound,
      updateUserStatus: action.bound,
      deleteUser: action.bound,
      getAllAllocations: action.bound,
      createManualAllocation: action.bound,
      deleteAllocation: action.bound,
      runMatching: action.bound,
      getMatchingHistory: action.bound,
      generateReport: action.bound,
      setLoading: action.bound,
      setError: action.bound,
      clearError: action.bound
    });
  }

  setLoading(loading) {
    this.loading = loading;
  }

  setError(error) {
    this.error = error;
  }

  clearError() {
    this.error = null;
  }

  async getDashboardStats() {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await adminAPI.getDashboardStats();
      
      if (response.success) {
        runInAction(() => {
          this.dashboardStats = response.data;
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch dashboard stats');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch dashboard stats';
      this.setError(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async getAllUsers(params = {}) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await adminAPI.getAllUsers(params);
      
      if (response.success) {
        runInAction(() => {
          this.users = response.data;
          this.pagination = response.pagination;
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch users');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch users';
      this.setError(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async updateUserStatus(id, isActive) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await adminAPI.updateUserStatus(id, isActive);
      
      if (response.success) {
        runInAction(() => {
          const userIndex = this.users.findIndex(user => user.id === id);
          if (userIndex !== -1) {
            this.users[userIndex] = response.data;
          }
        });
        
        toast.success(`User ${isActive ? 'activated' : 'deactivated'} successfully!`);
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update user status');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to update user status';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async deleteUser(id) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await adminAPI.deleteUser(id);
      
      if (response.success) {
        runInAction(() => {
          this.users = this.users.filter(user => user.id !== id);
        });
        
        toast.success('User deleted successfully!');
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete user');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to delete user';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async getAllAllocations(params = {}) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await adminAPI.getAllAllocations(params);
      
      if (response.success) {
        runInAction(() => {
          this.allocations = response.data;
          this.pagination = response.pagination;
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch allocations');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch allocations';
      this.setError(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async createManualAllocation(allocationData) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await adminAPI.createManualAllocation(allocationData);
      
      if (response.success) {
        runInAction(() => {
          this.allocations = [response.data, ...this.allocations];
        });
        
        toast.success('Manual allocation created successfully!');
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create allocation');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to create allocation';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async deleteAllocation(id) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await adminAPI.deleteAllocation(id);
      
      if (response.success) {
        runInAction(() => {
          this.allocations = this.allocations.filter(allocation => allocation.id !== id);
        });
        
        toast.success('Allocation deleted successfully!');
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete allocation');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to delete allocation';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async runMatching() {
    runInAction(() => {
      this.matchingInProgress = true;
    });
    this.clearError();

    try {
      const response = await adminAPI.runMatching();
      
      if (response.success) {
        toast.success('Matching algorithm completed successfully!');
        
        // Refresh allocations and dashboard stats
        await this.getAllAllocations();
        await this.getDashboardStats();
        await this.getMatchingHistory();
        
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to run matching algorithm');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to run matching algorithm';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      runInAction(() => {
        this.matchingInProgress = false;
      });
    }
  }

  async getMatchingHistory() {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await adminAPI.getMatchingHistory();
      
      if (response.success) {
        runInAction(() => {
          this.matchingHistory = response.data;
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch matching history');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch matching history';
      this.setError(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async generateReport(params = {}) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await adminAPI.generateReport(params);
      
      if (response.success) {
        toast.success('Report generated successfully!');
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to generate report');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to generate report';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }
}

export default new AdminStore();