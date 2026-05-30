import { cn } from '../../utils/cn';
import { Check } from 'lucide-react';

export default function ProgressBar({ currentStep, totalSteps, labels = [] }) {
  return (
    <div className="w-full">
      <div className="flex items-center justify-between">
        {Array.from({ length: totalSteps }).map((_, i) => {
          const stepNum = i + 1;
          const isCompleted = stepNum < currentStep;
          const isActive = stepNum === currentStep;

          return (
            <div key={i} className="flex items-center flex-1 last:flex-none">
              {/* Step circle */}
              <div className="flex flex-col items-center">
                <div
                  className={cn(
                    'w-10 h-10 rounded-full flex items-center justify-center text-sm font-semibold border-2 transition-all duration-300',
                    isCompleted && 'bg-primary-500 border-primary-500 text-white shadow-lg shadow-primary-500/30',
                    isActive && 'border-primary-500 text-primary-400 bg-primary-500/10 shadow-lg shadow-primary-500/20',
                    !isCompleted && !isActive && 'border-dark-600 text-dark-500 bg-dark-800/50'
                  )}
                >
                  {isCompleted ? <Check className="w-5 h-5" /> : stepNum}
                </div>
                {labels[i] && (
                  <span
                    className={cn(
                      'mt-2 text-xs font-medium whitespace-nowrap',
                      isCompleted || isActive ? 'text-dark-200' : 'text-dark-500'
                    )}
                  >
                    {labels[i]}
                  </span>
                )}
              </div>

              {/* Connecting line */}
              {i < totalSteps - 1 && (
                <div className="flex-1 mx-3 h-0.5 rounded-full overflow-hidden bg-dark-700">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      isCompleted ? 'w-full bg-primary-500' : 'w-0 bg-primary-500'
                    )}
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
