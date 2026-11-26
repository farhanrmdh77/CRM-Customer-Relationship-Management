import React from 'react';

const TONES = {
  indigo: 'bg-indigo-50 text-indigo-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  neutral: 'bg-slate-100 text-slate-700',
  inverted: 'bg-white/20 text-white',
  whiteIndigo: 'bg-white text-indigo-600',
};

export default function Badge({ tone = 'indigo', className = '', children }) {
  const toneClasses = TONES[tone] || TONES.indigo;
  return (
    <span
      className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg ${toneClasses} ${className}`}
    >
      {children}
    </span>
  );
}

