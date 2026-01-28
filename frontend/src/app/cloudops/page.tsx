'use client';

import {
  Cloud,
  DollarSign,
  Globe,
  Shield,
  AlertTriangle,
  CheckCircle,
  Server,
  Database,
  Container,
} from 'lucide-react';
import { MetricCard } from '@/components/modules/MetricCard';
import { StatusBadge, StatusDot } from '@/components/ui/StatusDot';

export default function CloudOpsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-text">Cloud Ops</h1>
        <p className="text-dark-muted">Multi-cloud infrastructure management and cost optimization</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Daily Spend"
          value="$12.4K"
          trend={{ value: 8, isPositive: false }}
          icon={DollarSign}
          status="warning"
          subtitle="vs $11.5K budget"
        />
        <MetricCard
          title="Active Regions"
          value="4/4"
          icon={Globe}
          status="healthy"
          subtitle="All regions healthy"
        />
        <MetricCard
          title="Resources"
          value="1,247"
          trend={{ value: 5, isPositive: true }}
          icon={Server}
          status="healthy"
          subtitle="Across all clouds"
        />
        <MetricCard
          title="IAM Issues"
          value="3"
          trend={{ value: -2, isPositive: true }}
          icon={Shield}
          status="warning"
          subtitle="Misconfigurations"
        />
      </div>

      {/* Cloud Provider Status */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <CloudProviderCard
          provider="AWS"
          status="healthy"
          regions={[
            { name: 'us-east-1', status: 'healthy', resources: 423, cost: '$4.2K' },
            { name: 'us-west-2', status: 'healthy', resources: 312, cost: '$3.1K' },
            { name: 'eu-west-1', status: 'healthy', resources: 187, cost: '$1.8K' },
          ]}
          totalCost="$9.1K/day"
        />
        <CloudProviderCard
          provider="GCP"
          status="healthy"
          regions={[
            { name: 'us-central1', status: 'healthy', resources: 156, cost: '$1.9K' },
            { name: 'europe-west1', status: 'healthy', resources: 89, cost: '$0.9K' },
          ]}
          totalCost="$2.8K/day"
        />
        <CloudProviderCard
          provider="Azure"
          status="warning"
          regions={[
            { name: 'eastus', status: 'warning', resources: 80, cost: '$0.5K' },
          ]}
          totalCost="$0.5K/day"
        />
      </div>

      {/* Cost Anomalies */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark-text">Cost Anomalies</h2>
          <StatusBadge status="warning" label="2 Active" />
        </div>
        <div className="space-y-3">
          <CostAnomalyRow
            service="EC2 On-Demand"
            region="us-east-1"
            expected="$2,100"
            actual="$2,890"
            variance="+37%"
            cause="Unexpected auto-scaling event"
          />
          <CostAnomalyRow
            service="S3 Data Transfer"
            region="us-west-2"
            expected="$450"
            actual="$720"
            variance="+60%"
            cause="Large data export job"
          />
        </div>
      </div>

      {/* IAM Security Issues */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark-text">IAM Security Findings</h2>
          <button className="text-sm text-brand-primary hover:underline">View all</button>
        </div>
        <div className="space-y-3">
          <IAMFindingRow
            title="Overly permissive IAM role"
            resource="arn:aws:iam::123456789:role/LambdaExecRole"
            severity="high"
            recommendation="Restrict permissions to least privilege"
          />
          <IAMFindingRow
            title="Unused IAM user"
            resource="arn:aws:iam::123456789:user/old-developer"
            severity="medium"
            recommendation="Delete unused user account"
          />
          <IAMFindingRow
            title="MFA not enabled"
            resource="arn:aws:iam::123456789:user/ops-user"
            severity="high"
            recommendation="Enable MFA for console access"
          />
        </div>
      </div>

      {/* Kubernetes Clusters */}
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-4">Kubernetes Clusters</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <K8sClusterCard
            name="prod-us-east"
            provider="EKS"
            nodes={24}
            pods={312}
            cpuUsage={45}
            memUsage={62}
            status="healthy"
          />
          <K8sClusterCard
            name="prod-eu-west"
            provider="EKS"
            nodes={16}
            pods={187}
            cpuUsage={38}
            memUsage={54}
            status="healthy"
          />
          <K8sClusterCard
            name="staging"
            provider="GKE"
            nodes={8}
            pods={89}
            cpuUsage={23}
            memUsage={41}
            status="healthy"
          />
        </div>
      </div>
    </div>
  );
}

function CloudProviderCard({
  provider,
  status,
  regions,
  totalCost,
}: {
  provider: string;
  status: 'healthy' | 'warning' | 'critical';
  regions: { name: string; status: 'healthy' | 'warning' | 'critical'; resources: number; cost: string }[];
  totalCost: string;
}) {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Cloud className="w-5 h-5 text-brand-primary" />
          <h3 className="text-lg font-semibold text-dark-text">{provider}</h3>
        </div>
        <StatusDot status={status} size="lg" />
      </div>
      <div className="space-y-3 mb-4">
        {regions.map((region) => (
          <div key={region.name} className="flex items-center justify-between p-2 bg-dark-bg rounded-lg">
            <div className="flex items-center gap-2">
              <StatusDot status={region.status} size="sm" />
              <span className="text-sm text-dark-text">{region.name}</span>
            </div>
            <div className="text-right">
              <p className="text-xs text-dark-muted">{region.resources} resources</p>
              <p className="text-sm font-medium text-dark-text">{region.cost}</p>
            </div>
          </div>
        ))}
      </div>
      <div className="pt-3 border-t border-dark-border flex items-center justify-between">
        <span className="text-sm text-dark-muted">Total Daily Cost</span>
        <span className="text-lg font-bold text-dark-text">{totalCost}</span>
      </div>
    </div>
  );
}

