'use client';

import {
  Plug,
  CheckCircle,
  XCircle,
  Clock,
  Settings,
  RefreshCw,
} from 'lucide-react';
import { StatusDot, StatusBadge } from '@/components/ui/StatusDot';

const integrations = [
  {
    category: 'Observability',
    items: [
      { name: 'Prometheus', status: 'connected', lastSync: '2 min ago', metrics: '1.2M/day' },
      { name: 'Datadog', status: 'connected', lastSync: '5 min ago', metrics: '890K/day' },
      { name: 'Splunk', status: 'connected', lastSync: '10 min ago', metrics: '2.1M/day' },
      { name: 'New Relic', status: 'disconnected', lastSync: 'Never', metrics: '-' },
      { name: 'Elastic/ELK', status: 'connected', lastSync: '3 min ago', metrics: '3.4M/day' },
    ],
  },
  {
    category: 'ITSM & Alerting',
    items: [
      { name: 'ServiceNow', status: 'connected', lastSync: '1 min ago', metrics: '156 tickets/day' },
      { name: 'PagerDuty', status: 'connected', lastSync: '30 sec ago', metrics: '45 alerts/day' },
      { name: 'Opsgenie', status: 'pending', lastSync: 'Configuring...', metrics: '-' },
      { name: 'Jira Service Mgmt', status: 'connected', lastSync: '5 min ago', metrics: '89 tickets/day' },
    ],
  },
  {
    category: 'Cloud Providers',
    items: [
      { name: 'AWS', status: 'connected', lastSync: '1 min ago', metrics: '847 resources' },
      { name: 'Google Cloud', status: 'connected', lastSync: '2 min ago', metrics: '312 resources' },
      { name: 'Microsoft Azure', status: 'connected', lastSync: '3 min ago', metrics: '156 resources' },
    ],
  },
  {
    category: 'Communication',
    items: [
      { name: 'Slack', status: 'connected', lastSync: '1 min ago', metrics: '12 channels' },
      { name: 'Microsoft Teams', status: 'connected', lastSync: '2 min ago', metrics: '8 channels' },
      { name: 'Email (SMTP)', status: 'connected', lastSync: '5 min ago', metrics: '234 sent/day' },
    ],
  },
  {
    category: 'Data Platforms',
    items: [
      { name: 'Snowflake', status: 'connected', lastSync: '15 min ago', metrics: '45 tables' },
      { name: 'BigQuery', status: 'connected', lastSync: '20 min ago', metrics: '32 datasets' },
      { name: 'Databricks', status: 'connected', lastSync: '30 min ago', metrics: '18 notebooks' },
    ],
  },
  {
    category: 'Version Control',
    items: [
      { name: 'GitHub', status: 'connected', lastSync: '1 min ago', metrics: '24 repos' },
      { name: 'GitLab', status: 'disconnected', lastSync: 'Never', metrics: '-' },
    ],
  },
];

export default function IntegrationsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-text">Enterprise Interfaces</h1>
          <p className="text-dark-muted">Manage integrations with external systems</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors">
          <Plug className="w-4 h-4" />
          Add Integration
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="card text-center">
          <p className="text-3xl font-bold text-status-healthy">18</p>
          <p className="text-sm text-dark-muted">Connected</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-status-warning">1</p>
          <p className="text-sm text-dark-muted">Pending</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-status-critical">2</p>
          <p className="text-sm text-dark-muted">Disconnected</p>
        </div>
        <div className="card text-center">
          <p className="text-3xl font-bold text-dark-text">8.5M</p>
          <p className="text-sm text-dark-muted">Events/day</p>
        </div>
      </div>

      {/* Integration Categories */}
      {integrations.map((category) => (
        <div key={category.category} className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">{category.category}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {category.items.map((item) => (
              <IntegrationCard key={item.name} {...item} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function IntegrationCard({
  name,
  status,
  lastSync,
  metrics,
}: {
  name: string;
  status: 'connected' | 'disconnected' | 'pending';
  lastSync: string;
  metrics: string;
}) {
  const statusConfig = {
    connected: { icon: CheckCircle, color: 'text-status-healthy', label: 'Connected', dot: 'healthy' as const },
    disconnected: { icon: XCircle, color: 'text-status-critical', label: 'Disconnected', dot: 'critical' as const },
    pending: { icon: Clock, color: 'text-status-warning', label: 'Pending', dot: 'warning' as const },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className="p-4 bg-dark-bg rounded-lg border border-dark-border hover:border-brand-primary/50 transition-colors">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-dark-card flex items-center justify-center">
            <Plug className="w-5 h-5 text-brand-primary" />
          </div>
          <div>
            <p className="text-sm font-medium text-dark-text">{name}</p>
            <div className="flex items-center gap-1 mt-0.5">
              <StatusDot status={config.dot} size="sm" />
              <span className={`text-xs ${config.color}`}>{config.label}</span>
            </div>
          </div>
        </div>
        <button className="p-2 text-dark-muted hover:text-dark-text hover:bg-dark-card rounded-lg transition-colors">
          <Settings className="w-4 h-4" />
        </button>
      </div>

      <div className="flex items-center justify-between text-xs text-dark-muted">
        <span>Last sync: {lastSync}</span>
        <span>{metrics}</span>
      </div>

      {status === 'connected' && (
        <button className="w-full mt-3 flex items-center justify-center gap-2 py-2 text-xs text-dark-muted hover:text-dark-text bg-dark-card rounded-lg transition-colors">
          <RefreshCw className="w-3 h-3" />
          Sync Now
        </button>
      )}

      {status === 'disconnected' && (
        <button className="w-full mt-3 py-2 text-xs text-brand-primary hover:bg-brand-primary/10 bg-dark-card rounded-lg transition-colors">
          Connect
        </button>
      )}
    </div>
  );
}
