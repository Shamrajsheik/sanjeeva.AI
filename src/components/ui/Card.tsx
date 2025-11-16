import React from 'react';
import { motion, HTMLMotionProps } from 'framer-motion';
import { cn } from '@/lib/utils';

interface CardProps extends HTMLMotionProps<"div"> {
  variant?: 'default' | 'interactive' | 'glass' | 'gradient';
  padding?: 'none' | 'sm' | 'md' | 'lg' | 'xl';
  hoverable?: boolean;
  glowOnHover?: boolean;
}

export const Card: React.FC<CardProps> = ({
  children,
  className,
  variant = 'default',
  padding = 'md',
  hoverable = false,
  glowOnHover = false,
  ...props
}) => {
  const paddingClasses = {
    none: '',
    sm: 'p-3',
    md: 'p-6',
    lg: 'p-8',
    xl: 'p-10',
  };

  const variantClasses = {
    default: 'bg-surface dark:bg-surface-100 border border-surface-200 dark:border-surface-700',
    interactive: 'bg-surface dark:bg-surface-100 border border-surface-200 dark:border-surface-700 cursor-pointer hover:border-brand/50 dark:hover:border-brand/30',
    glass: 'backdrop-blur-xl bg-surface/60 dark:bg-surface-100/60 border border-surface-200/50 dark:border-surface-700/50',
    gradient: 'bg-gradient-to-br from-surface via-surface-50 to-surface-100 dark:from-surface-100 dark:via-surface-200 dark:to-surface-300 border border-surface-200 dark:border-surface-700',
  };

  return (
    <motion.div
      className={cn(
        'rounded-2xl shadow-sm transition-all duration-300',
        variantClasses[variant],
        paddingClasses[padding],
        hoverable && 'hover:shadow-md hover:-translate-y-1',
        glowOnHover && 'hover:shadow-lg hover:shadow-brand/20 dark:hover:shadow-brand/10',
        className
      )}
      whileHover={hoverable ? { scale: 1.02 } : undefined}
      whileTap={hoverable ? { scale: 0.98 } : undefined}
      {...props}
    >
      {children}
    </motion.div>
  );
};

export const CardHeader: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <div className={cn('pb-4 border-b border-surface-200 dark:border-surface-700', className)}>
    {children}
  </div>
);

export const CardTitle: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <h3 className={cn('text-lg font-semibold text-text-primary', className)}>
    {children}
  </h3>
);

export const CardDescription: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <p className={cn('text-sm text-text-secondary mt-1', className)}>
    {children}
  </p>
);

export const CardContent: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <div className={cn('pt-4', className)}>
    {children}
  </div>
);

export const CardFooter: React.FC<{ children: React.ReactNode; className?: string }> = ({ 
  children, 
  className 
}) => (
  <div className={cn('pt-4 mt-4 border-t border-surface-200 dark:border-surface-700', className)}>
    {children}
  </div>
);

