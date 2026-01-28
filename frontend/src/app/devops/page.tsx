'use client';

import {
  GitBranch,
  GitCommit,
  GitPullRequest,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  Rocket,
} from 'lucide-react';
import { MetricCard } from '@/components/modules/MetricCard';
import { StatusBadge, StatusDot } from '@/components/ui/StatusDot';

export default function DevOpsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-text">Dev Ops</h1>
        <p className="text-dark-muted">CI/CD pipelines, deployments, and change management</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Deploy Frequency"
          value="12/day"
          trend={{ value: 20, isPositive: true }}
          icon={Rocket}
          status="healthy"
          subtitle="Last 7 days avg"
        />
        <MetricCard
          title="Lead Time"
          value="2.3h"
          trend={{ value: -15, isPositive: true }}
          icon={Clock}
          status="healthy"
          subtitle="Commit to deploy"
        />
        <MetricCard
          title="Failed Builds"
          value="2"
          trend={{ value: 1, isPositive: false }}
          icon={XCircle}
          status="warning"
          subtitle="Today"
        />
        <MetricCard
          title="Change Failure Rate"
          value="4.2%"
          trend={{ value: -0.8, isPositive: true }}
          icon={AlertTriangle}
          status="healthy"
          subtitle="Last 30 days"
        />
      </div>

      {/* Recent Deployments */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark-text">Recent Deployments</h2>
          <button className="text-sm text-brand-primary hover:underline">View all</button>
        </div>
        <div className="space-y-3">
          <DeploymentRow
            id="deploy-4521"
            service="checkout-service"
            version="v2.4.1"
            environment="production"
            status="failed"
            time="45 minutes ago"
            author="john.doe"
            hasIncident
          />
          <DeploymentRow
            id="deploy-4520"
            service="payment-gateway"
            version="v3.1.0"
            environment="production"
            status="success"
            time="2 hours ago"
            author="jane.smith"
          />
          <DeploymentRow
            id="deploy-4519"
            service="user-auth"
            version="v1.8.2"
            environment="production"
            status="success"
            time="4 hours ago"
            author="bob.wilson"
          />
          <DeploymentRow
            id="deploy-4518"
            service="inventory-api"
            version="v2.0.0"
            environment="staging"
            status="in_progress"
            time="In progress"
            author="alice.jones"
          />
        </div>
      </div>

      {/* Pipeline Status & Change Correlation */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">CI/CD Pipelines</h2>
          <div className="space-y-3">
            <PipelineRow
              name="checkout-service"
              branch="main"
              status="failed"
              duration="4m 23s"
              time="45 min ago"
            />
            <PipelineRow
              name="payment-gateway"
              branch="main"
              status="success"
              duration="6m 12s"
              time="2h ago"
            />
            <PipelineRow
              name="user-auth"
              branch="feature/oauth"
              status="running"
              duration="2m 45s"
              time="Running"
            />
            <PipelineRow
              name="inventory-api"
              branch="main"
              status="success"
              duration="3m 58s"
              time="4h ago"
            />
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Change-Incident Correlation</h2>
          <div className="p-4 bg-status-warning/10 border border-status-warning/30 rounded-lg mb-4">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-status-warning flex-shrink-0" />
              <div>
                <p className="text-sm font-medium text-dark-text">Potential Correlation Detected</p>
                <p className="text-xs text-dark-muted mt-1">
                  INC-4521 started 12 minutes after deploy-4521 to checkout-service
                </p>
              </div>
            </div>
          </div>
          <div className="space-y-3">
            <CorrelationRow
              incident="INC-4521"
              deployment="deploy-4521"
              confidence={92}
              recommendation="Consider rollback"
            />
            <CorrelationRow
              incident="INC-4518"
              deployment="deploy-4515"
              confidence={45}
              recommendation="Monitor"
            />
          </div>
        </div>
      </div>

      {/* Error Budget */}
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-4">Error Budget Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <ErrorBudgetCard
            service="checkout-service"
            consumed={78}
            remaining={22}
            burnRate={2.1}
          />
          <ErrorBudgetCard
            service="payment-gateway"
            consumed={23}
            remaining={77}
            burnRate={0.4}
          />
          <ErrorBudgetCard
            service="user-auth"
            consumed={45}
            remaining={55}
            burnRate={0.8}
          />
        </div>
      </div>
    </div>
  );
}

