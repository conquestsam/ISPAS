import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { 
  UserCheck, 
  Clock, 
  CheckCircle, 
  AlertCircle, 
  TrendingUp,
  Calendar,
  User,
  Building,
  Mail,
  MapPin
} from 'lucide-react';
import studentStore from '../stores/studentStore.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const StudentAllocation = observer(() => {
  const { allocation, loading, getStudentAllocation } = studentStore;

  useEffect(() => {
    getStudentAllocation().catch(() => {});
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="large" text="Loading allocation..." />
      </div>
    );
  }

  if (!allocation) {
    return (
      <div className="text-center py-12">
        <Clock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">No Allocation Yet</h2>
        <p className="text-gray-600 mb-6">
          You haven't been allocated to a supervisor yet. The matching process will run soon.
        </p>
        <div className="bg-warning-50 border border-warning-200 rounded-lg p-4 max-w-md mx-auto">
          <div className="flex items-center">
            <AlertCircle className="w-5 h-5 text-warning-600 mr-3" />
            <div className="text-left">
              <p className="text-sm font-medium text-warning-800">Waiting for Allocation</p>
              <p className="text-sm text-warning-600">
                Make sure your profile is complete to improve matching accuracy.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const supervisor = allocation.supervisors;
  const matchScore = parseFloat(allocation.match_score) * 100;

  return (
    <div className="space-y-6">
      {/* Allocation Status Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center">
            <CheckCircle className="w-8 h-8 text-success-600 mr-3" />
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Allocation Confirmed</h1>
              <p className="text-gray-600">You have been matched with a supervisor</p>
            </div>
          </div>
          <div className="text-right">
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
              allocation.status === 'matched' 
                ? 'bg-success-100 text-success-800'
                : 'bg-warning-100 text-warning-800'
            }`}>
              {allocation.status}
            </span>
            <p className="text-xs text-gray-500 mt-1">
              {format(new Date(allocation.allocated_at), 'MMM dd, yyyy')}
            </p>
          </div>
        </div>

        {/* Match Score */}
        <div className="bg-primary-50 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              <TrendingUp className="w-5 h-5 text-primary-600 mr-2" />
              <span className="text-sm font-medium text-primary-800">Match Score</span>
            </div>
            <div className="text-right">
              <span className="text-2xl font-bold text-primary-600">
                {matchScore.toFixed(1)}%
              </span>
              <p className="text-xs text-primary-600">Compatibility</p>
            </div>
          </div>
          <div className="mt-3 w-full bg-primary-200 rounded-full h-2">
            <div 
              className="bg-primary-600 h-2 rounded-full transition-all duration-500"
              style={{ width: `${matchScore}%` }}
            />
          </div>
        </div>
      </div>

      {/* Supervisor Information */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center mb-6">
          <UserCheck className="w-6 h-6 text-secondary-600 mr-3" />
          <h2 className="text-xl font-semibold text-gray-900">Your Supervisor</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Supervisor Details */}
          <div>
            <div className="flex items-center mb-4">
              <div className="w-12 h-12 bg-secondary-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-secondary-600" />
              </div>
              <div className="ml-3">
                <h3 className="text-lg font-semibold text-gray-900">
                  {supervisor?.users?.full_name}
                </h3>
                <p className="text-gray-600">{supervisor?.position || 'Supervisor'}</p>
                <div className="flex items-center mt-1">
                  <Building className="w-4 h-4 text-gray-400 mr-1" />
                  <span className="text-sm text-gray-600">{supervisor?.department}</span>
                </div>
              </div>
            </div>

            {supervisor?.bio && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">About</h4>
                <p className="text-gray-600 text-sm">{supervisor.bio}</p>
              </div>
            )}

            {/* Contact Information */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Contact Information</h4>
              <div className="flex items-center text-gray-600">
                <Mail className="w-4 h-4 mr-2" />
                <span className="text-sm">{supervisor?.users?.email}</span>
              </div>
              {supervisor?.office_location && (
                <div className="flex items-center text-gray-600">
                  <MapPin className="w-4 h-4 mr-2" />
                  <span className="text-sm">{supervisor.office_location}</span>
                </div>
              )}
              {supervisor?.contact_hours && (
                <div className="flex items-center text-gray-600">
                  <Clock className="w-4 h-4 mr-2" />
                  <span className="text-sm">{supervisor.contact_hours}</span>
                </div>
              )}
            </div>
          </div>

          {/* Supervisor Expertise */}
          <div>
            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Areas of Expertise</h4>
              <div className="flex flex-wrap gap-2">
                {supervisor?.expertise?.length > 0 ? (
                  supervisor.expertise.map((area, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-secondary-100 text-secondary-800 rounded text-xs"
                    >
                      {area}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No expertise areas listed</p>
                )}
              </div>
            </div>

            <div className="mb-4">
              <h4 className="text-sm font-medium text-gray-700 mb-2">Research Areas</h4>
              <div className="flex flex-wrap gap-2">
                {supervisor?.research_areas?.length > 0 ? (
                  supervisor.research_areas.map((area, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-xs"
                    >
                      {area}
                    </span>
                  ))
                ) : (
                  <p className="text-gray-500 text-sm">No research areas listed</p>
                )}
              </div>
            </div>

            {supervisor?.available_projects?.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Available Projects</h4>
                <div className="space-y-2">
                  {supervisor.available_projects.slice(0, 3).map((project, index) => (
                    <div
                      key={index}
                      className="p-2 bg-accent-50 rounded border border-accent-200"
                    >
                      <p className="text-xs text-accent-800">{project}</p>
                    </div>
                  ))}
                  {supervisor.available_projects.length > 3 && (
                    <p className="text-xs text-gray-500">
                      +{supervisor.available_projects.length - 3} more projects
                    </p>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Allocation Details */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center mb-4">
          <Calendar className="w-5 h-5 text-gray-600 mr-2" />
          <h3 className="text-lg font-semibold text-gray-900">Allocation Details</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-500">Allocated On</p>
            <p className="text-lg font-semibold text-gray-900">
              {format(new Date(allocation.allocated_at), 'MMM dd, yyyy')}
            </p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-500">Match Type</p>
            <p className="text-lg font-semibold text-gray-900">
              {allocation.is_manual ? 'Manual' : 'Automatic'}
            </p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <p className="text-sm font-medium text-gray-500">Status</p>
            <p className="text-lg font-semibold text-gray-900 capitalize">
              {allocation.status}
            </p>
          </div>
        </div>

        {allocation.notes && (
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-blue-800 mb-1">Notes</p>
            <p className="text-sm text-blue-700">{allocation.notes}</p>
          </div>
        )}
      </div>

      {/* Next Steps */}
      <div className="bg-success-50 border border-success-200 rounded-lg p-6">
        <div className="flex items-center mb-3">
          <CheckCircle className="w-5 h-5 text-success-600 mr-2" />
          <h3 className="text-lg font-semibold text-success-800">Next Steps</h3>
        </div>
        <ul className="space-y-2 text-sm text-success-700">
          <li>• Contact your supervisor to schedule an initial meeting</li>
          <li>• Discuss project options and expectations</li>
          <li>• Review the project timeline and deliverables</li>
          <li>• Set up regular meeting schedules</li>
        </ul>
      </div>
    </div>
  );
});

export default StudentAllocation;