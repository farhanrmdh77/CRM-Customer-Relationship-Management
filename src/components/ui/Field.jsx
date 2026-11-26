import React from 'react';

export default function Field({
  id,
  label,
  hint,
  className = '',
  children,
}) {
  return (
    <div className={className}>
      {label && (
        <label
          htmlFor={id}
          className="block text-xs font-semibold text-slate-600 mb-1.5"
        >
          {label}
        </label>
      )}
      {children}
      {hint && <p className="text-xs text-slate-500 mt-1">{hint}</p>}
    </div>
  );
}

