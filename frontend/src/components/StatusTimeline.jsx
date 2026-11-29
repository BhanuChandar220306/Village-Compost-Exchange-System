import React from 'react';
import { Check, Clock, UserCheck, Truck, CheckCircle2, XCircle } from 'lucide-react';

export default function StatusTimeline({ status }) {
  if (status === 'CANCELLED') {
    return (
      <div className="flex items-center gap-2 p-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-600 text-xs font-medium">
        <XCircle className="w-4 h-4 text-gray-500 shrink-0" />
        <span>This pickup request was cancelled by the household prior to collection.</span>
      </div>
    );
  }

  if (status === 'REJECTED') {
    return (
      <div className="flex items-center gap-2 p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-medium">
        <XCircle className="w-4 h-4 text-red-500 shrink-0" />
        <span>This request was rejected. Please contact the panchayat coordinator.</span>
      </div>
    );
  }

  const steps = [
    { key: 'PENDING', label: 'Requested', icon: Clock },
    { key: 'ASSIGNED', label: 'Assigned', icon: UserCheck },
    { key: 'IN_PROGRESS', label: 'In Transit', icon: Truck },
    { key: 'COLLECTED', label: 'Collected', icon: CheckCircle2 },
  ];

  const statusOrder = ['PENDING', 'ASSIGNED', 'IN_PROGRESS', 'COLLECTED'];
  const currentIndex = statusOrder.indexOf(status);

  return (
    <div className="w-full py-2">
      <div className="flex items-center justify-between relative">
        {/* Background track line */}
        <div className="absolute left-4 right-4 top-1/2 -translate-y-1/2 h-1 bg-gray-200 -z-0" />
        {/* Active progress fill line */}
        <div
          className="absolute left-4 top-1/2 -translate-y-1/2 h-1 bg-forest-600 transition-all duration-500 -z-0"
          style={{
            width: currentIndex >= 0 ? `${(currentIndex / (steps.length - 1)) * 90}%` : '0%',
          }}
        />

        {steps.map((step, idx) => {
          const isDone = currentIndex >= idx;
          const isCurrent = currentIndex === idx;
          const Icon = step.icon;

          return (
            <div key={step.key} className="flex flex-col items-center relative z-10">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all shadow-xs ${
                  isCurrent
                    ? 'bg-forest-700 text-white ring-4 ring-forest-100 scale-110'
                    : isDone
                    ? 'bg-emerald-600 text-white'
                    : 'bg-white text-gray-400 border-2 border-gray-300'
                }`}
              >
                {isDone && !isCurrent ? <Check className="w-4 h-4" /> : <Icon className="w-3.5 h-3.5" />}
              </div>
              <span
                className={`text-[11px] mt-1.5 font-medium whitespace-nowrap ${
                  isCurrent ? 'text-forest-950 font-bold' : isDone ? 'text-emerald-700' : 'text-gray-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
