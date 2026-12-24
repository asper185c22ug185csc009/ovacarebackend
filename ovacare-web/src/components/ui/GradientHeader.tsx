import React from 'react';
import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface GradientHeaderProps {
  eyebrow?: string;
  title: string;
  subtitle?: string;
  backTo?: string;
  right?: React.ReactNode;
  variant?: 'header' | 'greeting';
}

export const GradientHeader: React.FC<GradientHeaderProps> = ({
  eyebrow,
  title,
  subtitle,
  backTo,
  right,
  variant = 'header',
}) => {
  const navigate = useNavigate();

  return (
    <div
      className={`relative overflow-hidden rounded-3xl p-6 sm:p-7 text-white shadow-[var(--shadow-ova-lg)] ${
        variant === 'greeting' ? 'bg-ova-greeting' : 'bg-ova-header'
      }`}
    >
      {/* Subtle decorative rings inspired by SwiftUI cards */}
      <div className="pointer-events-none absolute -right-10 -top-12 h-40 w-40 rounded-full bg-white/12" />
      <div className="pointer-events-none absolute right-20 -bottom-14 h-32 w-32 rounded-full bg-white/10" />

      <div className="relative flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1.5">
          {backTo && (
            <button
              type="button"
              onClick={() => navigate(backTo)}
              className="mb-2 inline-flex items-center gap-1.5 rounded-full bg-white/18 px-3 py-1 text-xs font-semibold text-white backdrop-blur-sm hover:bg-white/28 transition cursor-pointer"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back
            </button>
          )}
          {eyebrow && <p className="text-xs sm:text-sm font-medium text-white/85">{eyebrow}</p>}
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{title}</h1>
          {subtitle && <p className="text-sm text-white/90 max-w-xl">{subtitle}</p>}
        </div>
        {right && <div className="shrink-0">{right}</div>}
      </div>
    </div>
  );
};
