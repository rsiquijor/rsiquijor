'use client';

import {
  Activity,
  AlertTriangle,
  Clock,
  TrendingUp,
  TrendingDown,
  CheckCircle,
  XCircle,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Target,
  Timer,
  BarChart3,
} from 'lucide-react';
import { StatusDot, StatusBadge } from '@/components/ui/StatusDot';
import { MetricCard } from '@/components/modules/MetricCard';
import { IncidentList } from '@/components/modules/IncidentList';
import { ModuleHealthGrid } from '@/components/modules/ModuleHealthGrid';
import { SLOBurnChart } from '@/components/charts/SLOBurnChart';

export default function DashboardPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-dark-text">Dashboard</h1>
          <p className="text-dark-muted">Cross-domain operational health overview</p>
        </div>
        <div className="flex items-center gap-2 text-sm text-dark-muted">
          <span className="flex items-center gap-1">
            <span className="w-2 h-2 rounded-full bg-status-healthy animate-pulse"></span>
            Live
          </span>
          <span>|</span>
          <span>Last updated: just now</span>
        </div>
      </div>

      {/* Key Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Active Incidents"
          value="3"
          trend={{ value: -25, isPositive: true }}
          icon={AlertTriangle}
          status="warning"
          subtitle="1 critical, 2 high"
        />
        <MetricCard
          title="MTTD"
          value="2.3m"
          trend={{ value: 15, isPositive: true }}
          icon={Timer}
          status="healthy"
          subtitle="Mean time to detect"
        />
        <MetricCard
          title="MTTR"
          value="18m"
          trend={{ value: -8, isPositive: true }}
          icon={Clock}
          status="healthy"
          subtitle="Mean time to resolve"
        />
        <MetricCard
          title="Automation Rate"
          value="67%"
          trend={{ value: 12, isPositive: true }}
          icon={Zap}
          status="healthy"
          subtitle="Auto-resolved incidents"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Module Health Status */}
        <div className="lg:col-span-2">
          <ModuleHealthGrid />
        </div>

        {/* SLO Overview */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-dark-text">SLO Status</h2>
            <button className="text-sm text-brand-primary hover:underline">View all</button>
          </div>
          <div className="space-y-4">
            <SLOItem
              name="Checkout API"
              current={99.2}
              target={99.5}
              burnRate={1.8}
              status="warning"
            />
            <SLOItem
              name="Payment Service"
              current={99.95}
              target={99.9}
              burnRate={0.2}
              status="healthy"
            />
            <SLOItem
              name="User Auth"
              current={99.99}
              target={99.9}
              burnRate={0.1}
              status="healthy"
            />
            <SLOItem
              name="Inventory API"
              current={98.5}
              target={99.5}
              burnRate={3.2}
              status="critical"
            />
          </div>
        </div>
      </div>

      {/* Incidents and Automations */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Incidents */}
        <IncidentList />

        {/* Recent Automations */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-dark-text">Recent Automations</h2>
            <button className="text-sm text-brand-primary hover:underline">View all</button>
          </div>
          <div className="space-y-3">
            <AutomationItem
              name="Scale read replicas"
              service="postgres-cluster"
              status="completed"
              time="5 minutes ago"
            />
            <AutomationItem
              name="Restart unhealthy pods"
              service="checkout-service"
              status="completed"
              time="12 minutes ago"
            />
            <AutomationItem
              name="Clear cache"
              service="redis-cluster"
              status="running"
              time="In progress"
            />
            <AutomationItem
              name="Rollback deployment"
              service="payment-gateway"
              status="pending_approval"
              time="Awaiting approval"
            />
          </div>
        </div>
      </div>

      {/* Error Budget Burn */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark-text">Error Budget Burn (30 days)</h2>
          <div className="flex items-center gap-4 text-sm">
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-brand-primary"></span>
              Consumed
            </span>
            <span className="flex items-center gap-1">
              <span className="w-3 h-3 rounded bg-dark-border"></span>
              Remaining
            </span>
          </div>
        </div>
        <SLOBurnChart />
      </div>
    </div>
  );
}

function SLOItem({
  name,
  current,
  target,
  burnRate,
  status
}: {
  name: string;
  current: number;
  target: number;
  burnRate: number;
  status: 'healthy' | 'warning' | 'critical';
}) {
  const isAboveTarget = current >= target;
  const budgetPercent = Math.min(100, Math.max(0, ((current - (100 - target)) / target) * 100));

  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-dark-text">{name}</span>
        <StatusBadge status={status} label={`${current}%`} />
      </div>
      <div className="flex items-center gap-2 text-xs text-dark-muted">
        <span>Target: {target}%</span>
        <span>|</span>
        <span className={burnRate > 1 ? 'text-status-warning' : ''}>
          Burn rate: {burnRate}x
        </span>
      </div>
      <div className="mt-2 h-1.5 bg-dark-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            status === 'critical'
              ? 'bg-status-critical'
              : status === 'warning'
              ? 'bg-status-warning'
              : 'bg-status-healthy'
          }`}
          style={{ width: `${budgetPercent}%` }}
        />
      </div>
    </div>
  );
}

function AutomationItem({
  name,
  service,
  status,
  time,
}: {
  name: string;
  service: string;
  status: 'completed' | 'running' | 'failed' | 'pending_approval';
  time: string;
}) {
  const statusConfig = {
    completed: { icon: CheckCircle, color: 'text-status-healthy', label: 'Completed' },
    running: { icon: Activity, color: 'text-brand-primary', label: 'Running' },
    failed: { icon: XCircle, color: 'text-status-critical', label: 'Failed' },
    pending_approval: { icon: Clock, color: 'text-status-warning', label: 'Pending' },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className="flex items-center gap-3 p-3 bg-dark-bg rounded-lg">
      <div className={`p-2 rounded-lg bg-dark-card ${config.color}`}>
        <Icon className="w-4 h-4" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-dark-text truncate">{name}</p>
        <p className="text-xs text-dark-muted truncate">{service}</p>
      </div>
      <div className="text-right">
        <p className={`text-xs font-medium ${config.color}`}>{config.label}</p>
        <p className="text-xs text-dark-muted">{time}</p>
      </div>
    </div>
  );
}
