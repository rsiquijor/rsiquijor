'use client';

import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatusDot } from '../ui/StatusDot';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  icon: LucideIcon;
  status?: 'healthy' | 'warning' | 'critical' | 'unknown';
  className?: string;
}

export function MetricCard({
  title,
  value,
  subtitle,
  trend,
  icon: Icon,
  status,
  className,
}: MetricCardProps) {
  return (
    <div className={cn('card card-hover', className)}>
      <div className="flex items-start justify-between mb-3">
        <div className="p-2 rounded-lg bg-dark-bg">
          <Icon className="w-5 h-5 text-brand-primary" />
        </div>
        {status && <StatusDot status={status} size="lg" />}
      </div>

      <div className="space-y-1">
        <p className="text-sm text-dark-muted">{title}</p>
        <div className="flex items-end gap-2">
          <span className="text-2xl font-bold text-dark-text">{value}</span>
          {trend && (
            <span
              className={cn(
                'flex items-center text-sm font-medium',
                trend.isPositive ? 'text-status-healthy' : 'text-status-critical'
              )}
            >
              {trend.isPositive ? (
                <TrendingUp className="w-4 h-4 mr-0.5" />
              ) : (
                <TrendingDown className="w-4 h-4 mr-0.5" />
              )}
              {Math.abs(trend.value)}%
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs text-dark-muted">{subtitle}</p>
        )}
      </div>
    </div>
  );
}
