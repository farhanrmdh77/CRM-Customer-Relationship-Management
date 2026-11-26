import React from 'react';

const VARIANTS = {
  primary:
    'bg-indigo-600 hover:bg-indigo-700 text-white shadow-md shadow-indigo-500/20 disabled:bg-slate-200 disabled:text-slate-400 disabled:shadow-none',
  secondary:
    'bg-indigo-50 hover:bg-indigo-100 text-indigo-600 disabled:bg-slate-100 disabled:text-slate-400',
  neutral:
    'bg-slate-50 hover:bg-slate-100 text-slate-600 disabled:bg-slate-100 disabled:text-slate-400',
  white:
    'bg-white text-indigo-600 hover:bg-indigo-50 shadow-sm',
};

const SIZES = {
  sm: 'px-3.5 py-1.5 text-xs rounded-lg',
  md: 'px-4 py-2.5 text-xs rounded-xl',
  lg: 'px-5 py-3 text-xs rounded-xl',
};

export default function Button({
  type = 'button',
  variant = 'primary',
  size = 'md',
  className = '',
  children,
  ...props
}) {
  const variantClasses = VARIANTS[variant] || VARIANTS.primary;
  const sizeClasses = SIZES[size] || SIZES.md;

  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 font-semibold transition focus:outline-none focus:ring-2 focus:ring-indigo-500/30 ${variantClasses} ${sizeClasses} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

