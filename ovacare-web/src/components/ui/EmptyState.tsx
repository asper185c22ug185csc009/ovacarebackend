import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action }) => (
  <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-[#D9C7FF] bg-white/80 px-6 py-12 text-center">
    <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F0E6FF] text-[#7D52D9]">
      {icon}
    </div>
    <h3 className="text-base font-bold text-[#2E1959]">{title}</h3>
    <p className="mt-1.5 max-w-sm text-sm text-slate-500">{description}</p>
    {action && <div className="mt-5">{action}</div>}
  </div>
);
