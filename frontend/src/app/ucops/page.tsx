'use client';

import {
  Phone,
  PhoneOff,
  Activity,
  Users,
  Video,
  MessageSquare,
  AlertTriangle,
} from 'lucide-react';
import { MetricCard } from '@/components/modules/MetricCard';
import { StatusBadge, StatusDot } from '@/components/ui/StatusDot';

export default function UCOpsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-text">UC Ops</h1>
        <p className="text-dark-muted">Unified Communications monitoring and quality management</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Mean MOS"
          value="4.2"
          trend={{ value: 2, isPositive: true }}
          icon={Activity}
          status="healthy"
          subtitle="Voice quality score"
        />
        <MetricCard
          title="Active Calls"
          value="342"
          trend={{ value: 15, isPositive: true }}
          icon={Phone}
          status="healthy"
          subtitle="Across all systems"
        />
        <MetricCard
          title="Call Drop Rate"
          value="0.3%"
          trend={{ value: -0.1, isPositive: true }}
          icon={PhoneOff}
          status="healthy"
          subtitle="Last 24 hours"
        />
        <MetricCard
          title="Video Meetings"
          value="89"
          trend={{ value: 12, isPositive: true }}
          icon={Video}
          status="healthy"
          subtitle="Currently active"
        />
      </div>

      {/* System Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Communication Systems</h2>
          <div className="space-y-3">
            <SystemStatusRow
              name="Cisco CUCM"
              status="healthy"
              activeUsers={1247}
              callVolume="High"
            />
            <SystemStatusRow
              name="Microsoft Teams"
              status="healthy"
              activeUsers={3421}
              callVolume="Medium"
            />
            <SystemStatusRow
              name="Zoom"
              status="healthy"
              activeUsers={892}
              callVolume="Medium"
            />
            <SystemStatusRow
              name="Jabber"
              status="warning"
              activeUsers={456}
              callVolume="Low"
            />
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Quality Metrics</h2>
          <div className="space-y-4">
            <QualityMetricRow name="Jitter" value="12ms" threshold="<30ms" status="healthy" />
            <QualityMetricRow name="Latency" value="45ms" threshold="<100ms" status="healthy" />
            <QualityMetricRow name="Packet Loss" value="0.2%" threshold="<1%" status="healthy" />
            <QualityMetricRow name="MOS Score" value="4.2" threshold=">3.5" status="healthy" />
          </div>
        </div>
      </div>

      {/* Recent Issues */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark-text">Recent Quality Issues</h2>
          <StatusBadge status="warning" label="3 Issues" />
        </div>
        <div className="space-y-3">
          <QualityIssueRow
            system="Jabber"
            issue="Elevated jitter detected"
            affected={23}
            time="15 minutes ago"
            severity="warning"
          />
          <QualityIssueRow
            system="Teams"
            issue="Intermittent audio drops"
            affected={8}
            time="1 hour ago"
            severity="medium"
          />
          <QualityIssueRow
            system="CUCM"
            issue="Call setup delays"
            affected={45}
            time="2 hours ago"
            severity="low"
          />
        </div>
      </div>
    </div>
  );
}

function SystemStatusRow({
  name,
  status,
  activeUsers,
  callVolume,
}: {
  name: string;
  status: 'healthy' | 'warning' | 'critical';
  activeUsers: number;
  callVolume: string;
}) {
  return (
    <div className="flex items-center justify-between p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center gap-3">
        <StatusDot status={status} />
        <span className="text-sm font-medium text-dark-text">{name}</span>
      </div>
      <div className="flex items-center gap-4 text-xs text-dark-muted">
        <span>{activeUsers.toLocaleString()} users</span>
        <span>Volume: {callVolume}</span>
      </div>
    </div>
  );
}

function QualityMetricRow({
  name,
  value,
  threshold,
  status,
}: {
  name: string;
  value: string;
  threshold: string;
  status: 'healthy' | 'warning' | 'critical';
}) {
  return (
    <div className="flex items-center justify-between p-3 bg-dark-bg rounded-lg">
      <div>
        <span className="text-sm font-medium text-dark-text">{name}</span>
        <p className="text-xs text-dark-muted">Threshold: {threshold}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-lg font-bold text-dark-text">{value}</span>
        <StatusDot status={status} />
      </div>
    </div>
  );
}

function QualityIssueRow({
  system,
  issue,
  affected,
  time,
  severity,
}: {
  system: string;
  issue: string;
  affected: number;
  time: string;
  severity: 'critical' | 'warning' | 'medium' | 'low';
}) {
  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-dark-text">{system}</span>
          <StatusBadge
            status={severity === 'critical' || severity === 'warning' ? 'warning' : 'healthy'}
            label={severity}
          />
        </div>
        <span className="text-xs text-dark-muted">{time}</span>
      </div>
      <p className="text-sm text-dark-muted">{issue}</p>
      <p className="text-xs text-dark-muted mt-1">{affected} users affected</p>
    </div>
  );
}
