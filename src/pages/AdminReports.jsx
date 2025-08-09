import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { 
  FileText, 
  Download, 
  BarChart3, 
  Users, 
  UserCheck,
  TrendingUp,
  Calendar,
  Filter
} from 'lucide-react';
import adminStore from '../stores/adminStore.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const AdminReports = observer(() => {
  const { dashboardStats, loading, getDashboardStats, generateReport } = adminStore;
  const [reportType, setReportType] = useState('overview');
  const [reportFormat, setReportFormat] = useState('json');
  const [generatingReport, setGeneratingReport] = useState(false);

  useEffect(() => {
    getDashboardStats();
  }, []);

  const handleGenerateReport = async () => {
    setGeneratingReport(true);
    try {
      const report = await generateReport({ type: reportType, format: reportFormat });
      
      // Create and download the report
      const blob = new Blob([JSON.stringify(report, null, 2)], { 
        type: reportFormat === 'json' ? 'application/json' : 'text/csv' 
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `ispas-${reportType}-report-${format(new Date(), 'yyyy-MM-dd')}.${reportFormat}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Failed to generate report:', error);
    } finally {
      setGeneratingReport(false);
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Reports & Analytics</h1>
          <p className="mt-1 text-sm sm:text-base text-gray-600">
            Generate comprehensive reports and view system analytics
          </p>
        </div>
      </div>

      {/* Report Generation */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <div className="flex items-center mb-4">
          <FileText className="w-6 h-6 text-primary-600 mr-3" />
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Generate Report</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Report Type</label>
            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="input-primary w-full"
            >
              <option value="overview">System Overview</option>
              <option value="allocations">Allocation Details</option>
              <option value="matching">Matching Analysis</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Format</label>
            <select
              value={reportFormat}
              onChange={(e) => setReportFormat(e.target.value)}
              className="input-primary w-full"
            >
              <option value="json">JSON</option>
              <option value="csv">CSV</option>
            </select>
          </div>
          <div className="flex items-end">
            <button
              onClick={handleGenerateReport}
              disabled={generatingReport}
              className="btn-primary w-full"
            >
              {generatingReport ? (
                <LoadingSpinner size="small" text="" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Generate Report
            </button>
          </div>
        </div>
      </div>

      {/* System Overview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-primary-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.stats?.totalUsers || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <UserCheck className="w-8 h-8 text-secondary-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Allocations</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.stats?.totalAllocations || 0}
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-success-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Matching Rate</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.stats?.matchingRate || 0}%
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <BarChart3 className="w-8 h-8 text-accent-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Avg Match Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {dashboardStats?.lastMatchingRun 
                  ? (parseFloat(dashboardStats.lastMatchingRun.average_score) * 100).toFixed(1)
                  : 0
                }%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Allocation Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center mb-4">
            <BarChart3 className="w-6 h-6 text-primary-600 mr-3" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">User Distribution</h2>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Students</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-primary-600 h-2 rounded-full" 
                    style={{ 
                      width: `${dashboardStats?.stats?.totalUsers > 0 
                        ? (dashboardStats.stats.totalStudents / dashboardStats.stats.totalUsers * 100) 
                        : 0}%` 
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {dashboardStats?.stats?.totalStudents || 0}
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Supervisors</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-secondary-600 h-2 rounded-full" 
                    style={{ 
                      width: `${dashboardStats?.stats?.totalUsers > 0 
                        ? (dashboardStats.stats.totalSupervisors / dashboardStats.stats.totalUsers * 100) 
                        : 0}%` 
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {dashboardStats?.stats?.totalSupervisors || 0}
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Administrators</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div className="bg-accent-600 h-2 rounded-full" style={{ width: '5%' }}></div>
                </div>
                <span className="text-sm font-medium text-gray-900">1</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center mb-4">
            <UserCheck className="w-6 h-6 text-success-600 mr-3" />
            <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Allocation Status</h2>
          </div>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Matched Students</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-success-600 h-2 rounded-full" 
                    style={{ 
                      width: `${dashboardStats?.stats?.totalStudents > 0 
                        ? (dashboardStats.stats.matchedAllocations / dashboardStats.stats.totalStudents * 100) 
                        : 0}%` 
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {dashboardStats?.stats?.matchedAllocations || 0}
                </span>
              </div>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Unmatched Students</span>
              <div className="flex items-center">
                <div className="w-32 bg-gray-200 rounded-full h-2 mr-3">
                  <div 
                    className="bg-warning-600 h-2 rounded-full" 
                    style={{ 
                      width: `${dashboardStats?.stats?.totalStudents > 0 
                        ? (dashboardStats.stats.unmatchedStudents / dashboardStats.stats.totalStudents * 100) 
                        : 0}%` 
                    }}
                  ></div>
                </div>
                <span className="text-sm font-medium text-gray-900">
                  {dashboardStats?.stats?.unmatchedStudents || 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <div className="flex items-center mb-4">
          <Calendar className="w-6 h-6 text-gray-600 mr-3" />
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900">Recent Activity</h2>
        </div>
        {loading ? (
          <div className="flex items-center justify-center py-8">
            <LoadingSpinner size="large" text="Loading activity..." />
          </div>
        ) : dashboardStats?.recentActivities?.length > 0 ? (
          <div className="space-y-3">
            {dashboardStats.recentActivities.slice(0, 10).map((activity) => (
              <div key={activity.id} className="flex flex-col sm:flex-row sm:items-center sm:justify-between p-3 bg-gray-50 rounded-lg space-y-2 sm:space-y-0">
                <div className="flex items-center">
                  <div className={`w-2 h-2 rounded-full mr-3 ${
                    activity.status === 'matched' ? 'bg-success-500' : 'bg-warning-500'
                  }`} />
                  <div>
                    <p className="text-sm font-medium text-gray-900">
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
          <div className="text-center py-8">
            <Calendar className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No recent activity</p>
          </div>
        )}
      </div>
    </div>
  );
});

export default AdminReports;