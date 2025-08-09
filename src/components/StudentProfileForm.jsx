import { observer } from 'mobx-react-lite';
import { useState, useEffect } from 'react';
import { 
  User, 
  BookOpen, 
  Award, 
  Target, 
  Users, 
  Github, 
  Linkedin,
  Save,
  Plus,
  X
} from 'lucide-react';
import studentStore from '../stores/studentStore.js';
import supervisorStore from '../stores/supervisorStore.js';
import LoadingSpinner from './LoadingSpinner.jsx';
import toast from 'react-hot-toast';

const StudentProfileForm = observer(() => {
  const { profile, createProfile, updateProfile, loading } = studentStore;
  const { supervisors, getAllSupervisors } = supervisorStore;
  
  const [formData, setFormData] = useState({
    studentNumber: '',
    yearOfStudy: 1,
    gpa: '',
    skills: [],
    researchInterests: [],
    projectPreferences: [],
    preferredSupervisorIds: [],
    bio: '',
    linkedinUrl: '',
    githubUrl: ''
  });

  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [newPreference, setNewPreference] = useState('');

  useEffect(() => {
    getAllSupervisors();
    
    if (profile) {
      setFormData({
        studentNumber: profile.student_number || '',
        yearOfStudy: profile.year_of_study || 1,
        gpa: profile.gpa || '',
        skills: profile.skills || [],
        researchInterests: profile.research_interests || [],
        projectPreferences: profile.project_preferences || [],
        preferredSupervisorIds: profile.preferred_supervisor_ids || [],
        bio: profile.bio || '',
        linkedinUrl: profile.linkedin_url || '',
        githubUrl: profile.github_url || ''
      });
    }
  }, [profile]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const addItem = (field, value, setter) => {
    if (value.trim()) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field], value.trim()]
      }));
      setter('');
    }
  };

  const removeItem = (field, index) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter((_, i) => i !== index)
    }));
  };

  const handleSupervisorToggle = (supervisorId) => {
    setFormData(prev => ({
      ...prev,
      preferredSupervisorIds: prev.preferredSupervisorIds.includes(supervisorId)
        ? prev.preferredSupervisorIds.filter(id => id !== supervisorId)
        : [...prev.preferredSupervisorIds, supervisorId]
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      if (profile) {
        await updateProfile(formData);
        toast.success('Profile updated successfully!');
      } else {
        await createProfile(formData);
        toast.success('Profile created successfully!');
      }
    } catch (error) {
      toast.error('Failed to save profile');
    }
  };

  const TagInput = ({ label, items, newItem, setNewItem, onAdd, onRemove, placeholder }) => (
    <div>
      <label className="block text-sm sm:text-base font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex flex-wrap gap-2 mb-2">
        {items.map((item, index) => (
          <span
            key={index}
            className="inline-flex items-center px-2 sm:px-3 py-1 rounded-full text-xs sm:text-sm bg-primary-100 text-primary-800"
          >
            {item}
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="ml-1 sm:ml-2 text-primary-600 hover:text-primary-800 transition-colors duration-200"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder={placeholder}
          className="flex-1 input-primary w-full"
          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), onAdd())}
        />
        <button
          type="button"
          onClick={onAdd}
          className="px-3 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 transition-colors duration-200 w-full sm:w-auto"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="max-w-4xl mx-auto w-full">
      <div className="bg-white rounded-lg shadow-md p-4 sm:p-6">
        <div className="flex items-center mb-6">
          <User className="w-6 h-6 text-primary-600 mr-3" />
          <h2 className="text-xl sm:text-2xl font-bold text-gray-900">
            {profile ? 'Update Profile' : 'Create Student Profile'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1">
                Student Number *
              </label>
              <input
                type="text"
                name="studentNumber"
                value={formData.studentNumber}
                onChange={handleInputChange}
                required
                disabled={!!profile}
                className="input-primary w-full"
                placeholder="e.g., ST2024001"
              />
            </div>

            <div>
              <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1">
                Year of Study *
              </label>
              <select
                name="yearOfStudy"
                value={formData.yearOfStudy}
                onChange={handleInputChange}
                required
                className="input-primary w-full"
              >
                {[1, 2, 3, 4, 5, 6].map(year => (
                  <option key={year} value={year}>Year {year}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1">
                GPA (Optional)
              </label>
              <input
                type="number"
                name="gpa"
                value={formData.gpa}
                onChange={handleInputChange}
                step="0.01"
                min="0"
                max="4"
                className="input-primary w-full"
                placeholder="e.g., 3.75"
              />
            </div>
          </div>

          {/* Skills */}
          <TagInput
            label="Skills & Technologies"
            items={formData.skills}
            newItem={newSkill}
            setNewItem={setNewSkill}
            onAdd={() => addItem('skills', newSkill, setNewSkill)}
            onRemove={(index) => removeItem('skills', index)}
            placeholder="e.g., JavaScript, Python, Machine Learning"
          />

          {/* Research Interests */}
          <TagInput
            label="Research Interests"
            items={formData.researchInterests}
            newItem={newInterest}
            setNewItem={setNewInterest}
            onAdd={() => addItem('researchInterests', newInterest, setNewInterest)}
            onRemove={(index) => removeItem('researchInterests', index)}
            placeholder="e.g., Artificial Intelligence, Data Science"
          />

          {/* Project Preferences */}
          <TagInput
            label="Project Preferences"
            items={formData.projectPreferences}
            newItem={newPreference}
            setNewItem={setNewPreference}
            onAdd={() => addItem('projectPreferences', newPreference, setNewPreference)}
            onRemove={(index) => removeItem('projectPreferences', index)}
            placeholder="e.g., Web Development, Mobile Apps"
          />

          {/* Bio */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1">
              Bio
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              rows={4}
              className="input-primary w-full resize-none"
              placeholder="Tell us about yourself, your goals, and what you're passionate about..."
            />
          </div>

          {/* Social Links */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            <div>
              <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1">
                LinkedIn URL
              </label>
              <div className="relative">
                <Linkedin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="url"
                  name="linkedinUrl"
                  value={formData.linkedinUrl}
                  onChange={handleInputChange}
                  className="input-primary pl-10 w-full"
                  placeholder="https://linkedin.com/in/yourprofile"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm sm:text-base font-medium text-gray-700 mb-1">
                GitHub URL
              </label>
              <div className="relative">
                <Github className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="url"
                  name="githubUrl"
                  value={formData.githubUrl}
                  onChange={handleInputChange}
                  className="input-primary pl-10 w-full"
                  placeholder="https://github.com/yourusername"
                />
              </div>
            </div>
          </div>

          {/* Preferred Supervisors */}
          <div>
            <label className="block text-sm sm:text-base font-medium text-gray-700 mb-3">
              Preferred Supervisors (Optional)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-3">
              {supervisors.map(supervisor => (
                <div
                  key={supervisor.id}
                  className={`p-3 border rounded-lg cursor-pointer transition-colors duration-200 ${
                    formData.preferredSupervisorIds.includes(supervisor.id)
                      ? 'border-primary-500 bg-primary-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                  onClick={() => handleSupervisorToggle(supervisor.id)}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h4 className="text-sm sm:text-base font-medium text-gray-900">
                        {supervisor.users?.full_name}
                      </h4>
                      <p className="text-xs sm:text-sm text-gray-600">{supervisor.department}</p>
                      <p className="text-xs text-gray-500">
                        {supervisor.current_students}/{supervisor.max_students} students
                      </p>
                    </div>
                    <input
                      type="checkbox"
                      checked={formData.preferredSupervisorIds.includes(supervisor.id)}
                      onChange={() => {}}
                      className="w-4 h-4 text-primary-600"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-6 border-t">
            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full sm:w-auto"
            >
              {loading ? (
                <LoadingSpinner size="small" text="" />
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  {profile ? 'Update Profile' : 'Create Profile'}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
});

export default StudentProfileForm;