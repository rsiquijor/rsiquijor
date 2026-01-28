'use client';

import {
  Database,
  Clock,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Activity,
  DollarSign,
} from 'lucide-react';
import { MetricCard } from '@/components/modules/MetricCard';
import { StatusBadge, StatusDot } from '@/components/ui/StatusDot';

export default function DataOpsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-text">Data Ops</h1>
        <p className="text-dark-muted">Data pipeline monitoring, quality, and freshness tracking</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Pipeline Health"
          value="45/45"
          trend={{ value: 0, isPositive: true }}
          icon={Activity}
          status="healthy"
          subtitle="All pipelines running"
        />
        <MetricCard
          title="Data Freshness"
          value="98%"
          trend={{ value: 2, isPositive: true }}
          icon={Clock}
          status="healthy"
          subtitle="Within SLA"
        />
        <MetricCard
          title="Quality Score"
          value="96.4%"
          trend={{ value: 1.2, isPositive: true }}
          icon={CheckCircle}
          status="healthy"
          subtitle="Tests passing"
        />
        <MetricCard
          title="Warehouse Cost"
          value="$2.4K"
          trend={{ value: 8, isPositive: false }}
          icon={DollarSign}
          status="warning"
          subtitle="Daily spend"
        />
      </div>

      {/* Pipeline Status */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark-text">Critical Pipelines</h2>
          <button className="text-sm text-brand-primary hover:underline">View all</button>
        </div>
        <div className="space-y-3">
          <PipelineStatusRow
            name="orders_daily_agg"
            source="PostgreSQL"
            destination="Snowflake"
            status="success"
            lastRun="10 min ago"
            nextRun="in 50 min"
            duration="4m 23s"
          />
          <PipelineStatusRow
            name="user_events_stream"
            source="Kafka"
            destination="BigQuery"
            status="running"
            lastRun="Running"
            nextRun="Continuous"
            duration="Streaming"
          />
          <PipelineStatusRow
            name="inventory_sync"
            source="SAP"
            destination="Databricks"
            status="success"
            lastRun="30 min ago"
            nextRun="in 30 min"
            duration="12m 45s"
          />
          <PipelineStatusRow
            name="marketing_attribution"
            source="Multiple"
            destination="Snowflake"
            status="warning"
            lastRun="2h ago"
            nextRun="in 4h"
            duration="45m 12s"
          />
        </div>
      </div>

      {/* Data Quality & Freshness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Data Quality Tests</h2>
          <div className="space-y-3">
            <QualityTestRow
              table="orders"
              test="not_null"
              column="order_id"
              status="passed"
              lastRun="15 min ago"
            />
            <QualityTestRow
              table="orders"
              test="unique"
              column="order_id"
              status="passed"
              lastRun="15 min ago"
            />
            <QualityTestRow
              table="users"
              test="referential_integrity"
              column="company_id"
              status="failed"
              lastRun="1h ago"
              failedRows={23}
            />
            <QualityTestRow
              table="events"
              test="freshness"
              column="created_at"
              status="passed"
              lastRun="5 min ago"
            />
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Freshness SLAs</h2>
          <div className="space-y-3">
            <FreshnessRow
              table="orders"
              sla="1 hour"
              lastUpdate="10 min ago"
              status="healthy"
            />
            <FreshnessRow
              table="user_events"
              sla="5 minutes"
              lastUpdate="2 min ago"
              status="healthy"
            />
            <FreshnessRow
              table="inventory"
              sla="30 minutes"
              lastUpdate="25 min ago"
              status="healthy"
            />
            <FreshnessRow
              table="marketing_spend"
              sla="6 hours"
              lastUpdate="8 hours ago"
              status="critical"
            />
          </div>
        </div>
      </div>

      {/* Cost Analysis */}
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-4">Warehouse Cost Breakdown</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <CostCard warehouse="Snowflake" cost="$1,240" change={5} queries={12450} />
          <CostCard warehouse="BigQuery" cost="$680" change={-3} queries={8920} />
          <CostCard warehouse="Databricks" cost="$420" change={12} queries={3450} />
          <CostCard warehouse="Redshift" cost="$60" change={0} queries={890} />
        </div>
      </div>
    </div>
  );
}

