import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { 
  UserCheck, 
  Search, 
  Filter, 
  Plus, 
  Trash2, 
  TrendingUp,
  Calendar,
  User,
  Users,
  Zap
} from 'lucide-react';
import adminStore from '../stores/adminStore.js';
import studentStore from '../stores/studentStore.js';
import supervisorStore from '../stores/supervisorStore.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { format } from 'date-fns';
import toast from 'react-hot-toast';

const AdminAllocations = observer(() => {
  const { 
    allocations, 
    loading, 
    matchingInProgress,
    getAllAllocations, 
    createManualAllocation, 
    deleteAllocation,
    runMatching,
    pagination 
  } = adminStore;
  
  const { students, getAllStudents } = studentStore;
  const { supervisors, getAllSupervisors } = supervisorStore;

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedAllocation, setSelectedAllocation] = useState(null);
  const [manualAllocationForm, setManualAllocationForm] = useState({
    studentId: '',
    supervisorId: '',
    notes: ''
  });

  useEffect(() => {
    loadAllocations();
    getAllStudents();
    getAllSupervisors();
  }, []);

  const loadAllocations = (params = {}) => {
    getAllAllocations({
      search: searchTerm,
      status: statusFilter,
      ...params
    });
  };

  const handleSearch = () => {
    loadAllocations({ page: 1 });
  };

  const handleRunMatching = async () => {
    if (window.confirm('Are you sure you want to run the matching algorithm? This will create new allocations.')) {
      try {
        await runMatching();
        loadAllocations();
        toast.success('Matching algorithm completed successfully!');
      } catch (error) {
        toast.error('Failed to run matching algorithm');
      }
    }
  };

  const handleCreateManualAllocation = async (e) => {
    e.preventDefault();
    try {
      await createManualAllocation(manualAllocationForm);
      setShowCreateModal(false);
      setManualAllocationForm({ studentId: '', supervisorId: '', notes: '' });
      loadAllocations();
    } catch (error) {
      toast.error('Failed to create manual allocation');
    }
  };

  const handleDeleteAllocation = async (allocation) => {
    if (window.confirm('Are you sure you want to delete this allocation?')) {
      try {
        await deleteAllocation(allocation.id);
        loadAllocations();
      } catch (error) {
        toast.error('Failed to delete allocation');
      }
    }
  };

  const getStatusBadgeColor = (status) => {
    switch (status) {
      case 'matched': return 'bg-success-100 text-success-800';
      case 'pending': return 'bg-warning-100 text-warning-800';
      case 'confirmed': return 'bg-primary-100 text-primary-800';
      case 'rejected': return 'bg-error-100 text-error-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get unallocated students
  const unallocatedStudents = students.filter(student => 
    !allocations.some(allocation => 
      allocation.student_id === student.id && allocation.status === 'matched'
    )
  );

  // Get available supervisors
  const availableSupervisors = supervisors.filter(supervisor => 
    supervisor.current_students < supervisor.max_students && supervisor.is_accepting
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Allocation Management</h1>
          <p className="text-gray-600">Manage student-supervisor allocations and run matching</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-secondary"
          >
            <Plus className="w-4 h-4 mr-2" />
            Manual Allocation
          </button>
          <button
            onClick={handleRunMatching}
            disabled={matchingInProgress}
            className="btn-primary"
          >
            {matchingInProgress ? (
              <LoadingSpinner size="small" text="" />
            ) : (
              <Zap className="w-4 h-4 mr-2" />
            )}
            Run Matching
          </button>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <UserCheck className="w-8 h-8 text-success-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Allocations</p>
              <p className="text-2xl font-bold text-gray-900">{allocations.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <User className="w-8 h-8 text-primary-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Unallocated Students</p>
              <p className="text-2xl font-bold text-gray-900">{unallocatedStudents.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-secondary-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Available Supervisors</p>
              <p className="text-2xl font-bold text-gray-900">{availableSupervisors.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-accent-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Avg Match Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {allocations.length > 0 
                  ? (allocations.reduce((sum, a) => sum + parseFloat(a.match_score || 0), 0) / allocations.length * 100).toFixed(1)
                  : 0
                }%
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search allocations..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="input-primary pl-10"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="input-primary"
          >
            <option value="">All Statuses</option>
            <option value="matched">Matched</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="rejected">Rejected</option>
          </select>
          <button
            onClick={handleSearch}
            className="btn-primary"
          >
            <Filter className="w-4 h-4 mr-2" />
            Apply Filters
          </button>
        </div>
      </div>

      {/* Allocations Table */}
      <div className="bg-white rounded-lg shadow-md overflow-hidden">
        {loading ? (
          <div className="p-8">
            <LoadingSpinner size="large" text="Loading allocations..." />
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Supervisor
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Match Score
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Type
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {allocations.map((allocation) => (
                    <tr key={allocation.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                            <User className="w-4 h-4 text-primary-600" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {allocation.students?.users?.full_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {allocation.students?.student_number}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="w-8 h-8 bg-secondary-100 rounded-full flex items-center justify-center">
                            <Users className="w-4 h-4 text-secondary-600" />
                          </div>
                          <div className="ml-3">
                            <div className="text-sm font-medium text-gray-900">
                              {allocation.supervisors?.users?.full_name}
                            </div>
                            <div className="text-sm text-gray-500">
                              {allocation.supervisors?.department}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-1 bg-gray-200 rounded-full h-2 mr-2">
                            <div 
                              className="bg-primary-600 h-2 rounded-full"
                              style={{ width: `${parseFloat(allocation.match_score) * 100}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-900">
                            {(parseFloat(allocation.match_score) * 100).toFixed(1)}%
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusBadgeColor(allocation.status)}`}>
                          {allocation.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          allocation.is_manual 
                            ? 'bg-accent-100 text-accent-800' 
                            : 'bg-gray-100 text-gray-800'
                        }`}>
                          {allocation.is_manual ? 'Manual' : 'Auto'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {format(new Date(allocation.allocated_at), 'MMM dd, yyyy')}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => handleDeleteAllocation(allocation)}
                          className="text-error-600 hover:text-error-900"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {allocations.length === 0 && !loading && (
              <div className="text-center py-12">
                <UserCheck className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No Allocations Found</h3>
                <p className="text-gray-600">
                  {searchTerm || statusFilter 
                    ? 'Try adjusting your search criteria'
                    : 'Run the matching algorithm to create allocations'
                  }
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Manual Allocation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Create Manual Allocation</h3>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>
            <form onSubmit={handleCreateManualAllocation} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Student
                </label>
                <select
                  value={manualAllocationForm.studentId}
                  onChange={(e) => setManualAllocationForm(prev => ({ ...prev, studentId: e.target.value }))}
                  required
                  className="input-primary"
                >
                  <option value="">Select Student</option>
                  {unallocatedStudents.map(student => (
                    <option key={student.id} value={student.id}>
                      {student.users?.full_name} ({student.student_number})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Supervisor
                </label>
                <select
                  value={manualAllocationForm.supervisorId}
                  onChange={(e) => setManualAllocationForm(prev => ({ ...prev, supervisorId: e.target.value }))}
                  required
                  className="input-primary"
                >
                  <option value="">Select Supervisor</option>
                  {availableSupervisors.map(supervisor => (
                    <option key={supervisor.id} value={supervisor.id}>
                      {supervisor.users?.full_name} ({supervisor.current_students}/{supervisor.max_students})
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Notes (Optional)
                </label>
                <textarea
                  value={manualAllocationForm.notes}
                  onChange={(e) => setManualAllocationForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                  className="input-primary"
                  placeholder="Add any notes about this allocation..."
                />
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={loading}
                  className="btn-primary"
                >
                  {loading ? <LoadingSpinner size="small" text="" /> : 'Create Allocation'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
});

export default AdminAllocations;