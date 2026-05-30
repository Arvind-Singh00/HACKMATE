import React from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Check, X, Calendar, UserPlus, BellOff } from 'lucide-react';
import { getNotifications, markAllRead } from '@/api/notifications';
import { respondToInvite, respondJoinRequest } from '@/api/teams';
import useNotifStore from '@/store/notifStore';
import PageWrapper from '@/components/layout/PageWrapper';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import { timeAgo } from '@/utils/formatDate';
import toast from 'react-hot-toast';

export default function Notifications() {
  const queryClient = useQueryClient();
  const { markAllRead: clearNotifCount } = useNotifStore();

  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => getNotifications()
  });

  const markReadMutation = useMutation({
    mutationFn: markAllRead,
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      clearNotifCount();
      toast.success('All notifications marked as read');
    }
  });

  const respondMutation = useMutation({
    mutationFn: ({ teamId, status }) => respondToInvite(teamId, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      queryClient.invalidateQueries(['myTeams']);
      toast.success('Invite response sent');
    },
    onError: (err) => {
      toast.error(err.response?.data?.msg || 'Failed to respond to invite. It may have expired or the team was deleted.');
    }
  });

  const respondJoinMutation = useMutation({
    mutationFn: ({ teamId, userId, status }) => respondJoinRequest(teamId, userId, status),
    onSuccess: () => {
      queryClient.invalidateQueries(['notifications']);
      queryClient.invalidateQueries(['myTeams']);
      toast.success('Responded to join request');
    },
    onError: (err) => {
      toast.error(err.response?.data?.msg || 'Failed to respond to join request.');
    }
  });

  const notifications = data?.data || [];

  const getIcon = (type) => {
    switch(type) {
      case 'invite': return <Bell className="w-5 h-5 text-blue-400" />;
      case 'accepted': return <Check className="w-5 h-5 text-green-400" />;
      case 'rejected': return <X className="w-5 h-5 text-red-400" />;
      case 'deadline': return <Calendar className="w-5 h-5 text-yellow-400" />;
      case 'join_request': return <UserPlus className="w-5 h-5 text-purple-400" />;
      default: return <Bell className="w-5 h-5 text-dark-400" />;
    }
  };

  return (
    <PageWrapper>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Notifications</h1>
        </div>
        {notifications.some(n => !n.read) && (
          <Button 
            variant="outline" 
            onClick={() => markReadMutation.mutate()} 
            disabled={markReadMutation.isLoading}
          >
            Mark All Read
          </Button>
        )}
      </div>

      {isLoading ? (
        <div className="space-y-4">
          <div className="animate-pulse h-24 bg-dark-800 rounded-xl" />
          <div className="animate-pulse h-24 bg-dark-800 rounded-xl" />
        </div>
      ) : notifications.length > 0 ? (
        <div className="space-y-4">
          {notifications.map(notif => (
            <Card key={notif._id} className={`p-4 flex gap-4 items-start ${!notif.read ? 'border-l-4 border-l-primary-500' : 'opacity-75'}`}>
              <div className="mt-1 bg-dark-800 p-2 rounded-lg">
                {getIcon(notif.type)}
              </div>
              <div className="flex-1">
                <p className="text-dark-100">{notif.message}</p>
                <span className="text-xs text-dark-400 mt-1 block">{timeAgo(notif.createdAt)}</span>
                
                {notif.type === 'invite' && (
                  <div className="flex gap-3 mt-4">
                    <Button 
                      size="sm" 
                      variant="primary"
                      onClick={() => respondMutation.mutate({ 
                        teamId: notif.teamId?._id || notif.teamId, 
                        status: 'accepted' 
                      })}
                    >
                      Accept
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => respondMutation.mutate({ 
                        teamId: notif.teamId?._id || notif.teamId, 
                        status: 'rejected' 
                      })}
                    >
                      Decline
                    </Button>
                  </div>
                )}

                {notif.type === 'join_request' && (
                  <div className="flex gap-3 mt-4">
                    <Button 
                      size="sm" 
                      variant="primary"
                      onClick={() => respondJoinMutation.mutate({ 
                        teamId: notif.teamId?._id || notif.teamId, 
                        userId: notif.fromUser?._id || notif.fromUser,
                        status: 'accepted' 
                      })}
                      disabled={respondJoinMutation.isLoading}
                    >
                      Accept
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => respondJoinMutation.mutate({ 
                        teamId: notif.teamId?._id || notif.teamId, 
                        userId: notif.fromUser?._id || notif.fromUser,
                        status: 'rejected' 
                      })}
                      disabled={respondJoinMutation.isLoading}
                    >
                      Decline
                    </Button>
                  </div>
                )}
              </div>
            </Card>
          ))}
        </div>
      ) : (
        <div className="glass p-16 text-center flex flex-col items-center text-dark-300">
          <BellOff className="w-12 h-12 mb-4 text-dark-600" />
          No notifications yet
        </div>
      )}
    </PageWrapper>
  );
}
