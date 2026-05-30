import React, { useState, useEffect } from 'react';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { createHackathon, updateHackathon } from '@/api/hackathons';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import { HACKATHON_TYPES } from '@/utils/constants';
import { X } from 'lucide-react';

export default function HackathonFormModal({ isOpen, onClose, initialData }) {
  const queryClient = useQueryClient();
  const isEditing = !!initialData;

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    websiteUrl: '',
    type: 'Online',
    registrationStart: '',
    registrationEnd: '',
    status: 'draft',
    teamSize: { min: 1, max: 4 }
  });

  useEffect(() => {
    if (initialData) {
      setFormData({
        title: initialData.title || '',
        description: initialData.description || '',
        websiteUrl: initialData.websiteUrl || '',
        type: initialData.type || 'online',
        registrationStart: initialData.registrationStart ? new Date(initialData.registrationStart).toISOString().slice(0, 16) : '',
        registrationEnd: initialData.registrationEnd ? new Date(initialData.registrationEnd).toISOString().slice(0, 16) : '',
        status: initialData.status || 'draft',
        teamSize: initialData.teamSize || { min: 1, max: 4 }
      });
    }
  }, [initialData]);

  const mutation = useMutation({
    mutationFn: (data) => isEditing ? updateHackathon(initialData._id, data) : createHackathon(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['my-hackathons'] });
      toast.success(`Hackathon ${isEditing ? 'updated' : 'created'} successfully!`);
      onClose();
    },
    onError: (err) => {
      toast.error(err.response?.data?.msg || `Failed to ${isEditing ? 'update' : 'create'} hackathon`);
    }
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    mutation.mutate(formData);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fade-in">
      <div className="bg-dark-900 border border-dark-700 rounded-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center p-6 border-b border-dark-700 sticky top-0 bg-dark-900 z-10">
          <h2 className="text-xl font-bold">{isEditing ? 'Edit Hackathon' : 'Create Hackathon'}</h2>
          <button onClick={onClose} className="p-2 hover:bg-dark-800 rounded-lg transition-colors text-dark-300">
            <X className="w-5 h-5" />
          </button>
        </div>
        
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <Input 
            label="Title" 
            placeholder="Hackathon Name"
            value={formData.title} 
            onChange={e => setFormData({...formData, title: e.target.value})} 
            required 
          />
          
          <div>
            <label className="block text-sm font-medium mb-2 text-dark-300">Description</label>
            <textarea
              className="w-full bg-dark-900 border border-dark-700 rounded-xl p-3 text-dark-50 focus:border-primary-500 outline-none transition-colors"
              rows="4"
              placeholder="Describe your hackathon..."
              value={formData.description}
              onChange={e => setFormData({...formData, description: e.target.value})}
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Website URL" 
              type="url"
              placeholder="https://..."
              value={formData.websiteUrl} 
              onChange={e => setFormData({...formData, websiteUrl: e.target.value})} 
            />
            
            <Select 
              label="Type"
              options={[{value: 'Online', label: 'Online'}, {value: 'In-Person', label: 'In-Person'}, {value: 'Hybrid', label: 'Hybrid'}]}
              value={formData.type}
              onChange={e => setFormData({...formData, type: e.target.value})}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input 
              label="Registration Start" 
              type="datetime-local"
              value={formData.registrationStart} 
              onChange={e => setFormData({...formData, registrationStart: e.target.value})} 
              required
            />
            <Input 
              label="Registration End" 
              type="datetime-local"
              value={formData.registrationEnd} 
              onChange={e => setFormData({...formData, registrationEnd: e.target.value})} 
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Min Team Size" 
                type="number"
                min="1"
                value={formData.teamSize.min} 
                onChange={e => setFormData({...formData, teamSize: { ...formData.teamSize, min: Number(e.target.value) }})} 
                required
              />
              <Input 
                label="Max Team Size" 
                type="number"
                min={formData.teamSize.min}
                value={formData.teamSize.max} 
                onChange={e => setFormData({...formData, teamSize: { ...formData.teamSize, max: Number(e.target.value) }})} 
                required
              />
            </div>
            <Select 
              label="Status"
              options={[
                {value: 'draft', label: 'Draft'},
                {value: 'published', label: 'Published'}
              ]}
              value={formData.status}
              onChange={e => setFormData({...formData, status: e.target.value})}
            />
          </div>

          <div className="flex justify-end gap-4 pt-4 border-t border-dark-700">
            <Button type="button" variant="ghost" onClick={onClose}>Cancel</Button>
            <Button type="submit" disabled={mutation.isPending}>
              {mutation.isPending ? 'Saving...' : isEditing ? 'Update Hackathon' : 'Create Hackathon'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
