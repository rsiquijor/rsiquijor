'use client';

import { AlertTriangle, Clock, ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatusBadge } from '../ui/StatusDot';

interface Incident {
  id: string;
  title: string;
  service: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  status: 'active' | 'investigating' | 'resolved';
  duration: string;
  assignee?: string;
}

const incidents: Incident[] = [
  {
    id: 'INC-4521',
    title: 'High error rate in checkout flow',
    service: 'checkout-service',
    severity: 'critical',
    status: 'active',
    duration: '45m',
    assignee: 'On-call Team',
  },
  {
    id: 'INC-4520',
    title: 'Elevated latency in payment gateway',
    service: 'payment-gateway',
    severity: 'high',
    status: 'investigating',
    duration: '1h 23m',
    assignee: 'Platform Team',
  },
  {
    id: 'INC-4519',
    title: 'Intermittent auth failures',
    service: 'user-auth',
    severity: 'medium',
    status: 'investigating',
    duration: '2h 15m',
  },
];

const severityConfig = {
  critical: { color: 'text-status-critical', bg: 'bg-status-critical/10', border: 'border-status-critical/30' },
  high: { color: 'text-orange-500', bg: 'bg-orange-500/10', border: 'border-orange-500/30' },
  medium: { color: 'text-status-warning', bg: 'bg-status-warning/10', border: 'border-status-warning/30' },
  low: { color: 'text-blue-400', bg: 'bg-blue-400/10', border: 'border-blue-400/30' },
};

export function IncidentList() {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold text-dark-text">Active Incidents</h2>
          <span className="px-2 py-0.5 text-xs font-medium bg-status-critical/20 text-status-critical rounded-full">
            {incidents.length}
          </span>
        </div>
        <button className="text-sm text-brand-primary hover:underline flex items-center gap-1">
          View all <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <div className="space-y-3">
        {incidents.map((incident) => (
          <IncidentCard key={incident.id} incident={incident} />
        ))}
      </div>
    </div>
  );
}

function IncidentCard({ incident }: { incident: Incident }) {
  const config = severityConfig[incident.severity];

  return (
    <div
      className={cn(
        'p-4 rounded-lg border transition-colors hover:bg-dark-bg/50 cursor-pointer',
        config.bg,
        config.border
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className={cn('text-xs font-mono', config.color)}>
              {incident.id}
            </span>
            <span className={cn(
              'px-1.5 py-0.5 text-xs font-medium rounded capitalize',
              config.bg,
              config.color
            )}>
              {incident.severity}
            </span>
          </div>
          <h3 className="text-sm font-medium text-dark-text mb-1 truncate">
            {incident.title}
          </h3>
          <p className="text-xs text-dark-muted">{incident.service}</p>
        </div>

        <div className="text-right flex-shrink-0">
          <div className="flex items-center gap-1 text-xs text-dark-muted mb-1">
            <Clock className="w-3 h-3" />
            {incident.duration}
          </div>
          <StatusBadge
            status={incident.status === 'active' ? 'critical' : incident.status === 'investigating' ? 'warning' : 'healthy'}
            label={incident.status}
          />
        </div>
      </div>

      {incident.assignee && (
        <div className="mt-2 pt-2 border-t border-dark-border/50 flex items-center justify-between">
          <span className="text-xs text-dark-muted">Assigned to</span>
          <span className="text-xs text-dark-text">{incident.assignee}</span>
        </div>
      )}
    </div>
  );
}
