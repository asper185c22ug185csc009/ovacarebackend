import React from 'react';

export const Skeleton: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div
    className={`animate-pulse rounded-2xl bg-gradient-to-r from-[#F0E6FF] via-[#F7F2FF] to-[#F0E6FF] ${className}`}
  />
);
