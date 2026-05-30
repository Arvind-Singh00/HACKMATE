import { cn } from '../../utils/cn';

export default function PageWrapper({ children, className }) {
  return (
    <div className={cn('max-w-7xl mx-auto px-4 py-8 animate-fade-in', className)}>
      {children}
    </div>
  );
}
