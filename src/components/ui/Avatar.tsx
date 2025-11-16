import React from 'react';
import { motion } from 'framer-motion';
import { cn, getInitials } from '@/lib/utils';

interface AvatarProps {
  src?: string;
  alt?: string;
  name?: string;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  status?: 'online' | 'offline' | 'busy' | 'away';
  className?: string;
  onClick?: () => void;
  interactive?: boolean;
}

export const Avatar: React.FC<AvatarProps> = ({
  src,
  alt,
  name,
  size = 'md',
  status,
  className,
  onClick,
  interactive = false,
}) => {
  const sizeClasses = {
    xs: 'h-6 w-6 text-xs',
    sm: 'h-8 w-8 text-sm',
    md: 'h-10 w-10 text-base',
    lg: 'h-12 w-12 text-lg',
    xl: 'h-16 w-16 text-xl',
  };

  const statusColors = {
    online: 'bg-status-success',
    offline: 'bg-surface-400 dark:bg-surface-600',
    busy: 'bg-status-error',
    away: 'bg-status-warning',
  };

  const statusSizes = {
    xs: 'h-1.5 w-1.5',
    sm: 'h-2 w-2',
    md: 'h-2.5 w-2.5',
    lg: 'h-3 w-3',
    xl: 'h-4 w-4',
  };

  return (
    <motion.div
      className={cn(
        'relative inline-flex items-center justify-center rounded-full overflow-hidden',
        'bg-surface-200 dark:bg-surface-700 text-text-secondary',
        sizeClasses[size],
        interactive && 'cursor-pointer hover:ring-2 hover:ring-brand/50 transition-all duration-200',
        className
      )}
      onClick={onClick}
      whileHover={interactive ? { scale: 1.05 } : undefined}
      whileTap={interactive ? { scale: 0.95 } : undefined}
    >
      {src ? (
        <img 
          src={src} 
          alt={alt || name || 'Avatar'} 
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="font-medium">
          {name ? getInitials(name) : '?'}
        </span>
      )}
      
      {status && (
        <motion.span
          className={cn(
            'absolute bottom-0 right-0 rounded-full border-2 border-surface dark:border-surface-100',
            statusColors[status],
            statusSizes[size]
          )}
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 500, damping: 30 }}
        >
          {status === 'online' && (
            <span className="absolute inset-0 rounded-full bg-status-success animate-ping opacity-75" />
          )}
        </motion.span>
      )}
    </motion.div>
  );
};

interface AvatarGroupProps {
  children: React.ReactNode;
  max?: number;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

export const AvatarGroup: React.FC<AvatarGroupProps> = ({
  children,
  max = 3,
  size = 'md',
  className,
}) => {
  const childrenArray = React.Children.toArray(children);
  const visibleChildren = childrenArray.slice(0, max);
  const remainingCount = childrenArray.length - max;

  const overlapClasses = {
    xs: '-space-x-2',
    sm: '-space-x-2.5',
    md: '-space-x-3',
    lg: '-space-x-3.5',
    xl: '-space-x-4',
  };

  return (
    <div className={cn('flex items-center', overlapClasses[size], className)}>
      {visibleChildren.map((child, index) => (
        <div 
          key={index} 
          className="relative ring-2 ring-surface dark:ring-surface-100 rounded-full"
          style={{ zIndex: max - index }}
        >
          {child}
        </div>
      ))}
      {remainingCount > 0 && (
        <div 
          className={cn(
            'relative flex items-center justify-center rounded-full',
            'bg-surface-300 dark:bg-surface-600 text-text-secondary',
            'ring-2 ring-surface dark:ring-surface-100',
            size === 'xs' && 'h-6 w-6 text-xs',
            size === 'sm' && 'h-8 w-8 text-sm',
            size === 'md' && 'h-10 w-10 text-base',
            size === 'lg' && 'h-12 w-12 text-lg',
            size === 'xl' && 'h-16 w-16 text-xl'
          )}
        >
          <span className="font-medium">+{remainingCount}</span>
        </div>
      )}
    </div>
  );
};

