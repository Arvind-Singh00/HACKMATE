import { cn } from '../../utils/cn';

export default function Badge({ children, variant = 'default', className }) {
  const base = 'inline-flex items-center px-2.5 py-0.5 text-xs font-medium rounded-full border transition-colors';

  const variants = {
    default: 'bg-dark-700/50 text-dark-300 border-dark-600/50',
    skill: '', // color passed via className from getSkillColor()
  };

  return (
    <span className={cn(base, variants[variant], className)}>
      {children}
    </span>
  );
}
