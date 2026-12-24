import React from 'react';
import { Stethoscope, User } from 'lucide-react';
import type { UserRole } from '../types';

interface RoleToggleProps {
  value: UserRole;
  onChange: (role: UserRole) => void;
}

export const RoleToggle: React.FC<RoleToggleProps> = ({ value, onChange }) => {
  const roles: Array<{ id: UserRole; label: string; icon: React.ReactNode }> = [
    { id: 'Patient', label: 'Patient', icon: <User className="h-4 w-4" /> },
    { id: 'Doctor', label: 'Doctor', icon: <Stethoscope className="h-4 w-4" /> },
  ];

  return (
    <div
      className="grid grid-cols-2 gap-1 rounded-2xl border border-[#CCBFF2] bg-white/90 p-1 shadow-sm"
      role="tablist"
      aria-label="Select account role"
    >
      {roles.map((r) => {
        const active = value === r.id;
        return (
          <button
            key={r.id}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(r.id)}
            className={`flex items-center justify-center gap-2 rounded-xl py-2.5 text-sm font-semibold transition-all duration-200 cursor-pointer ${
              active
                ? 'bg-ova-button text-white shadow-[0_6px_14px_-4px_rgba(125,82,217,0.55)]'
                : 'text-[#7D52D9] hover:bg-[#F3ECFF]'
            }`}
          >
            {r.icon}
            {r.label}
          </button>
        );
      })}
    </div>
  );
};
