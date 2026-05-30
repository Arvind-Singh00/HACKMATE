import { useState, useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import Modal from '../ui/Modal';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Button from '../ui/Button';
import Badge from '../ui/Badge';
import { createTeam } from '../../api/teams';
import { getHackathons } from '../../api/hackathons';
import { SKILLS } from '../../utils/constants';
import { getSkillColor } from '../../utils/skillColors';
import toast from 'react-hot-toast';

export default function CreateTeamModal({ isOpen, onClose, defaultHackathonId = '' }) {
  const queryClient = useQueryClient();
  const [form, setForm] = useState({
    name: '',
    description: '',
    hackathon: '',
    requiredSkills: [],
    maxSize: 4,
  });
  const [hackathons, setHackathons] = useState([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [skillSearch, setSkillSearch] = useState('');

  useEffect(() => {
    if (isOpen) {
      fetchHackathons();
      setForm({ name: '', description: '', hackathon: defaultHackathonId, requiredSkills: [], maxSize: 4 });
    }
  }, [isOpen, defaultHackathonId]);

  const fetchHackathons = async () => {
    setLoading(true);
    try {
      const res = await getHackathons();
      setHackathons(res.data);
    } catch (err) {
      // Silently fail, dropdown will be empty
    } finally {
      setLoading(false);
    }
  };

  const toggleSkill = (skill) => {
    setForm((prev) => ({
      ...prev,
      requiredSkills: prev.requiredSkills.includes(skill)
        ? prev.requiredSkills.filter((s) => s !== skill)
        : [...prev.requiredSkills, skill],
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Team name is required');
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        hackathonId: form.hackathon || undefined
      };
      await createTeam(payload);
      toast.success('Team created successfully!');
      queryClient.invalidateQueries(['teams']);
      queryClient.invalidateQueries(['myTeams']);
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed to create team');
    } finally {
      setSubmitting(false);
    }
  };

  const filteredSkills = SKILLS.filter(
    (s) =>
      s.toLowerCase().includes(skillSearch.toLowerCase()) &&
      !form.requiredSkills.includes(s)
  );

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Create a Team">
      <form onSubmit={handleSubmit} className="space-y-4">
        <Input
          label="Team Name"
          placeholder="e.g. Code Crushers"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />

        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-dark-300">Description</label>
          <textarea
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Brief description of your team goals..."
            rows={3}
            className="w-full bg-dark-800/60 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-dark-100 placeholder:text-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500/50 transition-all duration-200 backdrop-blur-sm resize-none"
          />
        </div>

        <Select
          label="Target Hackathon"
          value={form.hackathon}
          onChange={(e) => setForm({ ...form, hackathon: e.target.value })}
          options={hackathons.map((h) => ({ value: h._id, label: h.title }))}
        />

        {/* Required Skills Multi-select */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-dark-300">Required Skills</label>

          {/* Selected skills */}
          {form.requiredSkills.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mb-2">
              {form.requiredSkills.map((skill) => (
                <button
                  key={skill}
                  type="button"
                  onClick={() => toggleSkill(skill)}
                  className={`inline-flex items-center gap-1 px-2.5 py-0.5 text-xs font-medium rounded-full border cursor-pointer hover:opacity-75 transition-opacity ${getSkillColor(skill)}`}
                >
                  {skill} ×
                </button>
              ))}
            </div>
          )}

          {/* Search */}
          <input
            type="text"
            placeholder="Search skills..."
            value={skillSearch}
            onChange={(e) => setSkillSearch(e.target.value)}
            className="w-full bg-dark-800/60 border border-dark-700 rounded-xl px-4 py-2 text-sm text-dark-100 placeholder:text-dark-500 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500/50 transition-all"
          />

          {/* Skill options */}
          {skillSearch && (
            <div className="max-h-32 overflow-y-auto rounded-lg bg-dark-800/80 border border-dark-700 p-1.5">
              {filteredSkills.length === 0 ? (
                <p className="text-xs text-dark-500 px-2 py-1">No skills found</p>
              ) : (
                filteredSkills.slice(0, 10).map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => { toggleSkill(skill); setSkillSearch(''); }}
                    className="w-full text-left px-3 py-1.5 text-sm text-dark-300 hover:text-dark-100 hover:bg-dark-700/50 rounded-md transition-colors"
                  >
                    {skill}
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Max Size */}
        <div className="space-y-1.5">
          <label className="block text-sm font-medium text-dark-300">Max Team Size</label>
          <input
            type="number"
            min={2}
            max={10}
            value={form.maxSize}
            onChange={(e) => setForm({ ...form, maxSize: parseInt(e.target.value) || 4 })}
            className="w-24 bg-dark-800/60 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-dark-100 focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500/50 transition-all"
          />
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="md"
            className="w-full"
            loading={submitting}
          >
            Create Team
          </Button>
        </div>
      </form>
    </Modal>
  );
}
