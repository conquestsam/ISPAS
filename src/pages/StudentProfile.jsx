import { observer } from 'mobx-react-lite';
import { useEffect } from 'react';
import { User, Edit, Award, Target, Users, Github, Linkedin, Mail } from 'lucide-react';
import authStore from '../stores/authStore.js';
import studentStore from '../stores/studentStore.js';
import StudentProfileForm from '../components/StudentProfileForm.jsx';
import LoadingSpinner from '../components/LoadingSpinner.jsx';

const StudentProfile = observer(() => {
  const { user } = authStore;
  const { profile, loading, getProfile } = studentStore;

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
          <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Your Profile</h2>
          <p className="text-gray-600 mb-6">
            Create your student profile to participate in project allocation
          </p>
        </div>
        <StudentProfileForm />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Profile Header */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center">
            <div className="w-16 h-16 bg-primary-100 rounded-full flex items-center justify-center">
              <User className="w-8 h-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <h1 className="text-2xl font-bold text-gray-900">{user?.fullName}</h1>
              <p className="text-gray-600">{profile.student_number}</p>
              <p className="text-sm text-gray-500">Year {profile.year_of_study} Student</p>
            </div>
          </div>
          <button
            onClick={() => window.location.hash = '#edit'}
            className="btn-secondary"
          >
            <Edit className="w-4 h-4 mr-2" />
            Edit Profile
          </button>
        </div>

        {profile.bio && (
          <div className="mt-6 pt-6 border-t">
            <p className="text-gray-700">{profile.bio}</p>
          </div>
        )}

        {/* Contact Links */}
        <div className="mt-6 flex space-x-4">
          <a
            href={`mailto:${user?.email}`}
            className="inline-flex items-center text-gray-600 hover:text-primary-600"
          >
            <Mail className="w-4 h-4 mr-2" />
            Email
          </a>
          {profile.linkedin_url && (
            <a
              href={profile.linkedin_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-gray-600 hover:text-primary-600"
            >
              <Linkedin className="w-4 h-4 mr-2" />
              LinkedIn
            </a>
          )}
          {profile.github_url && (
            <a
              href={profile.github_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center text-gray-600 hover:text-primary-600"
            >
              <Github className="w-4 h-4 mr-2" />
              GitHub
            </a>
          )}
        </div>
      </div>

      {/* Profile Details */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Academic Information */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Award className="w-5 h-5 text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Academic Information</h2>
          </div>
          <div className="space-y-3">
            <div>
              <span className="text-sm font-medium text-gray-500">Student Number:</span>
              <p className="text-gray-900">{profile.student_number}</p>
            </div>
            <div>
              <span className="text-sm font-medium text-gray-500">Year of Study:</span>
              <p className="text-gray-900">Year {profile.year_of_study}</p>
            </div>
            {profile.gpa && (
              <div>
                <span className="text-sm font-medium text-gray-500">GPA:</span>
                <p className="text-gray-900">{profile.gpa}</p>
              </div>
            )}
          </div>
        </div>

        {/* Skills */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Target className="w-5 h-5 text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Skills & Technologies</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.skills?.length > 0 ? (
              profile.skills.map((skill, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-primary-100 text-primary-800 rounded-full text-sm"
                >
                  {skill}
                </span>
              ))
            ) : (
              <p className="text-gray-500">No skills added yet</p>
            )}
          </div>
        </div>

        {/* Research Interests */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Users className="w-5 h-5 text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Research Interests</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.research_interests?.length > 0 ? (
              profile.research_interests.map((interest, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-secondary-100 text-secondary-800 rounded-full text-sm"
                >
                  {interest}
                </span>
              ))
            ) : (
              <p className="text-gray-500">No research interests added yet</p>
            )}
          </div>
        </div>

        {/* Project Preferences */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center mb-4">
            <Target className="w-5 h-5 text-primary-600 mr-2" />
            <h2 className="text-lg font-semibold text-gray-900">Project Preferences</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {profile.project_preferences?.length > 0 ? (
              profile.project_preferences.map((preference, index) => (
                <span
                  key={index}
                  className="px-3 py-1 bg-accent-100 text-accent-800 rounded-full text-sm"
                >
                  {preference}
                </span>
              ))
            ) : (
              <p className="text-gray-500">No project preferences added yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Edit Form (conditionally rendered) */}
      {window.location.hash === '#edit' && (
        <div className="mt-8">
          <StudentProfileForm />
        </div>
      )}
    </div>
  );
});

export default StudentProfile;