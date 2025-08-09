import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { 
  Zap, 
  TrendingUp, 
  Users, 
  UserCheck, 
  Clock,
  BarChart3,
  Calendar,
  Play,
  History
} from 'lucide-react';
import adminStore from '../stores/adminStore.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const AdminMatching = observer(() => {
  const { 
    dashboardStats, 
    matchingHistory, 
    matchingInProgress,
    loading,
    getDashboardStats,
    getMatchingHistory,
    runMatching
  } = adminStore;

  const [showConfirmModal, setShowConfirmModal] = useState(false);

  useEffect(() => {
    getDashboardStats();
    getMatchingHistory();
  }, []);

  const handleRunMatching = async () => {
    setShowConfirmModal(false);
    try {
      await runMatching();
      toast.success('Matching algorithm completed successfully!');
      getDashboardStats();
      getMatchingHistory();
    } catch (error) {
      toast.error('Failed to run matching algorithm');
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Matching System</h1>
          <p className="mt-1 text-sm sm:text-base text-gray-600">
            Intelligent student-supervisor allocation using advanced algorithms
          </p>
        </div>
        <button
          onClick={() => setShowConfirmModal(true)}
          disabled={matchingInProgress}
          className="mt-4 sm:mt-0 btn-primary"
        >
          {matchingInProgress ? (
            <LoadingSpinner size="small" text="" />
          ) : (
            <Play className="w-4 h-4 mr-2" />
          )}
          Run Matching
        </button>
      </div>

      {/* Current Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-primary-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.stats?.totalStudents || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <UserCheck className="w-8 h-8 text-secondary-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Available Supervisors</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.stats?.totalSupervisors || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-success-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Matched Students</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.stats?.matchedAllocations || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <BarChart3 className="w-8 h-8 text-accent-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Matching Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.stats?.matchingRate || 0}%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Algorithm Information */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <div className="flex items-center mb-4">
          <Zap className="w-6 h-6 text-primary-600 mr-3" />
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Matching Algorithm</h2>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h3 className="text-base font-medium text-gray-900 mb-3">Algorithm Features</h3>
            <ul className="space-y-2 text-sm text-gray-600">
              <li className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                Multi-factor scoring with cosine similarity
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                Skills and research interests matching
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                Project preferences consideration
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                Supervisor capacity management
              </li>
              <li className="flex items-center">
                <div className="w-2 h-2 bg-primary-500 rounded-full mr-3"></div>
                Preference bonuses and GPA weighting
              </li>
            </ul>
          </div>
          <div>
            <h3 className="text-base font-medium text-gray-900 mb-3">Scoring Weights</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Cosine Similarity</span>
                <div className="flex items-center">
                  <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                    <div className="bg-primary-600 h-2 rounded-full" style={{ width: '30%' }}></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900">30%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Skills Match</span>
                <div className="flex items-center">
                  <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                    <div className="bg-secondary-600 h-2 rounded-full" style={{ width: '25%' }}></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900">25%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Research Interests</span>
                <div className="flex items-center">
                  <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                    <div className="bg-accent-600 h-2 rounded-full" style={{ width: '25%' }}></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900">25%</span>
                </div>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-gray-600">Project Preferences</span>
                <div className="flex items-center">
                  <div className="w-20 bg-gray-200 rounded-full h-2 mr-2">
                    <div className="bg-success-600 h-2 rounded-full" style={{ width: '20%' }}></div>
                  </div>
                  <span className="text-sm font-medium text-gray-900">20%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Last Matching Run */}
      {dashboardStats?.lastMatchingRun && (
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center mb-4">
            <Clock className="w-6 h-6 text-secondary-600 mr-3" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Last Matching Run</h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-primary-50 rounded-lg">
              <p className="text-2xl font-bold text-primary-600">
                {dashboardStats.lastMatchingRun.matched_pairs}
              </p>
              <p className="text-sm text-primary-600">Matches Created</p>
            </div>
            <div className="text-center p-4 bg-secondary-50 rounded-lg">
              <p className="text-2xl font-bold text-secondary-600">
                {(parseFloat(dashboardStats.lastMatchingRun.average_score) * 100).toFixed(1)}%
              </p>
              <p className="text-sm text-secondary-600">Average Score</p>
            </div>
            <div className="text-center p-4 bg-accent-50 rounded-lg">
              <p className="text-2xl font-bold text-accent-600">
                {dashboardStats.lastMatchingRun.execution_time_ms}ms
              </p>
              <p className="text-sm text-accent-600">Execution Time</p>
            </div>
            <div className="text-center p-4 bg-gray-50 rounded-lg">
              <div className="flex items-center justify-center mb-1">
                <Calendar className="w-5 h-5 text-gray-600" />
              </div>
              <p className="text-sm text-gray-600">
                {format(new Date(dashboardStats.lastMatchingRun.created_at), 'MMM dd, yyyy')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Matching History */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <div className="flex items-center mb-4">
          <History className="w-6 h-6 text-gray-600 mr-3" />
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Matching History</h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="large" text="Loading history..." />
          </div>
        ) : matchingHistory.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Students
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Supervisors
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Matches
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Avg Score
                  </th>
                  <th className="px-4 sm:px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {matchingHistory.map((run) => (
                  <tr key={run.id} className="hover:bg-gray-50">
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {format(new Date(run.created_at), 'MMM dd, yyyy HH:mm')}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {run.total_students}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {run.total_supervisors}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {run.matched_pairs}
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {(parseFloat(run.average_score) * 100).toFixed(1)}%
                    </td>
                    <td className="px-4 sm:px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {run.execution_time_ms}ms
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="text-center py-8">
            <History className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No matching runs yet</p>
          </div>
        )}
      </div>

      {/* Confirmation Modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <div className="flex items-center mb-4">
              <Zap className="w-6 h-6 text-primary-600 mr-3" />
              <h3 className="text-lg font-semibold text-gray-900">Run Matching Algorithm</h3>
            </div>
            <p className="text-gray-600 mb-6">
              This will run the intelligent matching algorithm to allocate students to supervisors. 
              Existing allocations will not be affected.
            </p>
            <div className="flex justify-end space-x-3">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleRunMatching}
                className="btn-primary"
              >
                <Play className="w-4 h-4 mr-2" />
                Run Matching
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
});

export default AdminMatching;