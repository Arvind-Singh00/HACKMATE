import { User, MapPin, Eye, UserPlus } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { getSkillColor } from '../../utils/skillColors';
import { cn } from '../../utils/cn';

export default function HackerCard({ user, currentUserSkills = [], onViewProfile, onInvite }) {
  const overlap = user.skills
    ? user.skills.filter((s) => currentUserSkills.includes(s)).length
    : 0;
  const totalSkills = user.skills?.length || 0;
  const topSkills = user.skills?.slice(0, 3) || [];

  const experienceColors = {
    Beginner: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
    Intermediate: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
    Advanced: 'bg-red-500/20 text-red-300 border-red-500/30',
  };

  return (
    <Card className="flex flex-col justify-between">
      {/* Header */}
      <div>
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-gradient-to-br from-primary-500 to-accent-500 flex items-center justify-center text-white font-bold text-sm">
              {user.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div>
              <h3 className="font-semibold text-dark-50">{user.name}</h3>
              <div className="flex items-center gap-1 text-xs text-dark-400">
                <MapPin className="w-3 h-3" />
                {user.college || 'Unknown'}
              </div>
            </div>
          </div>

          {/* Skill overlap badge */}
          {currentUserSkills.length > 0 && totalSkills > 0 && (
            <span className={cn(
              'text-xs font-medium px-2 py-1 rounded-lg',
              overlap > 0
                ? 'bg-primary-500/15 text-primary-300 border border-primary-500/25'
                : 'bg-dark-700/50 text-dark-400'
            )}>
              {overlap}/{totalSkills} match
            </span>
          )}
        </div>

        {/* Role & Experience */}
        <div className="flex flex-wrap gap-1.5 mb-3">
          {user.role && (
            <Badge className="bg-primary-500/15 text-primary-300 border-primary-500/25">
              {user.role}
            </Badge>
          )}
          {user.experienceLevel && (
            <Badge className={experienceColors[user.experienceLevel] || ''}>
              {user.experienceLevel}
            </Badge>
          )}
        </div>

        {/* Skills */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {topSkills.map((skill) => (
            <Badge key={skill} variant="skill" className={getSkillColor(skill)}>
              {skill}
            </Badge>
          ))}
          {totalSkills > 3 && (
            <span className="text-xs text-dark-500 self-center">+{totalSkills - 3} more</span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex gap-2 pt-3 border-t border-white/[0.06]">
        <Button
          variant="secondary"
          size="sm"
          icon={Eye}
          className="flex-1"
          onClick={() => onViewProfile?.(user._id)}
        >
          View Profile
        </Button>
        <Button
          variant="outline"
          size="sm"
          icon={UserPlus}
          className="flex-1"
          onClick={() => onInvite?.(user._id)}
        >
          Invite
        </Button>
      </div>
    </Card>
  );
}
