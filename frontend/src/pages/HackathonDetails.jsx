import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getHackathonById } from '@/api/hackathons';
import { getAllTeams, requestJoinTeam } from '@/api/teams';
import { browseUsers } from '@/api/users';
import useAuthStore from '@/store/authStore';
import toast from 'react-hot-toast';

import PageWrapper from '@/components/layout/PageWrapper';
import HackerCard from '@/components/cards/HackerCard';
import TeamCard from '@/components/cards/TeamCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import InviteModal from '@/components/modals/InviteModal';
import CreateTeamModal from '@/components/modals/CreateTeamModal';
import JoinRequestModal from '@/components/modals/JoinRequestModal';
import { Calendar, Tag, ExternalLink, ArrowLeft, Users, UserPlus } from 'lucide-react';
import { formatDate } from '@/utils/formatDate';
import { cn } from '@/utils/cn';

export default function HackathonDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState('teams'); // 'teams' | 'hackers'
  
  // Modals state
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);
  const [inviteUserId, setInviteUserId] = useState(null);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);
  const [joinTeamData, setJoinTeamData] = useState({ id: null, name: '' });
  const queryClient = useQueryClient();

  // Queries
  const { data: hackathonData, isLoading: isLoadingHackathon } = useQuery({
    queryKey: ['hackathon', id],
    queryFn: () => getHackathonById(id),
    enabled: !!id
  });

  const { data: teamsData, isLoading: isLoadingTeams } = useQuery({
    queryKey: ['teams', 'hackathon', id],
    queryFn: () => getAllTeams({ hackathonId: id }),
    enabled: !!id && activeTab === 'teams'
  });

  const hackathon = hackathonData?.data;
  
  const { data: hackersData, isLoading: isLoadingHackers } = useQuery({
    queryKey: ['hackers', 'hackathon', hackathon?.type],
    queryFn: () => browseUsers({ hackathonInterests: hackathon?.type }),
    enabled: !!hackathon?.type && activeTab === 'hackers'
  });

  const teams = teamsData?.data || [];
  const hackers = hackersData?.data?.users || [];

  const joinMutation = useMutation({
    mutationFn: ({ teamId, message }) => requestJoinTeam(teamId, message),
    onSuccess: () => {
      toast.success('Join request sent!');
      setIsJoinModalOpen(false);
      queryClient.invalidateQueries(['teams', 'hackathon', id]);
    },
    onError: (err) => {
      toast.error(err.response?.data?.msg || 'Failed to send join request');
    }
  });

  if (isLoadingHackathon) {
    return (
      <PageWrapper>
        <div className="animate-pulse space-y-8">
          <div className="h-32 bg-dark-800 rounded-xl"></div>
          <div className="flex gap-4 mb-6">
            <div className="h-10 w-32 bg-dark-800 rounded-lg"></div>
            <div className="h-10 w-32 bg-dark-800 rounded-lg"></div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <SkeletonCard /><SkeletonCard /><SkeletonCard />
          </div>
        </div>
      </PageWrapper>
    );
  }

  if (!hackathon) {
    return (
      <PageWrapper>
        <div className="text-center py-20">
          <h2 className="text-2xl font-bold mb-4">Hackathon not found</h2>
          <Button onClick={() => navigate('/hackathons')}>Back to Hackathons</Button>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper>
      {/* Back button */}
      <button 
        onClick={() => navigate('/hackathons')}
        className="flex items-center text-sm text-dark-300 hover:text-white transition-colors mb-6"
      >
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Hackathons
      </button>

      {/* Header Section */}
      <div className="relative glass p-8 mb-8 overflow-hidden">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500" />
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-3">
              <h1 className="text-3xl font-bold">{hackathon.title}</h1>
              {hackathon.type && (
                <Badge className="bg-primary-500/20 text-primary-300 border border-primary-500/30">
                  {hackathon.type}
                </Badge>
              )}
            </div>
            
            <p className="text-dark-300 max-w-2xl mb-4">
              {hackathon.description}
            </p>

            <div className="flex flex-wrap items-center gap-6 text-sm text-dark-400">
              {hackathon.registrationDeadline && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-red-400" />
                  <span>Register by {formatDate(hackathon.registrationDeadline)}</span>
                </div>
              )}
              {hackathon.startDate && (
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-primary-400" />
                  <span>{formatDate(hackathon.startDate)} — {formatDate(hackathon.endDate)}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col gap-3 min-w-[200px]">
            {hackathon.websiteUrl && (
              <a href={hackathon.websiteUrl} target="_blank" rel="noopener noreferrer">
                <Button variant="outline" className="w-full" icon={ExternalLink}>
                  Official Website
                </Button>
              </a>
            )}
            <Button 
              variant="primary" 
              className="w-full" 
              icon={Users}
              onClick={() => setIsCreateModalOpen(true)}
            >
              Create Team Here
            </Button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/[0.1] mb-8">
        <button
          className={cn(
            "px-6 py-3 font-medium text-sm transition-colors border-b-2",
            activeTab === 'teams' 
              ? "border-primary-500 text-white" 
              : "border-transparent text-dark-400 hover:text-dark-200"
          )}
          onClick={() => setActiveTab('teams')}
        >
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4" />
            Forming Teams
          </div>
        </button>
        <button
          className={cn(
            "px-6 py-3 font-medium text-sm transition-colors border-b-2",
            activeTab === 'hackers' 
              ? "border-primary-500 text-white" 
              : "border-transparent text-dark-400 hover:text-dark-200"
          )}
          onClick={() => setActiveTab('hackers')}
        >
          <div className="flex items-center gap-2">
            <UserPlus className="w-4 h-4" />
            Available Hackers
          </div>
        </button>
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === 'teams' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Teams looking for members</h3>
              <span className="text-sm text-dark-400">{teams.length} teams forming</span>
            </div>

            {isLoadingTeams ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <SkeletonCard /><SkeletonCard /><SkeletonCard />
              </div>
            ) : teams.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {teams.map(team => (
                  <TeamCard 
                    key={team._id} 
                    team={team} 
                    currentUserId={user?._id || user?.id}
                    onViewTeam={() => navigate(`/teams/${team._id}`)}
                    onJoinRequest={(teamId) => {
                      setJoinTeamData({ id: teamId, name: team.name });
                      setIsJoinModalOpen(true);
                    }}
                  />
                ))}
              </div>
            ) : (
              <div className="glass p-12 text-center text-dark-300 flex flex-col items-center">
                <Users className="w-12 h-12 text-dark-600 mb-4" />
                <p className="mb-4">No open teams found for this hackathon yet.</p>
                <Button onClick={() => setIsCreateModalOpen(true)}>Be the first to create one</Button>
              </div>
            )}
          </div>
        )}

        {activeTab === 'hackers' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h3 className="font-bold text-lg">Hackers interested in {hackathon.type} hackathons</h3>
              <span className="text-sm text-dark-400">{hackers.length} hackers found</span>
            </div>

            {isLoadingHackers ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                <SkeletonCard /><SkeletonCard /><SkeletonCard />
              </div>
            ) : hackers.length > 0 ? (
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                {hackers.map(h => (
                  <HackerCard 
                    key={h._id} 
                    user={h} 
                    currentUserSkills={user?.skills || []} 
                    onViewProfile={(id) => navigate(`/profile/${id}`)}
                    onInvite={(id) => { setInviteUserId(id); setIsInviteModalOpen(true); }}
                  />
                ))}
              </div>
            ) : (
              <div className="glass p-12 text-center text-dark-300 flex flex-col items-center">
                <UserPlus className="w-12 h-12 text-dark-600 mb-4" />
                <p>No available hackers found interested in this type of hackathon right now.</p>
              </div>
            )}
          </div>
        )}
      </div>

      <InviteModal 
        isOpen={isInviteModalOpen} 
        onClose={() => setIsInviteModalOpen(false)} 
        userId={inviteUserId} 
      />

      <CreateTeamModal 
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        defaultHackathonId={hackathon._id}
      />

      <JoinRequestModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        teamId={joinTeamData.id}
        teamName={joinTeamData.name}
        onConfirm={(teamId, message) => joinMutation.mutate({ teamId, message })}
        isLoading={joinMutation.isLoading}
      />
    </PageWrapper>
  );
}
