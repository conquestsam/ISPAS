import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { UserCheck, Edit, Building, Users, Award, MapPin, Clock, Mail } from 'lucide-react';
import authStore from '../stores/authStore.js';
import supervisorStore from '../stores/supervisorStore.js';
import SupervisorProfileForm from '../components/SupervisorProfileForm.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const SupervisorProfile = observer(() => {
  const { user } = authStore;
  const { profile, loading, getProfile } = supervisorStore;

  useEffect(() => {
    getProfile().catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="large" text="Loading profile..." />
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="space-y-6">
        <div className="text-center py-8">
          <UserCheck className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Profile</h2>
          <p className="text-gray-600 mb-6">
            Create your supervisor profile to start accepting students
          </p>
        </div>
        <SupervisorProfileForm />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center">
            <div className="w-16 h-16 bg-secondary-100 rounded-full flex items-center justify-center">
              <UserCheck className="w-8 h-8 text-secondary-600" />
            </div>
            <div className="ml-4">
              <h1 className="text-2xl font-bold text-gray-900">{user?.fullName}</h1>
              <p className="text-gray-600">{profile.employee_id}</p>
              <p className="text-sm text-gray-500">{profile.position || 'Supervisor'}</p>
              <div className="flex items-center mt-1">
                <Building className="w-4 h-4 text-gray-400 mr-1" />
                <span className="text-sm text-gray-600">{profile.department}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <div className={`px-3 py-1 rounded-full text-sm font-medium ${
              profile.is_accepting 
                ? 'bg-success-100 text-success-800' 
                : 'bg-error-100 text-error-800'
            }`}>
              {profile.is_accepting ? 'Accepting Students' : 'Not Accepting'}
            </div>
            <button
              onClick={() => window.location.hash = '#edit'}
              className="btn-secondary"
            >
              <Edit className="w-4 h-4 mr-2" />
              Edit Profile
            </button>
          </div>
        </div>

        {profile.bio && (
          <div className="mt-6 pt-6 border-t">
            <p className="text-gray-700">{profile.bio}</p>
          </div>
        )}

        {/* Contact Information */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center text-gray-600">
            <Mail className="w-4 h-4 mr-2" />
            <span className="text-sm">{user?.email}</span>
          </div>
          {profile.office_location && (
            <div className="flex items-center text-gray-600">
              <MapPin className="w-4 h-4 mr-2" />
              <span className="text-sm">{profile.office_location}</span>
            </div>
          )}
          {profile.contact_hours && (
            <div className="flex items-center text-gray-600">
              <Clock className="w-4 h-4 mr-2" />
              <span className="text-sm">{profile.contact_hours}</span>
            </div>
          )}
        </div>
      </div>

      {/* Profile Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Student Capacity */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Users className="w-5 h-5 text-secondary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Student Capacity</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Current Students:</span>
              <span className="text-2xl font-bold text-gray-900">{profile.current_students}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-500">Maximum Capacity:</span>
              <span className="text-2xl font-bold text-gray-900">{profile.max_students}</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div 
                className="bg-secondary-600 h-2 rounded-full transition-all duration-300"
                style={{ 
                  width: `${Math.min((profile.current_students / profile.max_students) * 100, 100)}%` 
                }}
              />
            </div>
            <p className="text-sm text-gray-600">
              {profile.max_students - profile.current_students} slots available
            </p>
          </div>
        </div>

        {/* Areas of Expertise */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Award className="w-5 h-5 text-secondary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Areas of Expertise</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.expertise?.length > 0 ? (
              profile.expertise.map((area, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-secondary-100 text-secondary-800 rounded-full text-sm"
                >
                  {area}
                </span>
              ))
            ) : (
              <p className="text-gray-500">No expertise areas added yet</p>
            )}
          </div>
        </div>

        {/* Research Areas */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Users className="w-5 h-5 text-secondary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Research Areas</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.research_areas?.length > 0 ? (
              profile.research_areas.map((area, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                >
                  {area}
                </span>
              ))
            ) : (
              <p className="text-gray-500">No research areas added yet</p>
            )}
          </div>
        </div>

        {/* Available Projects */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Award className="w-5 h-5 text-secondary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Available Projects</h2>
          </div>
          <div className="space-y-2">
            {profile.available_projects?.length > 0 ? (
              profile.available_projects.map((project, index) => (
                <div
                  key={index}
                  className="p-3 bg-accent-50 rounded-lg border border-accent-200"
                >
                  <p className="text-sm text-accent-800">{project}</p>
                </div>
              ))
            ) : (
              <p className="text-gray-500">No projects available yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Edit Form (conditionally rendered) */}
      {window.location.hash === '#edit' && (
        <div className="mt-8">
          <SupervisorProfileForm />
        </div>
      )}
    </div>
  );
});

export default SupervisorProfile;