import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users, Plus } from 'lucide-react';
import { getMyTeams } from '@/api/teams';
import PageWrapper from '@/components/layout/PageWrapper';
import TeamCard from '@/components/cards/TeamCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import Button from '@/components/ui/Button';
import CreateTeamModal from '@/components/modals/CreateTeamModal';
import { Link, useNavigate } from 'react-router-dom';

export default function Teams() {
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const navigate = useNavigate();

  const { data, isLoading } = useQuery({
    queryKey: ['myTeams'],
    queryFn: () => getMyTeams()
  });

  const teams = data?.data || [];

  return (
    <PageWrapper>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
        <div>
          <h1 className="text-3xl font-bold mb-2">My Teams</h1>
          <p className="text-dark-300">Manage your hackathon squads</p>
        </div>
        <Button onClick={() => setIsCreateModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" /> Create New Team
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <SkeletonCard />
          <SkeletonCard />
          <SkeletonCard />
        </div>
      ) : teams.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {teams.map(team => (
            <TeamCard 
              key={team._id} 
              team={team} 
              onViewTeam={() => navigate(`/teams/${team._id}`)}
            />
          ))}
        </div>
      ) : (
        <div className="glass p-16 text-center flex flex-col items-center">
          <div className="w-20 h-20 bg-dark-800 rounded-full flex items-center justify-center mb-6">
            <Users className="w-10 h-10 text-dark-400" />
          </div>
          <h2 className="text-2xl font-bold mb-2">No teams yet</h2>
          <p className="text-dark-300 mb-8 max-w-md">
            You haven't joined or created any teams. Create your own squad or find a team that's looking for your skills!
          </p>
          <div className="flex gap-4">
            <Button onClick={() => setIsCreateModalOpen(true)}>
              Create Team
            </Button>
            <Link to="/browse">
              <Button variant="outline">Browse Hackers</Button>
            </Link>
          </div>
        </div>
      )}

      <CreateTeamModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
      />
    </PageWrapper>
  );
}
