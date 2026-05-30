import { Calendar, Tag, Users } from 'lucide-react';
import Card from '../ui/Card';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import { formatDate } from '../../utils/formatDate';

const typeColors = {
  SIH: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30',
  MLH: 'bg-blue-500/20 text-blue-300 border-blue-500/30',
  'Internal College': 'bg-violet-500/20 text-violet-300 border-violet-500/30',
  National: 'bg-amber-500/20 text-amber-300 border-amber-500/30',
  International: 'bg-rose-500/20 text-rose-300 border-rose-500/30',
};

export default function HackathonCard({ hackathon, onFindTeam }) {
  return (
    <Card className="flex flex-col justify-between overflow-hidden relative">
      {/* Gradient accent top border */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary-500 via-accent-500 to-primary-500" />

      <div className="pt-2">
        {/* Header */}
        <div className="flex items-start justify-between mb-2">
          <h3 className="font-semibold text-dark-50 text-lg leading-tight pr-2">
            {hackathon.title}
          </h3>
          {hackathon.type && (
            <Badge className={typeColors[hackathon.type] || typeColors.National}>
              {hackathon.type}
            </Badge>
          )}
        </div>

        {/* Description */}
        {hackathon.description && (
          <p className="text-sm text-dark-400 mb-3 line-clamp-2">
            {hackathon.description}
          </p>
        )}

        {/* Tags */}
        {hackathon.tags?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-3">
            {hackathon.tags.slice(0, 4).map((tag) => (
              <span
                key={tag}
                className="inline-flex items-center gap-1 px-2 py-0.5 text-xs bg-dark-700/50 text-dark-300 rounded-md"
              >
                <Tag className="w-2.5 h-2.5" />
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Dates */}
        <div className="space-y-1 mb-4 text-xs text-dark-400">
          {hackathon.registrationDeadline && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-red-400" />
              <span>Register by: {formatDate(hackathon.registrationDeadline)}</span>
            </div>
          )}
          {hackathon.startDate && (
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-primary-400" />
              <span>
                {formatDate(hackathon.startDate)}
                {hackathon.endDate && ` — ${formatDate(hackathon.endDate)}`}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Action */}
      <div className="pt-3 border-t border-white/[0.06]">
        <Button
          variant="primary"
          size="sm"
          icon={Users}
          className="w-full"
          onClick={() => onFindTeam?.(hackathon._id)}
        >
          Find Team
        </Button>
      </div>
    </Card>
  );
}
