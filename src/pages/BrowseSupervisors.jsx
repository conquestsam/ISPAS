import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  MapPin, 
  Award, 
  Building,
  User,
  Mail,
  Clock
} from 'lucide-react';
import supervisorStore from '../stores/supervisorStore.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const BrowseSupervisors = observer(() => {
  const { supervisors, loading, getAllSupervisors, pagination } = supervisorStore;
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [acceptingFilter, setAcceptingFilter] = useState('');

  useEffect(() => {
    loadSupervisors();
  }, []);

  const loadSupervisors = (params = {}) => {
    getAllSupervisors({
      search: searchTerm,
      department: departmentFilter,
      isAccepting: acceptingFilter,
      ...params
    });
  };

  const handleSearch = () => {
    loadSupervisors({ page: 1 });
  };

  const departments = [
    'Computer Science',
    'Software Engineering', 
    'Information Technology',
    'Data Science',
    'Cybersecurity',
    'Engineering',
    'Mathematics',
    'Physics'
  ];

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Browse Supervisors</h1>
        <p className="mt-1 text-sm sm:text-base text-gray-600">
          Explore available supervisors and their research areas
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search supervisors..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="input-primary pl-10 w-full"
            />
          </div>
          <select
            value={departmentFilter}
            onChange={(e) => setDepartmentFilter(e.target.value)}
            className="input-primary w-full"
          >
            <option value="">All Departments</option>
            {departments.map(dept => (
              <option key={dept} value={dept}>{dept}</option>
            ))}
          </select>
          <select
            value={acceptingFilter}
            onChange={(e) => setAcceptingFilter(e.target.value)}
            className="input-primary w-full"
          >
            <option value="">All Supervisors</option>
            <option value="true">Accepting Students</option>
            <option value="false">Not Accepting</option>
          </select>
          <button
            onClick={handleSearch}
            className="btn-primary w-full"
          >
            <Filter className="w-4 h-4 mr-2" />
            Search
          </button>
        </div>
      </div>

      {/* Supervisors Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="large" text="Loading supervisors..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {supervisors.map((supervisor) => (
            <div key={supervisor.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-4 sm:p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-secondary-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 sm:w-6 sm:h-6 text-secondary-600" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                      {supervisor.users?.full_name}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600">{supervisor.position || 'Supervisor'}</p>
                  </div>
                </div>
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                  supervisor.is_accepting 
                    ? 'bg-success-100 text-success-800'
                    : 'bg-error-100 text-error-800'
                }`}>
                  {supervisor.is_accepting ? 'Available' : 'Full'}
                </div>
              </div>

              <div className="space-y-2 mb-4">
                <div className="flex items-center text-xs sm:text-sm text-gray-600">
                  <Building className="w-4 h-4 mr-2" />
                  {supervisor.department}
                </div>
                {supervisor.office_location && (
                  <div className="flex items-center text-xs sm:text-sm text-gray-600">
                    <MapPin className="w-4 h-4 mr-2" />
                    {supervisor.office_location}
                  </div>
                )}
                {supervisor.contact_hours && (
                  <div className="flex items-center text-xs sm:text-sm text-gray-600">
                    <Clock className="w-4 h-4 mr-2" />
                    {supervisor.contact_hours}
                  </div>
                )}
                <div className="flex items-center text-xs sm:text-sm text-gray-600">
                  <Users className="w-4 h-4 mr-2" />
                  {supervisor.current_students}/{supervisor.max_students} students
                </div>
              </div>

              {supervisor.bio && (
                <p className="text-xs sm:text-sm text-gray-700 mb-4 line-clamp-3">
                  {supervisor.bio}
                </p>
              )}

              {/* Expertise */}
              {supervisor.expertise?.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs sm:text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Award className="w-4 h-4 mr-1" />
                    Expertise
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {supervisor.expertise.slice(0, 3).map((area, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-secondary-100 text-secondary-800 rounded text-xs"
                      >
                        {area}
                      </span>
                    ))}
                    {supervisor.expertise.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        +{supervisor.expertise.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Research Areas */}
              {supervisor.research_areas?.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs sm:text-sm font-medium text-gray-700 mb-2">Research Areas</h4>
                  <div className="flex flex-wrap gap-1">
                    {supervisor.research_areas.slice(0, 2).map((area, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-xs"
                      >
                        {area}
                      </span>
                    ))}
                    {supervisor.research_areas.length > 2 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        +{supervisor.research_areas.length - 2} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t">
                <a
                  href={`mailto:${supervisor.users?.email}`}
                  className="inline-flex items-center text-xs sm:text-sm text-primary-600 hover:text-primary-800 transition-colors duration-200"
                >
                  <Mail className="w-4 h-4 mr-1" />
                  Contact Supervisor
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      {supervisors.length === 0 && !loading && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Supervisors Found</h3>
          <p className="text-gray-600">
            {searchTerm || departmentFilter || acceptingFilter 
              ? 'Try adjusting your search criteria'
              : 'No supervisors are currently available'
            }
          </p>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center">
          <div className="flex space-x-2">
            <button
              onClick={() => loadSupervisors({ page: pagination.page - 1 })}
              disabled={pagination.page === 1}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-3 py-2 text-sm text-gray-700">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => loadSupervisors({ page: pagination.page + 1 })}
              disabled={pagination.page === pagination.totalPages}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
});

export default BrowseSupervisors;