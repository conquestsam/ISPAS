import { makeObservable, observable, action, computed, runInAction } from 'mobx';
import { studentAPI } from '../services/api.js';
import toast from 'react-hot-toast';

class StudentStore {
  profile = null;
  students = [];
  allocation = null;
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
      students: observable,
      allocation: observable,
      loading: observable,
      error: observable,
      pagination: observable,
      hasProfile: computed,
      isAllocated: computed,
      createProfile: action.bound,
      getProfile: action.bound,
      updateProfile: action.bound,
      getAllStudents: action.bound,
      getStudentAllocation: action.bound,
      deleteProfile: action.bound,
      setLoading: action.bound,
      setError: action.bound,
      clearError: action.bound
    });
  }

  get hasProfile() {
    return !!this.profile;
  }

  get isAllocated() {
    return !!this.allocation && this.allocation.status === 'matched';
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
      const response = await studentAPI.createProfile(profileData);
      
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
      const response = await studentAPI.getProfile(id);
      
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
      const response = await studentAPI.updateProfile(profileData);
      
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

  async getAllStudents(params = {}) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await studentAPI.getAllStudents(params);
      
      if (response.success) {
        runInAction(() => {
          this.students = response.data;
          this.pagination = response.pagination;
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

  async getStudentAllocation() {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await studentAPI.getStudentAllocation();
      
      if (response.success) {
        runInAction(() => {
          this.allocation = response.data;
        });
        return response.data;
      } else {
        throw new Error(response.error || 'Failed to fetch allocation');
      }
    } catch (error) {
      if (error.response?.status !== 404) {
        const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch allocation';
        this.setError(errorMessage);
      }
      throw error;
    } finally {
      this.setLoading(false);
    }
  }

  async deleteProfile(id) {
    this.setLoading(true);
    this.clearError();

    try {
      const response = await studentAPI.deleteProfile(id);
      
      if (response.success) {
        runInAction(() => {
          this.students = this.students.filter(student => student.id !== id);
        });
        
        toast.success('Student profile deleted successfully!');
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
    this.allocation = null;
    this.error = null;
  }
}

export default new StudentStore();