function CostAnomalyRow({
  service,
  region,
  expected,
  actual,
  variance,
  cause,
}: {
  service: string;
  region: string;
  expected: string;
  actual: string;
  variance: string;
  cause: string;
}) {
  return (
    <div className="p-3 bg-status-warning/10 border border-status-warning/30 rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <div>
          <span className="text-sm font-medium text-dark-text">{service}</span>
          <span className="text-xs text-dark-muted ml-2">({region})</span>
        </div>
        <span className="text-sm font-semibold text-status-warning">{variance}</span>
      </div>
      <div className="flex items-center gap-4 text-xs text-dark-muted mb-1">
        <span>Expected: {expected}/day</span>
        <span>Actual: {actual}/day</span>
      </div>
      <p className="text-xs text-dark-muted">Cause: {cause}</p>
    </div>
  );
}

function IAMFindingRow({
  title,
  resource,
  severity,
  recommendation,
}: {
  title: string;
  resource: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  recommendation: string;
}) {
  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-medium text-dark-text">{title}</span>
        <StatusBadge
          status={severity === 'critical' || severity === 'high' ? 'critical' : 'warning'}
          label={severity}
        />
      </div>
      <p className="text-xs font-mono text-dark-muted mb-1 truncate">{resource}</p>
      <p className="text-xs text-brand-primary">{recommendation}</p>
    </div>
  );
}

function K8sClusterCard({
  name,
  provider,
  nodes,
  pods,
  cpuUsage,
  memUsage,
  status,
}: {
  name: string;
  provider: string;
  nodes: number;
  pods: number;
  cpuUsage: number;
  memUsage: number;
  status: 'healthy' | 'warning' | 'critical';
}) {
  return (
    <div className="p-4 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Container className="w-5 h-5 text-module-cloudops" />
          <span className="text-sm font-medium text-dark-text">{name}</span>
        </div>
        <StatusDot status={status} />
      </div>
      <div className="text-xs text-dark-muted mb-3">{provider}</div>
      <div className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <p className="text-dark-muted text-xs">Nodes</p>
          <p className="font-medium text-dark-text">{nodes}</p>
        </div>
        <div>
          <p className="text-dark-muted text-xs">Pods</p>
          <p className="font-medium text-dark-text">{pods}</p>
        </div>
        <div>
          <p className="text-dark-muted text-xs">CPU</p>
          <p className="font-medium text-dark-text">{cpuUsage}%</p>
        </div>
        <div>
          <p className="text-dark-muted text-xs">Memory</p>
          <p className="font-medium text-dark-text">{memUsage}%</p>
        </div>
      </div>
    </div>
  );
}
