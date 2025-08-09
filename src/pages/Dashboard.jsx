import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { 
  Users, 
  UserCheck, 
  BarChart3, 
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Calendar
} from 'lucide-react';
import authStore from '../stores/authStore.js';
import adminStore from '../stores/adminStore.js';
import studentStore from '../stores/studentStore.js';
import supervisorStore from '../stores/supervisorStore.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const Dashboard = observer(() => {
  const { user, userRole } = authStore;
  const { dashboardStats, loading: adminLoading, getDashboardStats } = adminStore;
  const { profile: studentProfile, allocation, getProfile, getStudentAllocation } = studentStore;
  const { 
    profile: supervisorProfile, 
    students: supervisorStudents, 
    loading: supervisorLoading,
    getProfile: getSupervisorProfile,
    getSupervisorStudents
  } = supervisorStore;

  useEffect(() => {
    if (userRole === 'admin') {
      getDashboardStats();
    } else if (userRole === 'student') {
      getProfile().catch(() => {});
      getStudentAllocation().catch(() => {});
    } else if (userRole === 'supervisor') {
      if (getSupervisorProfile) {
        getSupervisorProfile().then(() => {
          // After getting profile, fetch students if profile exists
          if (supervisorProfile) {
            getSupervisorStudents().catch(() => {});
          }
        }).catch(() => {});
      }
    }
  }, [userRole, getSupervisorProfile, getSupervisorStudents]);

  // Additional effect to fetch students when profile becomes available
  useEffect(() => {
    if (userRole === 'supervisor' && supervisorProfile && getSupervisorStudents) {
      getSupervisorStudents().catch(() => {});
    }
  }, [userRole, supervisorProfile, getSupervisorStudents]);

  const StatCard = ({ title, value, icon: Icon, color = 'primary', description = '' }) => (
    <div className="bg-white rounded-lg shadow-md p-4 sm:p-6 hover:shadow-lg transition-shadow duration-200">
      <div className="flex items-center">
        <div className={`flex-shrink-0 w-10 h-10 sm:w-12 sm:h-12 bg-${color}-100 rounded-lg flex items-center justify-center`}>
          <Icon className={`w-5 h-5 sm:w-6 sm:h-6 text-${color}-600`} />
        </div>
        <div className="ml-3 sm:ml-4 flex-1 min-w-0">
          <h3 className="text-xs sm:text-sm font-medium text-gray-500 truncate">{title}</h3>
          <div className="flex items-baseline">
            <p className="text-xl sm:text-2xl font-semibold text-gray-900 truncate">{value}</p>
            {description && (
              <p className="ml-2 text-xs sm:text-sm text-gray-500 hidden sm:block">{description}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  const renderStudentDashboard = () => (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Welcome, {user?.fullName}!</h1>
        <p className="mt-1 text-sm sm:text-base text-gray-600">
          Manage your profile and view your project allocation status.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
        <StatCard
          title="Profile Status"
          value={studentProfile ? "Complete" : "Incomplete"}
          icon={UserCheck}
          color={studentProfile ? "success" : "warning"}
        />
        <StatCard
          title="Allocation Status"
          value={allocation?.status === 'matched' ? "Allocated" : "Pending"}
          icon={allocation?.status === 'matched' ? CheckCircle : Clock}
          color={allocation?.status === 'matched' ? "success" : "warning"}
        />
        {allocation?.match_score && (
          <StatCard
            title="Match Score"
            value={`${(parseFloat(allocation.match_score) * 100).toFixed(1)}%`}
            icon={TrendingUp}
            color="primary"
          />
        )}
      </div>

      {/* Profile Status */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Profile Status</h2>
        {studentProfile ? (
          <div className="flex items-start sm:items-center p-3 sm:p-4 bg-success-50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-success-600 mr-3" />
            <div>
              <p className="text-sm sm:text-base font-medium text-success-800">Profile Complete</p>
              <p className="text-xs sm:text-sm text-success-600 mt-1">
                Your profile is set up and ready for matching.
              </p>
            </div>
          </div>
        ) : (
          <div className="flex items-start sm:items-center p-3 sm:p-4 bg-warning-50 rounded-lg">
            <AlertCircle className="w-5 h-5 text-warning-600 mr-3" />
            <div>
              <p className="text-sm sm:text-base font-medium text-warning-800">Profile Incomplete</p>
              <p className="text-xs sm:text-sm text-warning-600 mt-1">
                Please complete your profile to participate in project allocation.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Allocation Status */}
      {allocation && (
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Current Allocation</h2>
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 bg-primary-50 rounded-lg space-y-2 sm:space-y-0">
              <div>
                <h3 className="text-sm sm:text-base font-medium text-primary-900">
                  {allocation.supervisors?.users?.full_name || 'Supervisor'}
                </h3>
                <p className="text-xs sm:text-sm text-primary-600">
                  Department: {allocation.supervisors?.department || 'N/A'}
                </p>
                <p className="text-xs sm:text-sm text-primary-600">
                  Match Score: {(parseFloat(allocation.match_score) * 100).toFixed(1)}%
                </p>
              </div>
              <div className="text-left sm:text-right">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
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
          </div>
        </div>
      )}
    </div>
  );

  const renderSupervisorDashboard = () => {
    if (supervisorLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="large" text="Loading dashboard..." />
        </div>
      );
    }

    const currentStudentCount = supervisorStudents?.length || 0;
    const maxCapacity = supervisorProfile?.max_students || 0;
    const availableSlots = maxCapacity - currentStudentCount;
    const isAvailable = availableSlots > 0;

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Welcome, {user?.fullName}!</h1>
          <p className="mt-1 text-sm sm:text-base text-gray-600">
            Manage your students and view supervision statistics.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <StatCard
            title="Current Students"
            value={currentStudentCount}
            icon={Users}
            color="primary"
          />
          <StatCard
            title="Max Capacity"
            value={maxCapacity}
            icon={UserCheck}
            color="secondary"
          />
          <StatCard
            title="Availability"
            value={isAvailable ? "Available" : "Full"}
            icon={isAvailable ? CheckCircle : AlertCircle}
            color={isAvailable ? "success" : "warning"}
            description={`${availableSlots} slots`}
          />
        </div>

        {/* Profile Status */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Profile Status</h2>
          {supervisorProfile ? (
            <div className="flex items-start sm:items-center p-3 sm:p-4 bg-success-50 rounded-lg">
              <CheckCircle className="w-5 h-5 text-success-600 mr-3" />
              <div>
                <p className="text-sm sm:text-base font-medium text-success-800">Profile Complete</p>
                <p className="text-xs sm:text-sm text-success-600 mt-1">
                  Your supervisor profile is set up and ready to accept students.
                </p>
                <div className="mt-2 text-xs sm:text-sm text-success-600">
                  <p>Department: {supervisorProfile.department}</p>
                  <p>Research Areas: {supervisorProfile.research_areas?.join(', ') || 'Not specified'}</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-start sm:items-center p-3 sm:p-4 bg-warning-50 rounded-lg">
              <AlertCircle className="w-5 h-5 text-warning-600 mr-3" />
              <div>
                <p className="text-sm sm:text-base font-medium text-warning-800">Profile Incomplete</p>
                <p className="text-xs sm:text-sm text-warning-600 mt-1">
                  Please complete your supervisor profile to start accepting students.
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Current Students */}
        {supervisorStudents && supervisorStudents.length > 0 && (
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Current Students</h2>
            <div className="space-y-3">
              {supervisorStudents.map((allocation) => (
                <div key={allocation.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 sm:p-4 bg-primary-50 rounded-lg space-y-2 sm:space-y-0">
                  <div>
                    <h3 className="text-sm sm:text-base font-medium text-primary-900">
                      {allocation.students?.users?.full_name || 'Student'}
                    </h3>
                    <p className="text-xs sm:text-sm text-primary-600">
                      Email: {allocation.students?.users?.email || 'N/A'}
                    </p>
                    <p className="text-xs sm:text-sm text-primary-600">
                      Match Score: {(parseFloat(allocation.match_score) * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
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
              ))}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
          {!supervisorProfile ? (
            <p className="text-sm sm:text-base text-gray-600">
              Complete your supervisor profile and start accepting students for project supervision.
            </p>
          ) : (
            <div className="space-y-3">
              <p className="text-sm sm:text-base text-gray-600">
                You have {availableSlots} available slots out of {maxCapacity} total capacity.
              </p>
              {isAvailable ? (
                <div className="flex items-center p-3 bg-success-50 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-success-600 mr-3" />
                  <p className="text-sm text-success-800">Ready to accept new students</p>
                </div>
              ) : (
                <div className="flex items-center p-3 bg-warning-50 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-warning-600 mr-3" />
                  <p className="text-sm text-warning-800">At maximum capacity</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderAdminDashboard = () => {
    if (adminLoading) {
      return (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="large" text="Loading dashboard..." />
        </div>
      );
    }

    return (
      <div className="space-y-6">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Admin Dashboard</h1>
          <p className="mt-1 text-sm sm:text-base text-gray-600">
            Manage users, allocations, and monitor system performance.
          </p>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <StatCard
            title="Total Users"
            value={dashboardStats?.stats?.totalUsers || 0}
            icon={Users}
            color="primary"
          />
          <StatCard
            title="Students"
            value={dashboardStats?.stats?.totalStudents || 0}
            icon={Users}
            color="secondary"
          />
          <StatCard
            title="Supervisors"
            value={dashboardStats?.stats?.totalSupervisors || 0}
            icon={UserCheck}
            color="accent"
          />
          <StatCard
            title="Matching Rate"
            value={`${dashboardStats?.stats?.matchingRate || 0}%`}
            icon={BarChart3}
            color="success"
          />
        </div>

        {/* Allocation Statistics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          <StatCard
            title="Total Allocations"
            value={dashboardStats?.stats?.totalAllocations || 0}
            icon={UserCheck}
            color="primary"
          />
          <StatCard
            title="Matched Students"
            value={dashboardStats?.stats?.matchedAllocations || 0}
            icon={CheckCircle}
            color="success"
          />
          <StatCard
            title="Unmatched Students"
            value={dashboardStats?.stats?.unmatchedStudents || 0}
            icon={Clock}
            color="warning"
          />
        </div>

        {/* Recent Activities */}
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Recent Activities</h2>
          {dashboardStats?.recentActivities?.length > 0 ? (
            <div className="space-y-3">
              {dashboardStats.recentActivities.slice(0, 5).map((activity) => (
                <div key={activity.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-gray-50 rounded-lg space-y-2 sm:space-y-0">
                  <div className="flex items-center">
                    <div className={`w-2 h-2 rounded-full mr-3 ${
                      activity.status === 'matched' ? 'bg-success-500' : 'bg-warning-500'
                    }`} />
                    <div>
                      <p className="text-xs sm:text-sm font-medium text-gray-900">
                        {activity.students?.users?.full_name} → {activity.supervisors?.users?.full_name}
                      </p>
                      <p className="text-xs text-gray-500">
                        Match Score: {(parseFloat(activity.match_score) * 100).toFixed(1)}%
                        {activity.is_manual && ' (Manual)'}
                      </p>
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                      activity.status === 'matched' 
                        ? 'bg-success-100 text-success-800'
                        : 'bg-warning-100 text-warning-800'
                    }`}>
                      {activity.status}
                    </span>
                    <p className="text-xs text-gray-500 mt-1">
                      {format(new Date(activity.allocated_at), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-gray-500">No recent activities</p>
          )}
        </div>

        {/* Last Matching Run */}
        {dashboardStats?.lastMatchingRun && (
          <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
            <h2 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Last Matching Run</h2>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
              <div className="text-center p-3 sm:p-4 bg-primary-50 rounded-lg">
                <p className="text-lg sm:text-2xl font-bold text-primary-600">
                  {dashboardStats.lastMatchingRun.matched_pairs}
                </p>
                <p className="text-xs sm:text-sm text-primary-600">Matches Created</p>
              </div>
              <div className="text-center p-3 sm:p-4 bg-secondary-50 rounded-lg">
                <p className="text-lg sm:text-2xl font-bold text-secondary-600">
                  {(parseFloat(dashboardStats.lastMatchingRun.average_score) * 100).toFixed(1)}%
                </p>
                <p className="text-xs sm:text-sm text-secondary-600">Average Score</p>
              </div>
              <div className="text-center p-3 sm:p-4 bg-accent-50 rounded-lg">
                <p className="text-lg sm:text-2xl font-bold text-accent-600">
                  {dashboardStats.lastMatchingRun.execution_time_ms}ms
                </p>
                <p className="text-xs sm:text-sm text-accent-600">Execution Time</p>
              </div>
              <div className="text-center p-3 sm:p-4 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-center">
                  <Calendar className="w-5 h-5 text-gray-600 mr-2" />
                </div>
                <p className="text-xs sm:text-sm text-gray-600">
                  {format(new Date(dashboardStats.lastMatchingRun.created_at), 'MMM dd, yyyy')}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };

  const renderDashboard = () => {
    switch (userRole) {
      case 'student':
        return renderStudentDashboard();
      case 'supervisor':
        return renderSupervisorDashboard();
      case 'admin':
        return renderAdminDashboard();
      default:
        return (
          <div className="text-center py-12">
            <p className="text-gray-500">Unknown user role</p>
          </div>
        );
    }
  };

  return (
    <div className="max-w-7xl mx-auto w-full">
      {renderDashboard()}
    </div>
  );
});

export default Dashboard;