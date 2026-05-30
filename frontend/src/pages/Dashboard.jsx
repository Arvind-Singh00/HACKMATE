import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useInfiniteQuery } from '@tanstack/react-query';
import useAuthStore from '@/store/authStore';
import { getMatches } from '@/api/users';
import { getHackathons } from '@/api/hackathons';
import { getNotifications } from '@/api/notifications';
import { getMyTeams } from '@/api/teams';
import PageWrapper from '@/components/layout/PageWrapper';
import HackerCard from '@/components/cards/HackerCard';
import HackathonCard from '@/components/cards/HackathonCard';
import { SkeletonCard } from '@/components/ui/Skeleton';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Card from '@/components/ui/Card';
import InviteModal from '@/components/modals/InviteModal';

export default function Dashboard() {
  const { user } = useAuthStore();
  const navigate = useNavigate();
  const [inviteUserId, setInviteUserId] = useState(null);
  const [isInviteModalOpen, setIsInviteModalOpen] = useState(false);

  // Calculate profile completion
  const profileFields = ['college', 'role', 'bio', 'github', 'linkedin', 'experienceLevel'];
  let filledCount = profileFields.filter(f => user?.[f]).length;
  if (user?.skills?.length > 0) filledCount++;
  if (user?.hackathonInterests?.length > 0) filledCount++;
  const completionPercentage = Math.round((filledCount / 8) * 100);

  const { data: matchesData, isLoading: matchesLoading, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
    queryKey: ['matches'],
    queryFn: ({ pageParam = 1 }) => getMatches({ page: pageParam, limit: 6 }),
    getNextPageParam: (lastPage) => lastPage.data?.nextPage ?? undefined,
  });

  const { data: teamsData } = useQuery({
    queryKey: ['myTeams'],
    queryFn: () => getMyTeams()
  });

  const { data: hackathonsData } = useQuery({
    queryKey: ['hackathons'],
    queryFn: () => getHackathons()
  });

  const { data: notifsData } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => getNotifications()
  });

  const matches = matchesData?.pages?.flatMap(p => p.data?.matches) || [];
  const teams = teamsData?.data || [];
  const hackathons = hackathonsData?.data?.slice(0, 3) || [];
  const invites = notifsData?.data?.filter(n => n.type === 'invite' && !n.read) || [];

  return (
    <PageWrapper>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
        
        {/* Left Column - Mini Profile */}
        <div className="md:col-span-3 space-y-6">
          <Card className="p-6 text-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 mx-auto flex items-center justify-center text-2xl font-bold text-white mb-4">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <h2 className="text-xl font-bold">{user?.name}</h2>
            <p className="text-dark-300 text-sm mb-3">{user?.college}</p>
            <Badge className="bg-primary-500/20 text-primary-300 border border-primary-500/30 mb-6">
              {user?.role}
            </Badge>

            <div className="flex justify-around text-center border-t border-white/[0.05] pt-4 mb-6">
              <div>
                <div className="text-2xl font-bold text-white">{teams.length}</div>
                <div className="text-xs text-dark-400">Teams</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-white">{user?.pastHackathons || 0}</div>
                <div className="text-xs text-dark-400">Hackathons</div>
              </div>
            </div>

            {completionPercentage < 100 && (
              <div className="mb-4 text-left">
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-dark-300">Profile Completion</span>
                  <span className="text-primary-400">{completionPercentage}%</span>
                </div>
                <div className="w-full bg-dark-800 rounded-full h-1.5">
                  <div className="bg-primary-500 h-1.5 rounded-full" style={{ width: `${completionPercentage}%` }}></div>
                </div>
              </div>
            )}
            
            <Link to="/profile/edit">
              <Button variant="outline" className="w-full">Edit Profile</Button>
            </Link>
          </Card>
        </div>

        {/* Center Column - Match Feed */}
        <div className="md:col-span-6 space-y-6">
          <h2 className="text-2xl font-bold border-b border-white/[0.05] pb-4">Recommended Teammates</h2>
          
          <div className="space-y-4">
            {matchesLoading ? (
              <>
                <SkeletonCard />
                <SkeletonCard />
                <SkeletonCard />
              </>
            ) : matches.length > 0 ? (
              <>
                {matches.map(match => (
                  <HackerCard 
                    key={match._id} 
                    user={match} 
                    currentUserSkills={user?.skills || []} 
                    onViewProfile={(id) => navigate(`/profile/${id}`)}
                    onInvite={(id) => { setInviteUserId(id); setIsInviteModalOpen(true); }}
                  />
                ))}
                {hasNextPage && (
                  <div className="flex justify-center pt-2">
                    <Button 
                      variant="outline" 
                      onClick={() => fetchNextPage()} 
                      disabled={isFetchingNextPage}
                    >
                      {isFetchingNextPage ? 'Loading...' : 'Load More Matches'}
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <Card className="p-8 text-center text-dark-300">
                <p>No immediate matches found.</p>
                <p className="text-sm mt-2">Try updating your skills profile to get better recommendations.</p>
              </Card>
            )}
          </div>
        </div>

        {/* Right Column - Hackathons & Invites */}
        <div className="md:col-span-3 space-y-6">
          <Card className="p-4">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold">Pending Invites</h3>
              {invites.length > 0 && <Badge className="bg-accent-500/20 text-accent-300">{invites.length}</Badge>}
            </div>
            {invites.length > 0 ? (
              <div className="space-y-3">
                {invites.map(invite => (
                  <div key={invite._id} className="bg-dark-800 rounded-lg p-3 text-sm">
                    <p className="mb-2 text-dark-100">{invite.message}</p>
                    <Link to="/notifications">
                      <Button size="sm" variant="primary" className="w-full">View Request</Button>
                    </Link>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-dark-400">No pending invites.</p>
            )}
          </Card>

          <div>
            <div className="flex justify-between items-center mb-4 px-1">
              <h3 className="font-bold">Upcoming Hackathons</h3>
              <Link to="/hackathons" className="text-xs text-primary-400 hover:text-primary-300">See All</Link>
            </div>
            <div className="space-y-4">
              {hackathons.map(hackathon => (
                <HackathonCard 
                  key={hackathon._id} 
                  hackathon={hackathon} 
                  mini 
                  onFindTeam={() => navigate(`/hackathons/${hackathon._id}`)}
                />
              ))}
              {hackathons.length === 0 && (
                <p className="text-sm text-dark-400 px-1">No upcoming hackathons.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      <InviteModal 
        isOpen={isInviteModalOpen} 
        onClose={() => setIsInviteModalOpen(false)} 
        userId={inviteUserId} 
      />
    </PageWrapper>
  );
}