function DeploymentRow({
  id,
  service,
  version,
  environment,
  status,
  time,
  author,
  hasIncident = false,
}: {
  id: string;
  service: string;
  version: string;
  environment: string;
  status: 'success' | 'failed' | 'in_progress' | 'cancelled';
  time: string;
  author: string;
  hasIncident?: boolean;
}) {
  const statusConfig = {
    success: { icon: CheckCircle, color: 'text-status-healthy', label: 'Success' },
    failed: { icon: XCircle, color: 'text-status-critical', label: 'Failed' },
    in_progress: { icon: Clock, color: 'text-brand-primary', label: 'In Progress' },
    cancelled: { icon: XCircle, color: 'text-dark-muted', label: 'Cancelled' },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className={`p-3 rounded-lg ${hasIncident ? 'bg-status-critical/10 border border-status-critical/30' : 'bg-dark-bg'}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${config.color}`} />
          <span className="text-sm font-mono text-dark-muted">{id}</span>
          {hasIncident && (
            <span className="px-1.5 py-0.5 text-xs bg-status-critical/20 text-status-critical rounded">
              Linked to incident
            </span>
          )}
        </div>
        <span className="text-xs text-dark-muted">{time}</span>
      </div>
      <div className="flex items-center gap-4 text-sm">
        <span className="text-dark-text font-medium">{service}</span>
        <span className="text-dark-muted">{version}</span>
        <span className="px-2 py-0.5 text-xs bg-dark-border rounded">{environment}</span>
      </div>
      <p className="text-xs text-dark-muted mt-1">by {author}</p>
    </div>
  );
}

function PipelineRow({
  name,
  branch,
  status,
  duration,
  time,
}: {
  name: string;
  branch: string;
  status: 'success' | 'failed' | 'running' | 'pending';
  duration: string;
  time: string;
}) {
  const statusIcons = {
    success: <CheckCircle className="w-4 h-4 text-status-healthy" />,
    failed: <XCircle className="w-4 h-4 text-status-critical" />,
    running: <Clock className="w-4 h-4 text-brand-primary animate-spin" />,
    pending: <Clock className="w-4 h-4 text-dark-muted" />,
  };

  return (
    <div className="flex items-center justify-between p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center gap-3">
        {statusIcons[status]}
        <div>
          <p className="text-sm font-medium text-dark-text">{name}</p>
          <p className="text-xs text-dark-muted flex items-center gap-1">
            <GitBranch className="w-3 h-3" />
            {branch}
          </p>
        </div>
      </div>
      <div className="text-right">
        <p className="text-xs text-dark-muted">{duration}</p>
        <p className="text-xs text-dark-muted">{time}</p>
      </div>
    </div>
  );
}

function CorrelationRow({
  incident,
  deployment,
  confidence,
  recommendation,
}: {
  incident: string;
  deployment: string;
  confidence: number;
  recommendation: string;
}) {
  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2 text-sm">
          <span className="text-status-critical font-mono">{incident}</span>
          <span className="text-dark-muted">linked to</span>
          <span className="text-brand-primary font-mono">{deployment}</span>
        </div>
        <span className={`text-sm font-medium ${confidence > 70 ? 'text-status-warning' : 'text-dark-muted'}`}>
          {confidence}% confidence
        </span>
      </div>
      <p className="text-xs text-brand-primary">{recommendation}</p>
    </div>
  );
}

function ErrorBudgetCard({
  service,
  consumed,
  remaining,
  burnRate,
}: {
  service: string;
  consumed: number;
  remaining: number;
  burnRate: number;
}) {
  const status = consumed > 80 ? 'critical' : consumed > 50 ? 'warning' : 'healthy';

  return (
    <div className="p-4 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-dark-text">{service}</span>
        <StatusDot status={status} />
      </div>
      <div className="flex items-center gap-2 mb-2">
        <span className="text-2xl font-bold text-dark-text">{remaining}%</span>
        <span className="text-xs text-dark-muted">remaining</span>
      </div>
      <div className="h-2 bg-dark-border rounded-full overflow-hidden mb-2">
        <div
          className={`h-full rounded-full ${
            status === 'critical' ? 'bg-status-critical' : status === 'warning' ? 'bg-status-warning' : 'bg-status-healthy'
          }`}
          style={{ width: `${consumed}%` }}
        />
      </div>
      <p className={`text-xs ${burnRate > 1 ? 'text-status-warning' : 'text-dark-muted'}`}>
        Burn rate: {burnRate}x
      </p>
    </div>
  );
}
