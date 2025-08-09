import { observer } from 'mobx-react-lite';
import { useEffect, useState } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  User,
  Award,
  Target,
  Mail,
  Github,
  Linkedin
} from 'lucide-react';
import studentStore from '../stores/studentStore.js';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const BrowseStudents = observer(() => {
  const { students, loading, getAllStudents, pagination } = studentStore;
  const [searchTerm, setSearchTerm] = useState('');
  const [yearFilter, setYearFilter] = useState('');

  useEffect(() => {
    loadStudents();
  }, []);

  const loadStudents = (params = {}) => {
    getAllStudents({
      search: searchTerm,
      yearOfStudy: yearFilter,
      ...params
    });
  };

  const handleSearch = () => {
    loadStudents({ page: 1 });
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900">Browse Students</h1>
        <p className="mt-1 text-sm sm:text-base text-gray-600">
          View student profiles and their skills
        </p>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search students..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              className="input-primary pl-10 w-full"
            />
          </div>
          <select
            value={yearFilter}
            onChange={(e) => setYearFilter(e.target.value)}
            className="input-primary w-full"
          >
            <option value="">All Years</option>
            <option value="1">Year 1</option>
            <option value="2">Year 2</option>
            <option value="3">Year 3</option>
            <option value="4">Year 4</option>
            <option value="5">Year 5</option>
            <option value="6">Year 6</option>
          </select>
          <div></div>
          <button
            onClick={handleSearch}
            className="btn-primary w-full"
          >
            <Filter className="w-4 h-4 mr-2" />
            Search
          </button>
        </div>
      </div>

      {/* Students Grid */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <LoadingSpinner size="large" text="Loading students..." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {students.map((student) => (
            <div key={student.id} className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-200 p-4 sm:p-6">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-primary-100 rounded-full flex items-center justify-center">
                    <User className="w-5 h-5 sm:w-6 sm:h-6 text-primary-600" />
                  </div>
                  <div className="ml-3">
                    <h3 className="text-sm sm:text-base font-semibold text-gray-900">
                      {student.users?.full_name}
                    </h3>
                    <p className="text-xs sm:text-sm text-gray-600">{student.student_number}</p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="px-2 py-1 bg-primary-100 text-primary-800 rounded-full text-xs font-medium">
                    Year {student.year_of_study}
                  </span>
                  {student.gpa && (
                    <p className="text-xs text-gray-500 mt-1">GPA: {student.gpa}</p>
                  )}
                </div>
              </div>

              {student.bio && (
                <p className="text-xs sm:text-sm text-gray-700 mb-4 line-clamp-3">
                  {student.bio}
                </p>
              )}

              {/* Skills */}
              {student.skills?.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs sm:text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Award className="w-4 h-4 mr-1" />
                    Skills
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {student.skills.slice(0, 3).map((skill, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-primary-100 text-primary-800 rounded text-xs"
                      >
                        {skill}
                      </span>
                    ))}
                    {student.skills.length > 3 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        +{student.skills.length - 3} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Research Interests */}
              {student.research_interests?.length > 0 && (
                <div className="mb-4">
                  <h4 className="text-xs sm:text-sm font-medium text-gray-700 mb-2 flex items-center">
                    <Target className="w-4 h-4 mr-1" />
                    Research Interests
                  </h4>
                  <div className="flex flex-wrap gap-1">
                    {student.research_interests.slice(0, 2).map((interest, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-secondary-100 text-secondary-800 rounded text-xs"
                      >
                        {interest}
                      </span>
                    ))}
                    {student.research_interests.length > 2 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        +{student.research_interests.length - 2} more
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Allocation Status */}
              <div className="mb-4">
                <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                  student.allocations?.length > 0 && student.allocations[0].status === 'matched'
                    ? 'bg-success-100 text-success-800'
                    : 'bg-warning-100 text-warning-800'
                }`}>
                  {student.allocations?.length > 0 && student.allocations[0].status === 'matched'
                    ? 'Allocated'
                    : 'Available'
                  }
                </span>
              </div>

              {/* Contact Links */}
              <div className="pt-4 border-t flex space-x-3">
                <a
                  href={`mailto:${student.users?.email}`}
                  className="inline-flex items-center text-xs sm:text-sm text-primary-600 hover:text-primary-800 transition-colors duration-200"
                >
                  <Mail className="w-4 h-4 mr-1" />
                  Email
                </a>
                {student.github_url && (
                  <a
                    href={student.github_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center text-xs sm:text-sm text-gray-600 hover:text-gray-800 transition-colors duration-200"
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
                    className="inline-flex items-center text-xs sm:text-sm text-blue-600 hover:text-blue-800 transition-colors duration-200"
                  >
                    <Linkedin className="w-4 h-4 mr-1" />
                    LinkedIn
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {students.length === 0 && !loading && (
        <div className="text-center py-12">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No Students Found</h3>
          <p className="text-gray-600">
            {searchTerm || yearFilter 
              ? 'Try adjusting your search criteria'
              : 'No students are currently registered'
            }
          </p>
        </div>
      )}

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex justify-center">
          <div className="flex space-x-2">
            <button
              onClick={() => loadStudents({ page: pagination.page - 1 })}
              disabled={pagination.page === 1}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <span className="px-3 py-2 text-sm text-gray-700">
              Page {pagination.page} of {pagination.totalPages}
            </span>
            <button
              onClick={() => loadStudents({ page: pagination.page + 1 })}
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

export default BrowseStudents;