'use client';

import {
  Server,
  Cpu,
  MemoryStick,
  HardDrive,
  Network,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Activity,
} from 'lucide-react';
import { MetricCard } from '@/components/modules/MetricCard';
import { StatusBadge, StatusDot } from '@/components/ui/StatusDot';

export default function SysOpsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-text">Sys Ops</h1>
        <p className="text-dark-muted">Host, VM, and container infrastructure monitoring</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Hosts"
          value="247"
          trend={{ value: 2, isPositive: true }}
          icon={Server}
          status="healthy"
          subtitle="3 unhealthy"
        />
        <MetricCard
          title="Avg CPU"
          value="42%"
          trend={{ value: 8, isPositive: false }}
          icon={Cpu}
          status="healthy"
          subtitle="Across all hosts"
        />
        <MetricCard
          title="Avg Memory"
          value="68%"
          trend={{ value: 5, isPositive: false }}
          icon={MemoryStick}
          status="warning"
          subtitle="12 hosts > 85%"
        />
        <MetricCard
          title="Disk Usage"
          value="54%"
          trend={{ value: 3, isPositive: false }}
          icon={HardDrive}
          status="healthy"
          subtitle="2 volumes > 80%"
        />
      </div>

      {/* Critical Alerts */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark-text flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-status-critical" />
            Critical Alerts
          </h2>
          <span className="px-2 py-1 text-xs font-medium bg-status-critical/20 text-status-critical rounded-full">
            3 Active
          </span>
        </div>
        <div className="space-y-3">
          <AlertRow
            host="prod-web-12"
            type="Kernel Panic"
            message="Kernel panic detected - not syncing: Fatal exception"
            time="15 minutes ago"
            severity="critical"
          />
          <AlertRow
            host="prod-db-03"
            type="High CPU"
            message="CPU utilization at 98% for > 10 minutes"
            time="23 minutes ago"
            severity="critical"
          />
          <AlertRow
            host="prod-cache-01"
            type="Memory Exhaustion"
            message="Memory usage at 94%, OOM killer active"
            time="45 minutes ago"
            severity="critical"
          />
        </div>
      </div>

      {/* Host Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Host Groups */}
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Host Groups</h2>
          <div className="space-y-3">
            <HostGroupRow
              name="Web Servers"
              total={48}
              healthy={47}
              warning={1}
              critical={0}
            />
            <HostGroupRow
              name="Application Servers"
              total={64}
              healthy={61}
              warning={2}
              critical={1}
            />
            <HostGroupRow
              name="Database Servers"
              total={24}
              healthy={22}
              warning={1}
              critical={1}
            />
            <HostGroupRow
              name="Cache Servers"
              total={16}
              healthy={15}
              warning={0}
              critical={1}
            />
            <HostGroupRow
              name="Queue Workers"
              total={32}
              healthy={32}
              warning={0}
              critical={0}
            />
            <HostGroupRow
              name="Kubernetes Nodes"
              total={63}
              healthy={63}
              warning={0}
              critical={0}
            />
          </div>
        </div>

        {/* Capacity Headroom */}
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Capacity Headroom</h2>
          <div className="space-y-4">
            <CapacityRow
              resource="CPU Capacity"
              used={42}
              available={58}
              trend="stable"
            />
            <CapacityRow
              resource="Memory Capacity"
              used={68}
              available={32}
              trend="increasing"
            />
            <CapacityRow
              resource="Disk Capacity"
              used={54}
              available={46}
              trend="stable"
            />
            <CapacityRow
              resource="Network Bandwidth"
              used={23}
              available={77}
              trend="stable"
            />
          </div>
        </div>
      </div>

      {/* Patch Status */}
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-4">Patch Compliance</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="p-4 bg-dark-bg rounded-lg text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-status-healthy" />
              <span className="text-2xl font-bold text-dark-text">218</span>
            </div>
            <p className="text-sm text-dark-muted">Fully Patched</p>
          </div>
          <div className="p-4 bg-dark-bg rounded-lg text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <Activity className="w-5 h-5 text-status-warning" />
              <span className="text-2xl font-bold text-dark-text">23</span>
            </div>
            <p className="text-sm text-dark-muted">Pending Updates</p>
          </div>
          <div className="p-4 bg-dark-bg rounded-lg text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <AlertTriangle className="w-5 h-5 text-status-critical" />
              <span className="text-2xl font-bold text-dark-text">6</span>
            </div>
            <p className="text-sm text-dark-muted">Critical CVEs</p>
          </div>
          <div className="p-4 bg-dark-bg rounded-lg text-center">
            <div className="flex items-center justify-center gap-2 mb-2">
              <span className="text-2xl font-bold text-status-healthy">94%</span>
            </div>
            <p className="text-sm text-dark-muted">Compliance Rate</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function AlertRow({
  host,
  type,
  message,
  time,
  severity,
}: {
  host: string;
  type: string;
  message: string;
  time: string;
  severity: 'critical' | 'warning' | 'info';
}) {
  return (
    <div className="p-3 bg-status-critical/10 border border-status-critical/30 rounded-lg">
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-dark-text">{host}</span>
          <StatusBadge status="critical" label={type} />
        </div>
        <span className="text-xs text-dark-muted">{time}</span>
      </div>
      <p className="text-sm text-dark-muted font-mono">{message}</p>
    </div>
  );
}

function HostGroupRow({
  name,
  total,
  healthy,
  warning,
  critical,
}: {
  name: string;
  total: number;
  healthy: number;
  warning: number;
  critical: number;
}) {
  const healthPercent = (healthy / total) * 100;

  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-dark-text">{name}</span>
        <span className="text-sm text-dark-muted">{total} hosts</span>
      </div>
      <div className="flex items-center gap-4 text-xs">
        <span className="flex items-center gap-1">
          <StatusDot status="healthy" size="sm" />
          {healthy}
        </span>
        <span className="flex items-center gap-1">
          <StatusDot status="warning" size="sm" />
          {warning}
        </span>
        <span className="flex items-center gap-1">
          <StatusDot status="critical" size="sm" />
          {critical}
        </span>
      </div>
      <div className="mt-2 h-1.5 bg-dark-border rounded-full overflow-hidden">
        <div
          className="h-full bg-status-healthy rounded-full"
          style={{ width: `${healthPercent}%` }}
        />
      </div>
    </div>
  );
}

function CapacityRow({
  resource,
  used,
  available,
  trend,
}: {
  resource: string;
  used: number;
  available: number;
  trend: 'stable' | 'increasing' | 'decreasing';
}) {
  const status = used > 80 ? 'critical' : used > 60 ? 'warning' : 'healthy';

  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-dark-text">{resource}</span>
        <span className={`text-xs ${
          trend === 'increasing' ? 'text-status-warning' : 'text-dark-muted'
        }`}>
          {trend === 'increasing' ? 'Trending up' : trend === 'decreasing' ? 'Trending down' : 'Stable'}
        </span>
      </div>
      <div className="flex items-center justify-between text-xs text-dark-muted mb-2">
        <span>Used: {used}%</span>
        <span>Available: {available}%</span>
      </div>
      <div className="h-2 bg-dark-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            status === 'critical'
              ? 'bg-status-critical'
              : status === 'warning'
              ? 'bg-status-warning'
              : 'bg-status-healthy'
          }`}
          style={{ width: `${used}%` }}
        />
      </div>
    </div>
  );
}
