import React from 'react';
import { clsx } from 'clsx';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'outline' | 'elevated';
}

export const Card: React.FC<CardProps> = ({
  children,
  variant = 'default',
  className,
  ...props
}) => {
  const variants = {
    default: 'bg-white border border-gray-200',
    outline: 'bg-transparent border-2 border-gray-300',
    elevated: 'bg-white shadow-lg border-0'
  };

  return (
    <div
      className={clsx(
        'rounded-lg p-4',
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
};