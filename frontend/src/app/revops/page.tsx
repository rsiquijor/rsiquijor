'use client';

import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Users,
  AlertTriangle,
  Target,
  Percent,
} from 'lucide-react';
import { MetricCard } from '@/components/modules/MetricCard';
import { StatusBadge } from '@/components/ui/StatusDot';

export default function RevOpsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-text">RevOps</h1>
        <p className="text-dark-muted">Revenue operations and pipeline health monitoring</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Pipeline Value"
          value="$4.2M"
          trend={{ value: 12, isPositive: true }}
          icon={DollarSign}
          status="healthy"
          subtitle="Active opportunities"
        />
        <MetricCard
          title="Win Rate"
          value="32%"
          trend={{ value: 3, isPositive: true }}
          icon={Target}
          status="healthy"
          subtitle="vs 29% last quarter"
        />
        <MetricCard
          title="Churn Risk"
          value="$180K"
          trend={{ value: 15, isPositive: false }}
          icon={AlertTriangle}
          status="warning"
          subtitle="12 accounts at risk"
        />
        <MetricCard
          title="NRR"
          value="112%"
          trend={{ value: 2, isPositive: true }}
          icon={Percent}
          status="healthy"
          subtitle="Net Revenue Retention"
        />
      </div>

      {/* Churn Risk from Outages */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark-text">Churn Risk from Incidents</h2>
          <StatusBadge status="warning" label="12 Accounts" />
        </div>
        <div className="space-y-3">
          <ChurnRiskRow
            account="Acme Corp"
            arr="$85,000"
            impactedIncidents={3}
            riskScore={78}
            lastIncident="2 hours ago"
          />
          <ChurnRiskRow
            account="TechStart Inc"
            arr="$42,000"
            impactedIncidents={2}
            riskScore={65}
            lastIncident="1 day ago"
          />
          <ChurnRiskRow
            account="Global Systems"
            arr="$53,000"
            impactedIncidents={1}
            riskScore={45}
            lastIncident="3 days ago"
          />
        </div>
      </div>

      {/* Pipeline Health */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Pipeline by Stage</h2>
          <div className="space-y-4">
            <PipelineStageRow stage="Discovery" value="$1.2M" count={45} percentage={28} />
            <PipelineStageRow stage="Evaluation" value="$1.5M" count={32} percentage={35} />
            <PipelineStageRow stage="Proposal" value="$890K" count={18} percentage={21} />
            <PipelineStageRow stage="Negotiation" value="$610K" count={12} percentage={14} />
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Revenue Metrics</h2>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 bg-dark-bg rounded-lg">
              <p className="text-2xl font-bold text-dark-text">$2.1M</p>
              <p className="text-sm text-dark-muted">MRR</p>
            </div>
            <div className="p-4 bg-dark-bg rounded-lg">
              <p className="text-2xl font-bold text-dark-text">$25.2M</p>
              <p className="text-sm text-dark-muted">ARR</p>
            </div>
            <div className="p-4 bg-dark-bg rounded-lg">
              <p className="text-2xl font-bold text-dark-text">$12,400</p>
              <p className="text-sm text-dark-muted">ARPU</p>
            </div>
            <div className="p-4 bg-dark-bg rounded-lg">
              <p className="text-2xl font-bold text-dark-text">18 mo</p>
              <p className="text-sm text-dark-muted">Avg LTV</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChurnRiskRow({
  account,
  arr,
  impactedIncidents,
  riskScore,
  lastIncident,
}: {
  account: string;
  arr: string;
  impactedIncidents: number;
  riskScore: number;
  lastIncident: string;
}) {
  const riskStatus = riskScore > 70 ? 'critical' : riskScore > 50 ? 'warning' : 'healthy';

  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-dark-text">{account}</span>
        <StatusBadge status={riskStatus} label={`${riskScore}% risk`} />
      </div>
      <div className="flex items-center gap-4 text-xs text-dark-muted">
        <span>ARR: {arr}</span>
        <span>Incidents: {impactedIncidents}</span>
        <span>Last: {lastIncident}</span>
      </div>
    </div>
  );
}

function PipelineStageRow({
  stage,
  value,
  count,
  percentage,
}: {
  stage: string;
  value: string;
  count: number;
  percentage: number;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-sm text-dark-text">{stage}</span>
        <span className="text-sm font-semibold text-dark-text">{value}</span>
      </div>
      <div className="flex items-center gap-2">
        <div className="flex-1 h-2 bg-dark-border rounded-full overflow-hidden">
          <div
            className="h-full bg-brand-primary rounded-full"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="text-xs text-dark-muted w-16">{count} deals</span>
      </div>
    </div>
  );
}
