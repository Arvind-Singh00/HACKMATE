import { useState, useEffect } from 'react';
import { Users, Send, Loader2 } from 'lucide-react';
import Modal from '../ui/Modal';
import Button from '../ui/Button';
import { getMyTeams, sendInvite } from '../../api/teams';
import toast from 'react-hot-toast';

export default function InviteModal({ isOpen, onClose, userId }) {
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(null);

  useEffect(() => {
    if (isOpen) {
      fetchTeams();
    }
  }, [isOpen]);

  const fetchTeams = async () => {
    setLoading(true);
    try {
      const res = await getMyTeams();
      setTeams(res.data);
    } catch (err) {
      toast.error('Failed to load teams');
    } finally {
      setLoading(false);
    }
  };

  const handleInvite = async (teamId) => {
    setSending(teamId);
    try {
      await sendInvite(teamId, userId);
      toast.success('Invite sent!');
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.msg || 'Failed to send invite');
    } finally {
      setSending(null);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Invite to Team">
      {loading ? (
        <div className="flex items-center justify-center py-10">
          <Loader2 className="w-6 h-6 animate-spin text-primary-400" />
        </div>
      ) : teams.length === 0 ? (
        <div className="text-center py-8">
          <Users className="w-10 h-10 text-dark-500 mx-auto mb-3" />
          <p className="text-dark-400 text-sm">You don't have any teams yet.</p>
          <p className="text-dark-500 text-xs mt-1">Create a team first to send invites.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {teams.map((team) => (
            <div
              key={team._id}
              className="flex items-center justify-between p-3 rounded-xl bg-dark-800/40 border border-white/[0.05] hover:border-white/[0.1] transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-dark-100">{team.name}</p>
                <p className="text-xs text-dark-400">
                  {team.members?.length || 1}/{team.maxSize || 4} members
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                icon={Send}
                loading={sending === team._id}
                disabled={sending !== null}
                onClick={() => handleInvite(team._id)}
              >
                Invite
              </Button>
            </div>
          ))}
        </div>
      )}
    </Modal>
  );
}
