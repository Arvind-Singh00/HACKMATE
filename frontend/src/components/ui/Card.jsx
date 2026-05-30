import { cn } from '../../utils/cn';

export default function Card({ children, className, onClick, hover = true }) {
  return (
    <div
      onClick={onClick}
      className={cn(
        'glass p-6',
        hover && 'transition-all duration-300 hover:scale-[1.02] hover:shadow-lg hover:shadow-primary-500/5 hover:border-white/[0.12]',
        onClick && 'cursor-pointer',
        className
      )}
    >
      {children}
    </div>
  );
}
