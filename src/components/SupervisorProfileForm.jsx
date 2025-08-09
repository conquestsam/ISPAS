import { observer } from 'mobx-react-lite';
import { useState, useEffect } from 'react';
import { 
  UserCheck, 
  Building, 
  Users, 
  Award, 
  Target, 
  MapPin,
  Clock,
  Save,
  Plus,
  X
} from 'lucide-react';
import supervisorStore from '../stores/supervisorStore.js';
import LoadingSpinner from './LoadingSpinner.jsx';
import toast from 'react-hot-toast';

const SupervisorProfileForm = observer(() => {
  const { profile, createProfile, updateProfile, loading } = supervisorStore;
  
  const [formData, setFormData] = useState({
    employeeId: '',
    department: '',
    position: '',
    maxStudents: 3,
    expertise: [],
    researchAreas: [],
    availableProjects: [],
    bio: '',
    officeLocation: '',
    contactHours: '',
    isAccepting: true
  });

  const [newExpertise, setNewExpertise] = useState('');
  const [newResearchArea, setNewResearchArea] = useState('');
  const [newProject, setNewProject] = useState('');

  useEffect(() => {
    if (profile) {
      setFormData({
        employeeId: profile.employee_id || '',
        department: profile.department || '',
        position: profile.position || '',
        maxStudents: profile.max_students || 3,
        expertise: profile.expertise || [],
        researchAreas: profile.research_areas || [],
        availableProjects: profile.available_projects || [],
        bio: profile.bio || '',
        officeLocation: profile.office_location || '',
        contactHours: profile.contact_hours || '',
        isAccepting: profile.is_accepting !== undefined ? profile.is_accepting : true
      });
    }
  }, [profile]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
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
      <label className="block text-sm font-medium text-gray-700 mb-2">{label}</label>
      <div className="flex flex-wrap gap-2 mb-2">
        {items.map((item, index) => (
          <span
            key={index}
            className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-secondary-100 text-secondary-800"
          >
            {item}
            <button
              type="button"
              onClick={() => onRemove(index)}
              className="ml-2 text-secondary-600 hover:text-secondary-800"
            >
              <X className="w-3 h-3" />
            </button>
          </span>
        ))}
      </div>
      <div className="flex gap-2">
        <input
          type="text"
          value={newItem}
          onChange={(e) => setNewItem(e.target.value)}
          placeholder={placeholder}
          className="flex-1 input-primary"
          onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), onAdd())}
        />
        <button
          type="button"
          onClick={onAdd}
          className="px-3 py-2 bg-secondary-600 text-white rounded-md hover:bg-secondary-700"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  const departments = [
    'Computer Science',
    'Software Engineering',
    'Information Technology',
    'Data Science',
    'Cybersecurity',
    'Artificial Intelligence',
    'Engineering',
    'Mathematics',
    'Physics',
    'Other'
  ];

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center mb-6">
          <UserCheck className="w-6 h-6 text-secondary-600 mr-3" />
          <h2 className="text-2xl font-bold text-gray-900">
            {profile ? 'Update Profile' : 'Create Supervisor Profile'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Basic Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Employee ID *
              </label>
              <input
                type="text"
                name="employeeId"
                value={formData.employeeId}
                onChange={handleInputChange}
                required
                disabled={!!profile}
                className="input-primary"
                placeholder="e.g., EMP2024001"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Department *
              </label>
              <select
                name="department"
                value={formData.department}
                onChange={handleInputChange}
                required
                className="input-primary"
              >
                <option value="">Select Department</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Position
              </label>
              <input
                type="text"
                name="position"
                value={formData.position}
                onChange={handleInputChange}
                className="input-primary"
                placeholder="e.g., Associate Professor, Senior Lecturer"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Maximum Students *
              </label>
              <input
                type="number"
                name="maxStudents"
                value={formData.maxStudents}
                onChange={handleInputChange}
                required
                min="1"
                max="10"
                className="input-primary"
              />
            </div>
          </div>

          {/* Expertise */}
          <TagInput
            label="Areas of Expertise"
            items={formData.expertise}
            newItem={newExpertise}
            setNewItem={setNewExpertise}
            onAdd={() => addItem('expertise', newExpertise, setNewExpertise)}
            onRemove={(index) => removeItem('expertise', index)}
            placeholder="e.g., Machine Learning, Web Development"
          />

          {/* Research Areas */}
          <TagInput
            label="Research Areas"
            items={formData.researchAreas}
            newItem={newResearchArea}
            setNewItem={setNewResearchArea}
            onAdd={() => addItem('researchAreas', newResearchArea, setNewResearchArea)}
            onRemove={(index) => removeItem('researchAreas', index)}
            placeholder="e.g., Natural Language Processing, Computer Vision"
          />

          {/* Available Projects */}
          <TagInput
            label="Available Projects"
            items={formData.availableProjects}
            newItem={newProject}
            setNewItem={setNewProject}
            onAdd={() => addItem('availableProjects', newProject, setNewProject)}
            onRemove={(index) => removeItem('availableProjects', index)}
            placeholder="e.g., AI Chatbot Development, Data Analytics Platform"
          />

          {/* Bio */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Bio
            </label>
            <textarea
              name="bio"
              value={formData.bio}
              onChange={handleInputChange}
              rows={4}
              className="input-primary"
              placeholder="Tell students about your background, research interests, and supervision style..."
            />
          </div>

          {/* Contact Information */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Office Location
              </label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  name="officeLocation"
                  value={formData.officeLocation}
                  onChange={handleInputChange}
                  className="input-primary pl-10"
                  placeholder="e.g., Building A, Room 301"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Contact Hours
              </label>
              <div className="relative">
                <Clock className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  name="contactHours"
                  value={formData.contactHours}
                  onChange={handleInputChange}
                  className="input-primary pl-10"
                  placeholder="e.g., Mon-Fri 9:00-17:00"
                />
              </div>
            </div>
          </div>

          {/* Accepting Students */}
          <div className="flex items-center">
            <input
              type="checkbox"
              name="isAccepting"
              checked={formData.isAccepting}
              onChange={handleInputChange}
              className="w-4 h-4 text-secondary-600 rounded focus:ring-secondary-500"
            />
            <label className="ml-2 text-sm font-medium text-gray-700">
              Currently accepting new students
            </label>
          </div>

          {/* Submit Button */}
          <div className="flex justify-end pt-6 border-t">
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center px-6 py-3 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-secondary-600 hover:bg-secondary-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-secondary-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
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

export default SupervisorProfileForm;