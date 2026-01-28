'use client';

import { cn } from '@/lib/utils';

type Status = 'healthy' | 'warning' | 'critical' | 'unknown';

interface StatusDotProps {
  status: Status;
  size?: 'sm' | 'md' | 'lg';
  pulse?: boolean;
  className?: string;
}

const sizeClasses = {
  sm: 'w-2 h-2',
  md: 'w-2.5 h-2.5',
  lg: 'w-3 h-3',
};

export function StatusDot({ status, size = 'md', pulse = true, className }: StatusDotProps) {
  return (
    <span
      className={cn(
        'status-dot',
        sizeClasses[size],
        {
          'status-dot-healthy': status === 'healthy',
          'status-dot-warning': status === 'warning',
          'status-dot-critical': status === 'critical',
          'status-dot-unknown': status === 'unknown',
        },
        className
      )}
      role="status"
      aria-label={`Status: ${status}`}
    />
  );
}

interface StatusBadgeProps {
  status: Status;
  label?: string;
  className?: string;
}

export function StatusBadge({ status, label, className }: StatusBadgeProps) {
  const statusLabels: Record<Status, string> = {
    healthy: 'Healthy',
    warning: 'Warning',
    critical: 'Critical',
    unknown: 'Unknown',
  };

  const statusColors: Record<Status, string> = {
    healthy: 'bg-status-healthy/20 text-status-healthy border-status-healthy/30',
    warning: 'bg-status-warning/20 text-status-warning border-status-warning/30',
    critical: 'bg-status-critical/20 text-status-critical border-status-critical/30',
    unknown: 'bg-status-unknown/20 text-status-unknown border-status-unknown/30',
  };

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-xs font-medium border',
        statusColors[status],
        className
      )}
    >
      <StatusDot status={status} size="sm" />
      {label || statusLabels[status]}
    </span>
  );
}