function PipelineStatusRow({
  name,
  source,
  destination,
  status,
  lastRun,
  nextRun,
  duration,
}: {
  name: string;
  source: string;
  destination: string;
  status: 'success' | 'failed' | 'running' | 'warning';
  lastRun: string;
  nextRun: string;
  duration: string;
}) {
  const statusConfig = {
    success: { icon: CheckCircle, color: 'text-status-healthy', dotStatus: 'healthy' as const },
    failed: { icon: XCircle, color: 'text-status-critical', dotStatus: 'critical' as const },
    running: { icon: Activity, color: 'text-brand-primary', dotStatus: 'healthy' as const },
    warning: { icon: AlertTriangle, color: 'text-status-warning', dotStatus: 'warning' as const },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <Icon className={`w-4 h-4 ${config.color}`} />
          <span className="text-sm font-mono text-dark-text">{name}</span>
        </div>
        <StatusDot status={config.dotStatus} />
      </div>
      <div className="flex items-center gap-2 text-xs text-dark-muted mb-2">
        <span>{source}</span>
        <span>→</span>
        <span>{destination}</span>
      </div>
      <div className="flex items-center gap-4 text-xs text-dark-muted">
        <span>Last: {lastRun}</span>
        <span>Next: {nextRun}</span>
        <span>Duration: {duration}</span>
      </div>
    </div>
  );
}

function QualityTestRow({
  table,
  test,
  column,
  status,
  lastRun,
  failedRows,
}: {
  table: string;
  test: string;
  column: string;
  status: 'passed' | 'failed' | 'warning';
  lastRun: string;
  failedRows?: number;
}) {
  return (
    <div className={`p-3 rounded-lg ${status === 'failed' ? 'bg-status-critical/10 border border-status-critical/30' : 'bg-dark-bg'}`}>
      <div className="flex items-center justify-between mb-1">
        <div className="flex items-center gap-2">
          {status === 'passed' ? (
            <CheckCircle className="w-4 h-4 text-status-healthy" />
          ) : (
            <XCircle className="w-4 h-4 text-status-critical" />
          )}
          <span className="text-sm font-mono text-dark-text">{table}.{column}</span>
        </div>
        <span className="text-xs text-dark-muted">{lastRun}</span>
      </div>
      <div className="flex items-center gap-2 text-xs text-dark-muted">
        <span className="px-2 py-0.5 bg-dark-border rounded">{test}</span>
        {failedRows && <span className="text-status-critical">{failedRows} rows failed</span>}
      </div>
    </div>
  );
}

function FreshnessRow({
  table,
  sla,
  lastUpdate,
  status,
}: {
  table: string;
  sla: string;
  lastUpdate: string;
  status: 'healthy' | 'warning' | 'critical';
}) {
  return (
    <div className="flex items-center justify-between p-3 bg-dark-bg rounded-lg">
      <div>
        <span className="text-sm font-mono text-dark-text">{table}</span>
        <p className="text-xs text-dark-muted">SLA: {sla}</p>
      </div>
      <div className="flex items-center gap-2">
        <span className="text-sm text-dark-muted">{lastUpdate}</span>
        <StatusDot status={status} />
      </div>
    </div>
  );
}

function CostCard({
  warehouse,
  cost,
  change,
  queries,
}: {
  warehouse: string;
  cost: string;
  change: number;
  queries: number;
}) {
  return (
    <div className="p-4 bg-dark-bg rounded-lg">
      <p className="text-sm font-medium text-dark-text mb-2">{warehouse}</p>
      <p className="text-2xl font-bold text-dark-text">{cost}</p>
      <div className="flex items-center justify-between mt-2 text-xs">
        <span className={change > 0 ? 'text-status-warning' : change < 0 ? 'text-status-healthy' : 'text-dark-muted'}>
          {change > 0 ? '+' : ''}{change}% vs yesterday
        </span>
        <span className="text-dark-muted">{queries.toLocaleString()} queries</span>
      </div>
    </div>
  );
}
