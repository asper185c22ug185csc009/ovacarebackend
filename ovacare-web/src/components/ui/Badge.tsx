import React from 'react';

type BadgeTone = 'purple' | 'green' | 'amber' | 'red' | 'blue' | 'pink' | 'neutral' | 'teal';

const toneMap: Record<BadgeTone, string> = {
  purple: 'bg-[#F0E6FF] text-[#6B29CF] border-[#D9C7FF]',
  green: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  amber: 'bg-amber-50 text-amber-700 border-amber-200',
  red: 'bg-rose-50 text-rose-700 border-rose-200',
  blue: 'bg-sky-50 text-sky-700 border-sky-200',
  pink: 'bg-pink-50 text-pink-700 border-pink-200',
  teal: 'bg-teal-50 text-teal-700 border-teal-200',
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
};

interface BadgeProps {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}

export const Badge: React.FC<BadgeProps> = ({ tone = 'purple', className = '', children }) => (
  <span
    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${toneMap[tone]} ${className}`}
  >
    {children}
  </span>
);
