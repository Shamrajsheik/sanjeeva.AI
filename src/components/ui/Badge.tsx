import React from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

interface BadgeProps {
  children: React.ReactNode;
  variant?: 'default' | 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info';
  size?: 'sm' | 'md' | 'lg';
  removable?: boolean;
  onRemove?: () => void;
  icon?: React.ReactNode;
  pulse?: boolean;
  className?: string;
}

export const Badge: React.FC<BadgeProps> = ({
  children,
  variant = 'default',
  size = 'md',
  removable = false,
  onRemove,
  icon,
  pulse = false,
  className,
}) => {
  const variantClasses = {
    default: 'bg-surface-200 dark:bg-surface-700 text-text-secondary',
    primary: 'bg-brand/10 text-brand-dark dark:bg-brand/20 dark:text-brand-light',
    secondary: 'bg-accent/10 text-accent-dark dark:bg-accent/20 dark:text-accent-light',
    success: 'bg-status-success/10 text-green-700 dark:bg-status-success/20 dark:text-green-300',
    warning: 'bg-status-warning/10 text-yellow-700 dark:bg-status-warning/20 dark:text-yellow-300',
    error: 'bg-status-error/10 text-red-700 dark:bg-status-error/20 dark:text-red-300',
    info: 'bg-status-info/10 text-blue-700 dark:bg-status-info/20 dark:text-blue-300',
  };

  const sizeClasses = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-sm',
    lg: 'px-3 py-1 text-base',
  };

  return (
    <motion.span
      className={cn(
        'inline-flex items-center gap-1 rounded-full font-medium transition-all duration-200',
        variantClasses[variant],
        sizeClasses[size],
        pulse && 'animate-pulse',
        className
      )}
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.05 }}
      transition={{ type: 'spring', stiffness: 500, damping: 30 }}
    >
      {icon && <span className="flex-shrink-0">{icon}</span>}
      {children}
      {removable && (
        <button
          onClick={onRemove}
          className="ml-1 -mr-1 p-0.5 rounded-full hover:bg-black/10 dark:hover:bg-white/10 transition-colors"
        >
          <X className={cn(
            size === 'sm' && 'h-2.5 w-2.5',
            size === 'md' && 'h-3 w-3',
            size === 'lg' && 'h-4 w-4'
          )} />
        </button>
      )}
    </motion.span>
  );
};

interface BadgeGroupProps {
  children: React.ReactNode;
  className?: string;
}

export const BadgeGroup: React.FC<BadgeGroupProps> = ({ children, className }) => {
  return (
    <div className={cn('flex flex-wrap gap-2', className)}>
      {children}
    </div>
  );
};

