import { forwardRef } from 'react';
import { cn } from '../../utils/cn';

const Input = forwardRef(({
  label,
  error,
  icon: Icon,
  className,
  ...props
}, ref) => {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-dark-300">
          {label}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Icon className="w-4 h-4 text-dark-400" />
          </div>
        )}
        <input
          ref={ref}
          className={cn(
            'w-full bg-dark-800/60 border border-dark-700 rounded-xl px-4 py-2.5 text-sm text-dark-100 placeholder:text-dark-500',
            'focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500/50',
            'transition-all duration-200',
            'backdrop-blur-sm',
            Icon && 'pl-10',
            error && 'border-red-500/50 focus:ring-red-500/40',
            className
          )}
          {...props}
        />
      </div>
      {error && (
        <p className="text-xs text-red-400 mt-1">{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export default Input;
