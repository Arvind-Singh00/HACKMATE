import { cn } from '../../utils/cn';
import { ChevronDown } from 'lucide-react';

export default function Select({ label, options, value, onChange, error, className, ...props }) {
  return (
    <div className="space-y-1.5">
      {label && (
        <label className="block text-sm font-medium text-dark-300">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          value={value}
          onChange={onChange}
          className={cn(
            'w-full appearance-none bg-dark-800/60 border border-dark-700 rounded-xl px-4 py-2.5 pr-10 text-sm text-dark-100',
            'focus:outline-none focus:ring-2 focus:ring-primary-500/40 focus:border-primary-500/50',
            'transition-all duration-200',
            'backdrop-blur-sm',
            error && 'border-red-500/50 focus:ring-red-500/40',
            className
          )}
          {...props}
        >
          <option value="" className="bg-dark-800 text-dark-400">Select...</option>
          {options.map((opt) => (
            <option
              key={typeof opt === 'string' ? opt : opt.value}
              value={typeof opt === 'string' ? opt : opt.value}
              className="bg-dark-800 text-dark-100"
            >
              {typeof opt === 'string' ? opt : opt.label}
            </option>
          ))}
        </select>
        <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
          <ChevronDown className="w-4 h-4 text-dark-400" />
        </div>
      </div>
      {error && (
        <p className="text-xs text-red-400 mt-1">{error}</p>
      )}
    </div>
  );
}
