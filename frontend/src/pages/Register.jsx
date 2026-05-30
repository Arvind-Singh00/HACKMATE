import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import toast from 'react-hot-toast';
import useAuthStore from '@/store/authStore';
import { registerUser } from '@/api/auth';
import { step1Schema, step2Schema, step3Schema } from '@/schemas/registerSchema';
import { SKILLS, ROLES, EXPERIENCE_LEVELS, HACKATHON_TYPES, LOOKING_FOR, COLLEGES } from '@/utils/constants';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Card from '@/components/ui/Card';
import Select from '@/components/ui/Select';
import ProgressBar from '@/components/ui/ProgressBar';

export default function Register() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    accountType: 'hacker', name: '', email: '', password: '', college: '', yearOfStudy: 1,
    skills: [], role: '', experienceLevel: '',
    hackathonInterests: [], lookingFor: '', bio: '', github: '', linkedin: ''
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  
  const { setAuth } = useAuthStore();
  const navigate = useNavigate();

  const handleOrganizerSubmit = async () => {
    try {
      const res = await registerUser({
        name: formData.name, email: formData.email, password: formData.password, accountType: 'organizer'
      });
      setAuth(res.data.user, res.data.token);
      toast.success('Organizer Account created!');
      navigate('/organizer/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Registration failed');
    }
  };

  const handleNext = () => {
    try {
      if (step === 1) {
        if (formData.accountType === 'organizer') {
          // Skip college and yearOfStudy validation for organizers
          if (!formData.name || formData.name.length < 2) throw { errors: [{ path: ['name'], message: 'Name must be at least 2 characters' }] };
          if (!formData.email || !/^\S+@\S+\.\S+$/.test(formData.email)) throw { errors: [{ path: ['email'], message: 'Invalid email address' }] };
          if (!formData.password || formData.password.length < 6) throw { errors: [{ path: ['password'], message: 'Password must be at least 6 characters' }] };
        } else {
          step1Schema.parse(formData);
        }
      }
      if (step === 2) step2Schema.parse(formData);
      setErrors({});
      if (step === 1 && formData.accountType === 'organizer') {
        handleOrganizerSubmit();
      } else {
        setStep(s => s + 1);
      }
    } catch (err) {
      if (err.errors) {
        const formattedErrors = {};
        err.errors.forEach(e => { formattedErrors[e.path[0]] = e.message; });
        setErrors(formattedErrors);
      }
    }
  };

  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = async () => {
    try {
      step3Schema.parse(formData);
      setErrors({});
      setLoading(true);
      const res = await registerUser(formData);
      setAuth(res.data.user, res.data.token);
      toast.success('Account created successfully!');
      navigate('/dashboard');
    } catch (err) {
      if (err.errors) {
        const formattedErrors = {};
        err.errors.forEach(e => { formattedErrors[e.path[0]] = e.message; });
        setErrors(formattedErrors);
      } else {
        toast.error(err.response?.data?.msg || 'Registration failed');
      }
      setLoading(false);
    }
  };

  const toggleSkill = (skill) => {
    setFormData(prev => ({
      ...prev,
      skills: prev.skills.includes(skill) 
        ? prev.skills.filter(s => s !== skill)
        : [...prev.skills, skill]
    }));
  };

  const toggleInterest = (interest) => {
    setFormData(prev => ({
      ...prev,
      hackathonInterests: prev.hackathonInterests.includes(interest)
        ? prev.hackathonInterests.filter(i => i !== interest)
        : [...prev.hackathonInterests, interest]
    }));
  };

  return (
    <div className="min-h-[calc(100vh-80px)] flex py-12 px-4 justify-center">
      <Card className="w-full max-w-2xl p-8">
        <ProgressBar 
          currentStep={step} 
          totalSteps={3} 
          labels={['Basic Info', 'Skills & Role', 'Preferences']} 
          className="mb-8"
        />

        {step === 1 && (
          <div className="space-y-4 animate-fade-in">
            <h2 className="text-2xl font-bold mb-4">Basic Information</h2>
            <div className="flex gap-4 p-1 bg-dark-800 rounded-lg">
              <button 
                type="button" 
                onClick={() => setFormData({...formData, accountType: 'hacker'})}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${formData.accountType === 'hacker' ? 'bg-primary-500 text-white' : 'text-dark-300 hover:text-white'}`}
              >Hacker</button>
              <button 
                type="button" 
                onClick={() => setFormData({...formData, accountType: 'organizer'})}
                className={`flex-1 py-2 rounded-md text-sm font-medium transition-colors ${formData.accountType === 'organizer' ? 'bg-primary-500 text-white' : 'text-dark-300 hover:text-white'}`}
              >Organizer</button>
            </div>
            <Input 
              placeholder="Full Name" 
              value={formData.name}
              onChange={e => setFormData({...formData, name: e.target.value})}
              error={errors.name}
            />
            <Input 
              type="email" 
              placeholder="Email Address" 
              value={formData.email}
              onChange={e => setFormData({...formData, email: e.target.value})}
              error={errors.email}
            />
            <Input 
              type="password" 
              placeholder="Password" 
              value={formData.password}
              onChange={e => setFormData({...formData, password: e.target.value})}
              error={errors.password}
            />
            {formData.accountType === 'hacker' && (
              <>
                <Select 
                  options={COLLEGES.map(c => ({value: c, label: c}))} 
                  value={formData.college}
                  onChange={e => setFormData({...formData, college: e.target.value})}
                  label="College"
                  error={errors.college}
                />
                <Select 
                  options={[1,2,3,4,5].map(y => ({value: y, label: `Year ${y}`}))}
                  value={formData.yearOfStudy}
                  onChange={e => setFormData({...formData, yearOfStudy: Number(e.target.value)})}
                  label="Year of Study"
                  error={errors.yearOfStudy}
                />
              </>
            )}
            <Button onClick={handleNext} className="w-full mt-6">Continue</Button>
            <p className="text-center mt-4 text-sm text-dark-400">
              Already have an account? <Link to="/login" className="text-primary-400">Log in</Link>
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold mb-4">Skills & Role</h2>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-dark-300">Your Role</label>
              <Select 
                options={ROLES.map(r => ({value: r, label: r}))}
                value={formData.role}
                onChange={e => setFormData({...formData, role: e.target.value})}
                error={errors.role}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-dark-300">Experience Level</label>
              <div className="grid grid-cols-3 gap-3">
                {EXPERIENCE_LEVELS.map(level => (
                  <div 
                    key={level}
                    onClick={() => setFormData({...formData, experienceLevel: level})}
                    className={`p-3 rounded-xl border text-center cursor-pointer transition-all ${
                      formData.experienceLevel === level 
                        ? 'border-primary-500 bg-primary-500/10 text-primary-300' 
                        : 'border-dark-700 bg-dark-800 hover:border-dark-600 text-dark-300'
                    }`}
                  >
                    {level}
                  </div>
                ))}
              </div>
              {errors.experienceLevel && <p className="text-red-400 text-xs mt-1">{errors.experienceLevel}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-dark-300">Skills</label>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto p-2 border border-dark-700 rounded-xl bg-dark-900/50">
                {SKILLS.map(skill => (
                  <div 
                    key={skill}
                    onClick={() => toggleSkill(skill)}
                    className={`px-3 py-1 rounded-full text-sm cursor-pointer transition-all ${
                      formData.skills.includes(skill)
                        ? 'bg-primary-600 text-white'
                        : 'bg-dark-800 text-dark-300 hover:bg-dark-700'
                    }`}
                  >
                    {skill}
                  </div>
                ))}
              </div>
              {errors.skills && <p className="text-red-400 text-xs mt-1">{errors.skills}</p>}
            </div>

            <div className="flex gap-4 mt-6">
              <Button onClick={handleBack} variant="outline" className="flex-1">Back</Button>
              <Button onClick={handleNext} className="flex-1">Continue</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6 animate-fade-in">
            <h2 className="text-2xl font-bold mb-4">Preferences</h2>
            
            <div>
              <label className="block text-sm font-medium mb-2 text-dark-300">What are you looking for?</label>
              <Select 
                options={LOOKING_FOR.map(l => ({value: l, label: l}))}
                value={formData.lookingFor}
                onChange={e => setFormData({...formData, lookingFor: e.target.value})}
                error={errors.lookingFor}
              />
            </div>

            <div>
              <label className="block text-sm font-medium mb-2 text-dark-300">Hackathon Interests</label>
              <div className="flex flex-wrap gap-2">
                {HACKATHON_TYPES.map(type => (
                  <div 
                    key={type}
                    onClick={() => toggleInterest(type)}
                    className={`px-3 py-1 rounded-full text-sm cursor-pointer border ${
                      formData.hackathonInterests.includes(type)
                        ? 'border-primary-500 bg-primary-500/20 text-primary-200'
                        : 'border-dark-700 bg-dark-800 text-dark-400'
                    }`}
                  >
                    {type}
                  </div>
                ))}
              </div>
              {errors.hackathonInterests && <p className="text-red-400 text-xs mt-1">{errors.hackathonInterests}</p>}
            </div>

            <div className="space-y-4">
              <label className="block text-sm font-medium text-dark-300">Bio (Optional)</label>
              <textarea
                className="w-full bg-dark-900 border border-dark-700 rounded-xl p-3 text-dark-50 focus:border-primary-500 outline-none transition-colors"
                rows="3"
                placeholder="Tell us about yourself..."
                value={formData.bio}
                onChange={e => setFormData({...formData, bio: e.target.value})}
                maxLength={150}
              />
              <div className="grid grid-cols-2 gap-4">
                <Input 
                  placeholder="GitHub URL (Optional)" 
                  value={formData.github}
                  onChange={e => setFormData({...formData, github: e.target.value})}
                  error={errors.github}
                />
                <Input 
                  placeholder="LinkedIn URL (Optional)" 
                  value={formData.linkedin}
                  onChange={e => setFormData({...formData, linkedin: e.target.value})}
                  error={errors.linkedin}
                />
              </div>
            </div>

            <div className="flex gap-4 mt-6">
              <Button onClick={handleBack} variant="outline" className="flex-1" disabled={loading}>Back</Button>
              <Button onClick={handleSubmit} className="flex-1" disabled={loading}>
                {loading ? 'Creating...' : 'Create Account'}
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
