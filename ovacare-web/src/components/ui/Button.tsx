import React from 'react';
import { Loader2 } from 'lucide-react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'splash';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  leftIcon,
  rightIcon,
  children,
  className = '',
  disabled,
  type = 'button',
  ...rest
}) => {
  const base =
    'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#A154FC]/50 focus-visible:ring-offset-2 disabled:opacity-55 disabled:cursor-not-allowed cursor-pointer active:scale-[0.99]';

  const variants: Record<NonNullable<ButtonProps['variant']>, string> = {
    primary: 'bg-ova-button text-white shadow-[0_8px_20px_-6px_rgba(125,82,217,0.5)] hover:shadow-[0_12px_24px_-6px_rgba(125,82,217,0.6)]',
    splash: 'bg-ova-splash-button text-white shadow-[0_10px_28px_-6px_rgba(139,49,232,0.55)] hover:brightness-105',
    secondary: 'bg-[#F0E6FF] text-[#4D2680] hover:bg-[#E6DCFA]',
    outline: 'border border-[#CCBFF2] bg-white text-[#4D2680] hover:bg-[#F8F3FF] hover:border-[#A154FC]/60',
    ghost: 'text-[#4D2680] hover:bg-[#F0E6FF]/70',
    danger: 'bg-rose-600 text-white hover:bg-rose-700 shadow-sm',
  };

  const sizes: Record<NonNullable<ButtonProps['size']>, string> = {
    sm: 'h-9 px-3.5 text-xs rounded-xl',
    md: 'h-11 px-5 text-sm rounded-2xl',
    lg: 'h-12 px-6 text-base rounded-2xl',
  };

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`${base} ${variants[variant]} ${sizes[size]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin shrink-0" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
};
