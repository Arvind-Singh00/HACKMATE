import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthStore from '@/store/authStore';
import { updateProfile } from '@/api/users';
import { SKILLS, ROLES, EXPERIENCE_LEVELS, HACKATHON_TYPES, LOOKING_FOR, COLLEGES } from '@/utils/constants';
import PageWrapper from '@/components/layout/PageWrapper';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';

export default function ProfileEdit() {
  const { user, updateUser } = useAuthStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    college: '', yearOfStudy: 1, role: '', experienceLevel: '',
    skills: [], bio: '', github: '', linkedin: '',
    availability: true, lookingFor: '', hackathonInterests: [],
    hackathonHistory: []
  });

  useEffect(() => {
    if (user) {
      setFormData({
        college: user.college || '',
        yearOfStudy: user.yearOfStudy || 1,
        role: user.role || '',
        experienceLevel: user.experienceLevel || '',
        skills: user.skills || [],
        bio: user.bio || '',
        github: user.github || '',
        linkedin: user.linkedin || '',
        availability: user.availability ?? true,
        lookingFor: user.lookingFor || '',
        hackathonInterests: user.hackathonInterests || [],
        hackathonHistory: user.hackathonHistory || []
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updateProfile(formData);
      updateUser(res.data);
      toast.success('Profile updated successfully');
      navigate(`/profile/${user._id}`);
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const toggleArrayItem = (key, value) => {
    setFormData(prev => ({
      ...prev,
      [key]: prev[key].includes(value)
        ? prev[key].filter(i => i !== value)
        : [...prev[key], value]
    }));
  };

  return (
    <PageWrapper>
      <Card className="max-w-2xl mx-auto p-8">
        <h1 className="text-2xl font-bold mb-6">Edit Profile</h1>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select 
              label="College"
              options={COLLEGES.map(c => ({value: c, label: c}))}
              value={formData.college}
              onChange={e => setFormData({...formData, college: e.target.value})}
            />
            <Select 
              label="Year of Study"
              options={[1,2,3,4,5].map(y => ({value: y, label: `Year ${y}`}))}
              value={formData.yearOfStudy}
              onChange={e => setFormData({...formData, yearOfStudy: Number(e.target.value)})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select 
              label="Role"
              options={ROLES.map(r => ({value: r, label: r}))}
              value={formData.role}
              onChange={e => setFormData({...formData, role: e.target.value})}
            />
            <Select 
              label="Experience Level"
              options={EXPERIENCE_LEVELS.map(e => ({value: e, label: e}))}
              value={formData.experienceLevel}
              onChange={e => setFormData({...formData, experienceLevel: e.target.value})}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-dark-300">Availability</label>
            <div className="flex items-center gap-3">
              <input 
                type="checkbox" 
                id="avail"
                checked={formData.availability}
                onChange={e => setFormData({...formData, availability: e.target.checked})}
                className="w-5 h-5 rounded border-dark-600 bg-dark-800 accent-primary-500 cursor-pointer"
              />
              <label htmlFor="avail" className="text-dark-100 cursor-pointer">I am open to joining teams</label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-dark-300">Skills</label>
            <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-3 border border-dark-700 rounded-xl bg-dark-900/50 custom-scrollbar">
              {SKILLS.map(skill => (
                <div 
                  key={skill}
                  onClick={() => toggleArrayItem('skills', skill)}
                  className={`px-3 py-1 rounded-full text-sm cursor-pointer transition-colors ${
                    formData.skills.includes(skill)
                      ? 'bg-primary-600 text-white'
                      : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                  }`}
                >
                  {skill}
                </div>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2 text-dark-300">Bio</label>
            <textarea
              className="w-full bg-dark-900 border border-dark-700 rounded-xl p-3 text-dark-50 focus:border-primary-500 outline-none"
              rows="3"
              maxLength={150}
              value={formData.bio}
              onChange={e => setFormData({...formData, bio: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input 
              label="GitHub URL"
              value={formData.github}
              onChange={e => setFormData({...formData, github: e.target.value})}
            />
            <Input 
              label="LinkedIn URL"
              value={formData.linkedin}
              onChange={e => setFormData({...formData, linkedin: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Select 
              label="Looking For"
              options={LOOKING_FOR.map(l => ({value: l, label: l}))}
              value={formData.lookingFor}
              onChange={e => setFormData({...formData, lookingFor: e.target.value})}
            />
            <div>
              <label className="block text-sm font-medium mb-2 text-dark-300">Hackathon Interests</label>
              <div className="flex flex-wrap gap-2">
                {HACKATHON_TYPES.map(type => (
                  <div 
                    key={type}
                    onClick={() => toggleArrayItem('hackathonInterests', type)}
                    className={`px-2 py-1 text-xs rounded border cursor-pointer transition-colors ${
                      formData.hackathonInterests.includes(type)
                        ? 'border-accent-500 bg-accent-500/20 text-accent-200'
                        : 'border-dark-700 bg-dark-800 text-dark-400'
                    }`}
                  >
                    {type}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="block text-sm font-medium text-dark-300">Hackathon History</label>
              <Button 
                type="button" 
                variant="outline" 
                size="sm"
                onClick={() => setFormData(prev => ({
                  ...prev,
                  hackathonHistory: [...prev.hackathonHistory, { hackathonName: '', teamName: '', result: '' }]
                }))}
              >
                + Add Entry
              </Button>
            </div>
            <div className="space-y-3">
              {formData.hackathonHistory.map((entry, idx) => (
                <div key={idx} className="p-4 bg-dark-900 border border-dark-700 rounded-xl space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-dark-400 font-medium">Entry {idx + 1}</span>
                    <button 
                      type="button"
                      onClick={() => setFormData(prev => ({
                        ...prev,
                        hackathonHistory: prev.hackathonHistory.filter((_, i) => i !== idx)
                      }))}
                      className="text-xs text-red-400 hover:text-red-300"
                    >Remove</button>
                  </div>
                  <Input 
                    placeholder="Hackathon name (e.g. SIH 2024)"
                    value={entry.hackathonName}
                    onChange={e => {
                      const updated = [...formData.hackathonHistory];
                      updated[idx] = { ...updated[idx], hackathonName: e.target.value };
                      setFormData(prev => ({ ...prev, hackathonHistory: updated }));
                    }}
                  />
                  <div className="grid grid-cols-2 gap-3">
                    <Input 
                      placeholder="Team name"
                      value={entry.teamName}
                      onChange={e => {
                        const updated = [...formData.hackathonHistory];
                        updated[idx] = { ...updated[idx], teamName: e.target.value };
                        setFormData(prev => ({ ...prev, hackathonHistory: updated }));
                      }}
                    />
                    <Select 
                      options={[
                        { value: '', label: 'No result' },
                        { value: 'Winner', label: 'Winner 🏆' },
                        { value: 'Finalist', label: 'Finalist 🥈' },
                        { value: 'Participant', label: 'Participant' }
                      ]}
                      value={entry.result}
                      onChange={e => {
                        const updated = [...formData.hackathonHistory];
                        updated[idx] = { ...updated[idx], result: e.target.value };
                        setFormData(prev => ({ ...prev, hackathonHistory: updated }));
                      }}
                    />
                  </div>
                </div>
              ))}
              {formData.hackathonHistory.length === 0 && (
                <p className="text-sm text-dark-500 text-center py-4">No hackathon history added yet. Click "+ Add Entry" to start.</p>
              )}
            </div>
          </div>

          <div className="flex gap-4 pt-4 border-t border-white/[0.05]">
            <Button type="button" variant="outline" className="flex-1" onClick={() => navigate(-1)}>Cancel</Button>
            <Button type="submit" variant="primary" className="flex-1" disabled={loading}>
              {loading ? 'Saving...' : 'Save Changes'}
            </Button>
          </div>
        </form>
      </Card>
    </PageWrapper>
  );
}
