import React from 'react';

export default function Card({ as: Component = 'div', className = '', children, ...props }) {
  return (
    <Component
      className={`bg-white rounded-3xl p-6 shadow-[0_8px_30px_rgb(0,0,0,0.04)] ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
}

