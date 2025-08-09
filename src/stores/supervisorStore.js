import { makeObservable, observable, action, computed, runInAction } from 'mobx';
import { supervisorAPI } from '../services/api.js';
import toast from 'react-hot-toast';

class SupervisorStore {
  profile = null;
  supervisors = [];
  students = [];
  loading = false;
  error = null;
  pagination = {
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0
  };

  constructor() {
    makeObservable(this, {
      profile: observable,
      supervisors: observable,
      students: observable,
      loading: observable,
      error: observable,
      pagination: observable,
      hasProfile: computed,
      availableCapacity: computed,
      createProfile: action.bound,
      getProfile: action.bound,
      updateProfile: action.bound,
      getAllSupervisors: action.bound,
      getSupervisorStudents: action.bound,
      updateCapacity: action.bound,
      deleteProfile: action.bound,
      setLoading: action.bound,
      setError: action.bound,
      clearError: action.bound
    });
  }

  get hasProfile() {
    return !!this.profile;
  }

  get availableCapacity() {
    if (!this.profile) return 0;
    return this.profile.max_students - this.profile.current_students;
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

  async createProfile(profileData) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await supervisorAPI.createProfile(profileData);
      
      if (response.success) {
        runInAction(() => {
          this.profile = response.data;
        });
        
        toast.success('Profile created successfully!');
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to create profile');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to create profile';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async getProfile(id = null) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await supervisorAPI.getProfile(id);
      
      if (response.success) {
        runInAction(() => {
          this.profile = response.data;
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch profile');
      }
    } catch (error) {
      if (error.response?.status !== 404) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch profile';
        this.setError(errorMessage);
      }
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async updateProfile(profileData) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await supervisorAPI.updateProfile(profileData);
      
      if (response.success) {
        runInAction(() => {
          this.profile = response.data;
        });
        
        toast.success('Profile updated successfully!');
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update profile');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to update profile';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async getAllSupervisors(params = {}) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await supervisorAPI.getAllSupervisors(params);
      
      if (response.success) {
        runInAction(() => {
          this.supervisors = response.data;
          this.pagination = response.pagination;
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch supervisors');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch supervisors';
      this.setError(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

 async getSupervisorStudents(id = null) {
  this.setLoading(true);
  this.clearError();

  try {
    // If no ID provided, try to use the stored profile ID
    const supervisorId = id || this.profile?.id;
    if (!supervisorId) {
      throw new Error('No supervisor ID available');
    }

    const response = await supervisorAPI.getSupervisorStudents(supervisorId);
    
    if (response.success) {
      runInAction(() => {
        this.students = response.data;
      });
      return response.data;
    } else {
      throw new Error(response.error || 'Failed to fetch students');
    }
  } catch (error) {
    const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch students';
    this.setError(errorMessage);
    throw error;
  } finally {
    this.setLoading(false);
  }
}

  async updateCapacity(id, maxStudents) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await supervisorAPI.updateCapacity(id, maxStudents);
      
      if (response.success) {
        runInAction(() => {
          const supervisorIndex = this.supervisors.findIndex(sup => sup.id === id);
          if (supervisorIndex !== -1) {
            this.supervisors[supervisorIndex] = response.data;
          }
          if (this.profile && this.profile.id === id) {
            this.profile = response.data;
          }
        });
        
        toast.success('Capacity updated successfully!');
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to update capacity');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to update capacity';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async deleteProfile(id) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await supervisorAPI.deleteProfile(id);
      
      if (response.success) {
        runInAction(() => {
          this.supervisors = this.supervisors.filter(supervisor => supervisor.id !== id);
        });
        
        toast.success('Supervisor profile deleted successfully!');
        return true;
      } else {
        throw new Error(response.error || 'Failed to delete profile');
      }
    } catch (error) {
      const errorMessage = error.response?.data?.error || error.message || 'Failed to delete profile';
      this.setError(errorMessage);
      toast.error(errorMessage);
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  resetProfile() {
    this.profile = null;
    this.students = [];
    this.error = null;
  }
}

export default new SupervisorStore();