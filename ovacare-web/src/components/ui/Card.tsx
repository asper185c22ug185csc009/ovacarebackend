import React from 'react';

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  padded?: boolean;
  interactive?: boolean;
}

export const Card: React.FC<CardProps> = ({
  padded = true,
  interactive = false,
  className = '',
  children,
  ...rest
}) => {
  return (
    <div
      className={`rounded-3xl bg-white border border-[#EDE3FF] shadow-[var(--shadow-card)] ${
        padded ? 'p-5 sm:p-6' : ''
      } ${
        interactive
          ? 'transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-ova)] hover:border-[#D9C7FF]'
          : ''
      } ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
};
