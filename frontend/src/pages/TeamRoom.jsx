import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Crown, X, Users, Mail, UserPlus, Check, Edit2 } from 'lucide-react';
import useAuthStore from '@/store/authStore';
import { getTeamById, updateTeam, respondToInvite, kickMember, requestJoinTeam, respondJoinRequest, cancelInvite } from '@/api/teams';
import { browseUsers } from '@/api/users';
import PageWrapper from '@/components/layout/PageWrapper';
import Card from '@/components/ui/Card';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import { getSkillColor } from '@/utils/skillColors';
import TeamChat from '@/components/chat/TeamChat';
import JoinRequestModal from '@/components/modals/JoinRequestModal';

export default function TeamRoom() {
  const { teamId } = useParams();
  const { user } = useAuthStore();
  const queryClient = useQueryClient();
  
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({ name: '', description: '' });
  const [isJoinModalOpen, setIsJoinModalOpen] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ['team', teamId],
    queryFn: () => getTeamById(teamId) // Note: Need to ensure getTeamById is exported in api/teams.js
  });

  const team = data?.data;
  const isLeader = team?.leader?._id === user?._id || team?.leader === user?._id;

  // Mutations
  const updateMutation = useMutation({
    mutationFn: (data) => updateTeam(teamId, data),
    onSuccess: () => {
      queryClient.invalidateQueries(['team', teamId]);
      setIsEditing(false);
      toast.success('Team updated');
    },
    onError: () => toast.error('Failed to update team')
  });

  const kickMutation = useMutation({
    mutationFn: (userId) => kickMember(teamId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries(['team', teamId]);
      toast.success('Member removed');
    },
    onError: () => toast.error('Failed to remove member')
  });

  const joinMutation = useMutation({
    mutationFn: ({ id, message }) => requestJoinTeam(id, message),
    onSuccess: () => {
      queryClient.invalidateQueries(['team', teamId]);
      setIsJoinModalOpen(false);
      toast.success('Join request sent!');
    },
    onError: (err) => toast.error(err.response?.data?.msg || 'Failed to request join')
  });

  const respondJoinMutation = useMutation({
    mutationFn: ({ userId, status }) => respondJoinRequest(teamId, userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['team', teamId]);
      toast.success('Responded to request');
    },
    onError: (err) => toast.error(err.response?.data?.msg || 'Failed to respond')
  });

  const cancelInviteMutation = useMutation({
    mutationFn: (userId) => cancelInvite(teamId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries(['team', teamId]);
      toast.success('Invite cancelled');
    },
    onError: () => toast.error('Failed to cancel invite')
  });

  if (isLoading) return <PageWrapper><div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500"></div></div></PageWrapper>;
  if (!team) return <PageWrapper><Card className="p-8 text-center"><h2 className="text-xl">Team not found</h2></Card></PageWrapper>;

  const handleEditSubmit = () => {
    updateMutation.mutate(editData);
  };

  const startEditing = () => {
    setEditData({ name: team.name, description: team.description || '' });
    setIsEditing(true);
  };

  // Calculate missing skills
  const memberSkills = new Set();
  team.members?.forEach(m => m.skills?.forEach(s => memberSkills.add(s)));
  const missingSkills = team.requiredSkills?.filter(s => !memberSkills.has(s)) || [];
  
  const isMember = team.members?.some(m => m._id === user?._id || m === user?._id) || team.leader?._id === user?._id;
  const hasRequested = team.joinRequests?.some(req => (req.user?._id || req.user) === user?._id && req.status === 'pending');

  return (
    <PageWrapper>
      {/* Header */}
      <div className="mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4 border-b border-white/[0.05] pb-6">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            {isEditing ? (
              <Input 
                value={editData.name} 
                onChange={(e) => setEditData({...editData, name: e.target.value})}
                className="text-2xl font-bold py-1 px-2 mb-0"
              />
            ) : (
              <h1 className="text-3xl md:text-4xl font-bold">{team.name}</h1>
            )}
            
            <Badge className={
              team.status === 'Forming' ? 'bg-green-500/20 text-green-300' : 
              team.status === 'Full' ? 'bg-yellow-500/20 text-yellow-300' : 
              'bg-blue-500/20 text-blue-300'
            }>
              {team.status}
            </Badge>
          </div>
          {team.hackathonId && (
            <p className="text-primary-400 font-medium">{team.hackathonId.title}</p>
          )}
        </div>

        {isLeader && (
          <div>
            {isEditing ? (
              <div className="flex gap-2">
                <Button variant="outline" size="sm" onClick={() => setIsEditing(false)}>Cancel</Button>
                <Button size="sm" onClick={handleEditSubmit} disabled={updateMutation.isLoading}>Save</Button>
              </div>
            ) : (
              <Button variant="outline" size="sm" onClick={startEditing}>
                <Edit2 className="w-4 h-4 mr-2" /> Edit Team
              </Button>
            )}
          </div>
        )}
        {!isLeader && !isMember && team.status !== 'Full' && (
          <Button 
            variant={hasRequested ? "outline" : "primary"}
            disabled={hasRequested || joinMutation.isLoading}
            onClick={() => setIsJoinModalOpen(true)}
          >
            {hasRequested ? 'Join Requested' : 'Request to Join'}
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column - Members */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold flex items-center">
                <Users className="w-5 h-5 mr-2 text-primary-400" />
                Team Members
              </h2>
              <span className="text-dark-300 text-sm">{team.members?.length} / {team.maxSize}</span>
            </div>

            <div className="space-y-4">
              {team.members?.map(member => {
                const isMemberLeader = member._id === (team.leader._id || team.leader);
                return (
                  <div key={member._id} className="flex items-center justify-between p-3 rounded-xl bg-dark-800 border border-dark-700">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center font-bold text-white shadow-lg">
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <Link to={`/profile/${member._id}`} className="font-bold hover:text-primary-300 flex items-center gap-2">
                          {member.name}
                          {isMemberLeader && <Crown className="w-4 h-4 text-yellow-500" />}
                        </Link>
                        <div className="flex items-center gap-2 mt-1">
                          <span className="text-xs text-dark-300">{member.role}</span>
                        </div>
                      </div>
                    </div>
                    {isLeader && !isMemberLeader && (
                      <button 
                        onClick={() => {
                          if (window.confirm(`Remove ${member.name} from the team?`)) {
                            kickMutation.mutate(member._id);
                          }
                        }}
                        className="p-2 text-dark-400 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors"
                        title="Remove Member"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                );
              })}
            </div>

            {team.members?.length < team.maxSize && isLeader && (
              <Link to="/browse">
                <Button variant="outline" className="w-full mt-6 border-dashed border-dark-600 text-dark-300 hover:text-white">
                  <UserPlus className="w-4 h-4 mr-2" /> Find Members
                </Button>
              </Link>
            )}
          </Card>
        </div>

        {/* Right Column - Info & Invites */}
        <div className="lg:col-span-7 space-y-6">
          <Card className="p-6">
            <h2 className="text-xl font-bold mb-4">About Team</h2>
            
            {isEditing ? (
              <textarea
                className="w-full bg-dark-900 border border-dark-700 rounded-xl p-3 text-dark-50 focus:border-primary-500 outline-none min-h-[100px] mb-4"
                value={editData.description}
                onChange={e => setEditData({...editData, description: e.target.value})}
                placeholder="Describe your team's goal..."
              />
            ) : (
              <p className="text-dark-200 leading-relaxed mb-6">
                {team.description || 'No description provided.'}
              </p>
            )}

            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-dark-400 uppercase tracking-wider mb-2">Required Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {team.requiredSkills?.map(skill => (
                    <Badge key={skill} className={missingSkills.includes(skill) ? 'bg-red-500/10 text-red-400 border-red-500/20' : getSkillColor(skill)}>
                      {skill} {missingSkills.includes(skill) && '(Missing)'}
                    </Badge>
                  ))}
                  {(!team.requiredSkills || team.requiredSkills.length === 0) && (
                    <span className="text-dark-400 text-sm">Any skills welcome</span>
                  )}
                </div>
              </div>
            </div>
          </Card>

          {isLeader && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Sent Invites */}
              <Card className="p-6">
                <h3 className="font-bold mb-4 flex items-center">
                  <Mail className="w-4 h-4 mr-2 text-dark-300" /> Pending Invites
                </h3>
                <div className="space-y-3">
                  {team.invites?.filter(inv => inv.status === 'pending').map(invite => (
                    <div key={invite._id} className="flex justify-between items-center text-sm p-3 bg-dark-800 rounded-lg">
                      <Link to={`/profile/${invite.user?._id || invite.user}`} className="text-dark-200 hover:text-primary-300 font-medium">
                        {invite.user?.name || `User ID: ${(invite.user?._id || invite.user).toString().substring(0,6)}...`}
                      </Link>
                      <button
                        onClick={() => cancelInviteMutation.mutate(invite.user?._id || invite.user)}
                        className="text-xs text-red-400 hover:text-red-300 hover:bg-red-400/10 px-2 py-1 rounded transition-colors"
                        disabled={cancelInviteMutation.isLoading}
                      >Cancel</button>
                    </div>
                  ))}
                  {team.invites?.filter(inv => inv.status === 'pending').length === 0 && (
                    <p className="text-dark-400 text-sm text-center py-4">No pending invites</p>
                  )}
                </div>
              </Card>

              {/* Join Requests */}
              <Card className="p-6">
                <h3 className="font-bold mb-4 flex items-center">
                  <UserPlus className="w-4 h-4 mr-2 text-dark-300" /> Join Requests
                </h3>
                <div className="space-y-3">
                  {team.joinRequests?.filter(req => req.status === 'pending').map(req => (
                    <div key={req._id} className="flex flex-col p-3 bg-dark-800 rounded-lg gap-2">
                      <div className="flex justify-between items-center">
                        <Link to={`/profile/${req.user?._id || req.user}`} className="text-dark-200 hover:text-primary-300 font-medium text-sm">
                          {req.user?.name || `User ID: ${(req.user?._id || req.user).toString().substring(0,6)}...`}
                        </Link>
                        <div className="flex gap-2">
                          <button 
                            onClick={() => respondJoinMutation.mutate({ userId: req.user?._id || req.user, status: 'accepted' })}
                            className="text-green-400 hover:bg-green-400/10 p-1 rounded"
                            disabled={respondJoinMutation.isLoading}
                          ><Check className="w-4 h-4" /></button>
                          <button 
                            onClick={() => respondJoinMutation.mutate({ userId: req.user?._id || req.user, status: 'rejected' })}
                            className="text-red-400 hover:bg-red-400/10 p-1 rounded"
                            disabled={respondJoinMutation.isLoading}
                          ><X className="w-4 h-4" /></button>
                        </div>
                      </div>
                      {req.message && (
                        <div className="text-xs text-dark-300 bg-dark-900/50 p-2 rounded border border-dark-700 italic">
                          "{req.message}"
                        </div>
                      )}
                    </div>
                  ))}
                  {team.joinRequests?.filter(req => req.status === 'pending').length === 0 && (
                    <p className="text-dark-400 text-sm text-center py-4">No join requests</p>
                  )}
                </div>
              </Card>
            </div>
          )}

        </div>
      </div>

      {isMember && (
        <div className="mt-6">
          <TeamChat teamId={teamId} />
        </div>
      )}

      <JoinRequestModal
        isOpen={isJoinModalOpen}
        onClose={() => setIsJoinModalOpen(false)}
        teamId={teamId}
        teamName={team.name}
        onConfirm={(id, message) => joinMutation.mutate({ id, message })}
        isLoading={joinMutation.isLoading}
      />
    </PageWrapper>
  );
}
