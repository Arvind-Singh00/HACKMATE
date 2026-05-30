import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { getMyHackathons } from '@/api/hackathons';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import HackathonFormModal from '@/components/modals/HackathonFormModal';
import { Plus, Calendar, Users, Edit, Trash2 } from 'lucide-react';
import { format } from 'date-fns';

export default function OrganizerDashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingHackathon, setEditingHackathon] = useState(null);

  const { data: hackathons, isLoading, error } = useQuery({
    queryKey: ['my-hackathons'],
    queryFn: async () => {
      const res = await getMyHackathons();
      return res.data;
    }
  });

  const handleEdit = (hackathon) => {
    setEditingHackathon(hackathon);
    setIsModalOpen(true);
  };

  const handleCreateNew = () => {
    setEditingHackathon(null);
    setIsModalOpen(true);
  };

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;
  if (error) return <div className="p-8 text-center text-red-500">Error loading hackathons.</div>;

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold gradient-text">Organizer Dashboard</h1>
        <Button onClick={handleCreateNew} className="flex items-center gap-2">
          <Plus className="w-4 h-4" /> Create Hackathon
        </Button>
      </div>

      {hackathons?.length === 0 ? (
        <Card className="p-12 text-center flex flex-col items-center">
          <div className="w-16 h-16 bg-dark-800 rounded-full flex items-center justify-center mb-4">
            <Calendar className="w-8 h-8 text-dark-400" />
          </div>
          <h2 className="text-xl font-semibold mb-2">No Hackathons Yet</h2>
          <p className="text-dark-400 mb-6 max-w-md">You haven't created any hackathons. Start organizing your first event now.</p>
          <Button onClick={handleCreateNew}>Create First Hackathon</Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {hackathons?.map((hackathon) => (
            <Card key={hackathon._id} className="p-6 flex flex-col h-full">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-xl font-bold truncate pr-4">{hackathon.title}</h3>
                <span className={`px-2 py-1 rounded text-xs font-medium ${
                  hackathon.status === 'published' ? 'bg-green-500/20 text-green-400' : 'bg-yellow-500/20 text-yellow-400'
                }`}>
                  {hackathon.status}
                </span>
              </div>
              <p className="text-dark-400 text-sm mb-4 line-clamp-2 flex-grow">{hackathon.description}</p>
              
              <div className="space-y-2 mb-6 text-sm text-dark-300">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary-400" />
                  <span>
                    {format(new Date(hackathon.registrationStart), 'MMM d')} - {format(new Date(hackathon.registrationEnd), 'MMM d, yyyy')}
                  </span>
                </div>
                {/* Adjust according to actual Hackathon schema if participants exist */}
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-primary-400" />
                  <span>{hackathon.participants?.length || 0} Registered</span>
                </div>
              </div>

              <div className="flex gap-3 mt-auto pt-4 border-t border-dark-700">
                <Button variant="outline" size="sm" className="flex-1" onClick={() => handleEdit(hackathon)}>
                  <Edit className="w-4 h-4 mr-2" /> Edit
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {isModalOpen && (
        <HackathonFormModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          initialData={editingHackathon}
        />
      )}
    </div>
  );
}
