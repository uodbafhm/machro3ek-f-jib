
import React from 'react';

interface Props {
  size?: 'sm' | 'md' | 'lg';
}

const LoadingSpinner: React.FC<Props> = ({ size = 'md' }) => {
  const sizeClasses = {
    sm: 'w-5 h-5 border-2',
    md: 'w-8 h-8 border-3',
    lg: 'w-12 h-12 border-4'
  };

  return (
    <div className={`${sizeClasses[size]} border-slate-200 border-t-emerald-600 rounded-full animate-spin`}></div>
  );
};

export default LoadingSpinner;
