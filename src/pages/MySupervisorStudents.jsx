import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { 
  Users, 
  User,
  Award,
  Target,
  Mail,
  Github,
  Linkedin,
  Calendar,
  TrendingUp
} from 'lucide-react';
import supervisorStore from '../stores/supervisorStore.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';
import { format } from 'date-fns';

const MySupervisorStudents = observer(() => {
  const { 
    students, 
    loading, 
    error,
    profile,  // Add profile to observe
    getSupervisorStudents 
  } = supervisorStore;

  useEffect(() => {
    // Only fetch if we have a profile ID
    if (profile?.id) {
      getSupervisorStudents(profile.id)
        .catch((err) => console.error("Failed to load students:", err));
    }
  }, [profile?.id]);  // Re-run when profile ID changes

  // Add this before the loading check
if (error) {
  return (
    <div className="text-center py-12">
      <div className="text-red-500 mb-4">Error: {error}</div>
      <button 
        onClick={() => profile?.id && getSupervisorStudents(profile.id)}
        className="px-4 py-2 bg-primary-500 text-white rounded"
      >
        Try Again
      </button>
    </div>
  );
}

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <LoadingSpinner size="large" text="Loading your students..." />
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">My Students</h1>
        <p className="mt-1 text-sm sm:text-base text-gray-600">
          Students currently under your supervision
        </p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <Users className="w-8 h-8 text-primary-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Students</p>
              <p className="text-2xl font-bold text-gray-900">{students.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <TrendingUp className="w-8 h-8 text-success-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Avg Match Score</p>
              <p className="text-2xl font-bold text-gray-900">
                {students.length > 0 
                  ? (students.reduce((sum, s) => sum + parseFloat(s.match_score || 0), 0) / students.length * 100).toFixed(1)
                  : 0
                }%
              </p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
          <div className="flex items-center">
            <Calendar className="w-8 h-8 text-secondary-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Projects</p>
              <p className="text-2xl font-bold text-gray-900">{students.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Students List */}
      {students.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {students.map((allocation) => {
            const student = allocation.students;
            return (
              <div key={allocation.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-4 sm:p-6">
                {/* Student Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="w-6 h-6 text-primary-600" />
                    </div>
                    <div className="ml-3">
                      <h3 className="text-base sm:text-lg font-semibold text-gray-900">
                        {student.users?.full_name}
                      </h3>
                      <p className="text-sm text-gray-600">{student.student_number}</p>
                      <p className="text-xs text-gray-500">Year {student.year_of_study}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center mb-1">
                      <TrendingUp className="w-4 h-4 text-primary-600 mr-1" />
                      <span className="text-sm font-medium text-primary-600">
                        {(parseFloat(allocation.match_score) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <p className="text-xs text-gray-500">
                      {format(new Date(allocation.allocated_at), 'MMM dd, yyyy')}
                    </p>
                  </div>
                </div>

                {/* Student Details */}
                {student.gpa && (
                  <div className="mb-3">
                    <span className="text-sm font-medium text-gray-500">GPA: </span>
                    <span className="text-sm text-gray-900">{student.gpa}</span>
                  </div>
                )}

                {student.bio && (
                  <p className="text-sm text-gray-700 mb-4 line-clamp-2">
                    {student.bio}
                  </p>
                )}

                {/* Skills */}
                {student.skills?.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <Award className="w-4 h-4 mr-1" />
                      Skills
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {student.skills.slice(0, 4).map((skill, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-xs"
                        >
                          {skill}
                        </span>
                      ))}
                      {student.skills.length > 4 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                          +{student.skills.length - 4} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Research Interests */}
                {student.research_interests?.length > 0 && (
                  <div className="mb-4">
                    <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center">
                      <Target className="w-4 h-4 mr-1" />
                      Research Interests
                    </h4>
                    <div className="flex flex-wrap gap-1">
                      {student.research_interests.slice(0, 3).map((interest, index) => (
                        <span
                          key={index}
                          className="px-2 py-1 bg-secondary-100 text-secondary-800 rounded text-xs"
                        >
                          {interest}
                        </span>
                      ))}
                      {student.research_interests.length > 3 && (
                        <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                          +{student.research_interests.length - 3} more
                        </span>
                      )}
                    </div>
                  </div>
                )}

                {/* Allocation Status */}
                <div className="mb-4">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    allocation.status === 'matched' 
                      ? 'bg-success-100 text-success-800'
                      : 'bg-warning-100 text-warning-800'
                  }`}>
                    {allocation.status}
                  </span>
                  {allocation.is_manual && (
                    <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-accent-100 text-accent-800">
                      Manual
                    </span>
                  )}
                </div>

                {/* Contact Links */}
                <div className="pt-4 border-t flex flex-wrap gap-3">
                  <a
                    href={`mailto:${student.users?.email}`}
                    className="inline-flex items-center text-sm text-primary-600 hover:text-primary-800 transition-colors duration-200"
                  >
                    <Mail className="w-4 h-4 mr-1" />
                    Email
                  </a>
                  {student.github_url && (
                    <a
                      href={student.github_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors duration-200"
                    >
                      <Github className="w-4 h-4 mr-1" />
                      GitHub
                    </a>
                  )}
                  {student.linkedin_url && (
                    <a
                      href={student.linkedin_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200"
                    >
                      <Linkedin className="w-4 h-4 mr-1" />
                      LinkedIn
                    </a>
                  )}
                </div>

                {/* Notes */}
                {allocation.notes && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-700 mb-1">Notes:</p>
                    <p className="text-sm text-gray-600">{allocation.notes}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Students Assigned</h3>
          <p className="text-gray-600 mb-6">
            You don't have any students assigned to you yet. Students will be allocated through the matching system.
          </p>
          <div className="bg-primary-50 border border-primary-200 rounded-lg p-4 max-w-md mx-auto">
            <p className="text-sm text-primary-800">
              Make sure your supervisor profile is complete and you're accepting students to participate in the allocation process.
            </p>
          </div>
        </div>
      )}
    </div>
  );
});

export default MySupervisorStudents;