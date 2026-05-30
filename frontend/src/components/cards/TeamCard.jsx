import { Users, Crown, Eye } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { getSkillColor } from '../../utils/skillColors';
import { cn } from '../../utils/cn';

const statusColors = {
  Forming: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  Full: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  Submitted: 'bg-primary-500/20 text-primary-300 border-primary-500/30',
};

export default function TeamCard({ team, onViewTeam, onJoinRequest, currentUserId }) {
  const memberCount = team.members?.length || 1;
  const maxSize = team.maxSize || 4;
  const status = memberCount >= maxSize ? 'Full' : (team.status || 'Forming');
  
  const isMember = team.members?.some(m => m._id === currentUserId || m === currentUserId) || team.leader?._id === currentUserId;
  const hasRequested = team.joinRequests?.some(req => (req.user?._id || req.user) === currentUserId && req.status === 'pending');

  return (
    <Card className="flex flex-col justify-between">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between mb-3">
          <div>
            <h3 className="font-semibold text-dark-50 text-lg">{team.name}</h3>
            {team.hackathon && (
              <p className="text-xs text-dark-400 mt-0.5">
                {typeof team.hackathon === 'object' ? team.hackathon.title : team.hackathon}
              </p>
            )}
          </div>
          <Badge className={statusColors[status] || statusColors.Forming}>
            {status}
          </Badge>
        </div>

        {/* Leader */}
        {team.leader && (
          <div className="flex items-center gap-1.5 text-xs text-dark-400 mb-3">
            <Crown className="w-3.5 h-3.5 text-amber-400" />
            <span>{typeof team.leader === 'object' ? team.leader.name : 'Leader'}</span>
          </div>
        )}

        {/* Members */}
        <div className="flex items-center gap-1.5 text-sm text-dark-300 mb-3">
          <Users className="w-4 h-4" />
          <span>
            {memberCount}/{maxSize} members
          </span>
          <div className="flex-1 h-1.5 bg-dark-700/50 rounded-full ml-2 overflow-hidden">
            <div
              className={cn(
                'h-full rounded-full transition-all',
                memberCount >= maxSize ? 'bg-amber-500' : 'bg-primary-500'
              )}
              style={{ width: `${(memberCount / maxSize) * 100}%` }}
            />
          </div>
        </div>

        {/* Required Skills */}
        {team.requiredSkills?.length > 0 && (
          <div className="mb-4">
            <p className="text-xs text-dark-500 mb-1.5">Looking for:</p>
            <div className="flex flex-wrap gap-1.5">
              {team.requiredSkills.slice(0, 4).map((skill) => (
                <Badge key={skill} variant="skill" className={getSkillColor(skill)}>
                  {skill}
                </Badge>
              ))}
              {team.requiredSkills.length > 4 && (
                <span className="text-xs text-dark-500 self-center">
                  +{team.requiredSkills.length - 4}
                </span>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Action */}
      <div className="pt-3 border-t border-white/[0.06] flex gap-2">
        <Button
          variant="secondary"
          size="sm"
          icon={Eye}
          className="flex-1"
          onClick={() => onViewTeam?.(team._id)}
        >
          View Team
        </Button>
        {onJoinRequest && status !== 'Full' && !isMember && (
          <Button
            variant={hasRequested ? "outline" : "primary"}
            size="sm"
            className="flex-1"
            disabled={hasRequested}
            onClick={() => onJoinRequest?.(team._id)}
          >
            {hasRequested ? 'Requested' : 'Request to Join'}
          </Button>
        )}
      </div>
    </Card>
  );
}
