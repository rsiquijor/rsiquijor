'use client';

import {
  TrendingUp,
  DollarSign,
  Users,
  ShoppingCart,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';
import { MetricCard } from '@/components/modules/MetricCard';
import { StatusBadge } from '@/components/ui/StatusDot';

export default function BizOpsPage() {
  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-dark-text">BizOps</h1>
        <p className="text-dark-muted">Business impact analysis and KPI correlation</p>
      </div>

      {/* Revenue Impact Alert */}
      <div className="p-4 bg-status-critical/10 border border-status-critical/30 rounded-xl">
        <div className="flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 text-status-critical flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-status-critical">Active Revenue Impact</h3>
            <p className="text-sm text-dark-muted mt-1">
              Checkout service degradation is causing an estimated <span className="text-status-critical font-semibold">$2,400/min</span> in lost revenue.
              Current incident duration: 45 minutes. Total estimated impact: <span className="text-status-critical font-semibold">$108,000</span>
            </p>
          </div>
        </div>
      </div>

      {/* Key Business Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Orders/Minute"
          value="1,247"
          trend={{ value: -12, isPositive: false }}
          icon={ShoppingCart}
          status="warning"
          subtitle="vs 1,418 baseline"
        />
        <MetricCard
          title="Checkout Conversion"
          value="76.3%"
          trend={{ value: -8, isPositive: false }}
          icon={TrendingUp}
          status="warning"
          subtitle="vs 83.1% baseline"
        />
        <MetricCard
          title="Active Users"
          value="34.2K"
          trend={{ value: 5, isPositive: true }}
          icon={Users}
          status="healthy"
          subtitle="Current session count"
        />
        <MetricCard
          title="Revenue at Risk"
          value="$108K"
          trend={{ value: 45, isPositive: false }}
          icon={DollarSign}
          status="critical"
          subtitle="From active incidents"
        />
      </div>

      {/* Business KPI Mapping */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Incident to Business Impact */}
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Incident Business Impact</h2>
          <div className="space-y-4">
            <ImpactRow
              incident="INC-4521"
              service="checkout-service"
              kpi="Checkout Conversion"
              impact="-6.8%"
              revenue="$108,000"
              severity="critical"
            />
            <ImpactRow
              incident="INC-4520"
              service="payment-gateway"
              kpi="Payment Success Rate"
              impact="-2.1%"
              revenue="$23,400"
              severity="high"
            />
            <ImpactRow
              incident="INC-4519"
              service="user-auth"
              kpi="Login Success Rate"
              impact="-0.8%"
              revenue="$5,200"
              severity="medium"
            />
          </div>
        </div>

        {/* Business KPIs */}
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Business KPIs</h2>
          <div className="space-y-4">
            <KPIRow
              name="Checkout Conversion Rate"
              current={76.3}
              target={83.0}
              unit="%"
              status="warning"
            />
            <KPIRow
              name="Cart Abandonment Rate"
              current={24.7}
              target={20.0}
              unit="%"
              status="warning"
              inverse
            />
            <KPIRow
              name="Average Order Value"
              current={127.50}
              target={125.00}
              unit="$"
              status="healthy"
            />
            <KPIRow
              name="Customer Satisfaction (NPS)"
              current={42}
              target={45}
              unit=""
              status="warning"
            />
          </div>
        </div>
      </div>

      {/* Historical Impact */}
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-4">Revenue Impact History (30 days)</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 bg-dark-bg rounded-lg text-center">
            <p className="text-3xl font-bold text-dark-text">$1.2M</p>
            <p className="text-sm text-dark-muted mt-1">Total Revenue Impact</p>
          </div>
          <div className="p-4 bg-dark-bg rounded-lg text-center">
            <p className="text-3xl font-bold text-dark-text">47</p>
            <p className="text-sm text-dark-muted mt-1">Revenue-Impacting Incidents</p>
          </div>
          <div className="p-4 bg-dark-bg rounded-lg text-center">
            <p className="text-3xl font-bold text-dark-text">$25.5K</p>
            <p className="text-sm text-dark-muted mt-1">Avg Impact per Incident</p>
          </div>
        </div>
      </div>
    </div>
  );
}

function ImpactRow({
  incident,
  service,
  kpi,
  impact,
  revenue,
  severity,
}: {
  incident: string;
  service: string;
  kpi: string;
  impact: string;
  revenue: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
}) {
  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-brand-primary">{incident}</span>
          <StatusBadge
            status={severity === 'critical' ? 'critical' : severity === 'high' ? 'warning' : 'healthy'}
            label={severity}
          />
        </div>
        <span className="text-sm font-semibold text-status-critical">{revenue}</span>
      </div>
      <p className="text-sm text-dark-text">{service}</p>
      <div className="flex items-center gap-2 mt-1 text-xs text-dark-muted">
        <span>{kpi}</span>
        <span className="text-status-critical flex items-center gap-0.5">
          <ArrowDownRight className="w-3 h-3" />
          {impact}
        </span>
      </div>
    </div>
  );
}

function KPIRow({
  name,
  current,
  target,
  unit,
  status,
  inverse = false,
}: {
  name: string;
  current: number;
  target: number;
  unit: string;
  status: 'healthy' | 'warning' | 'critical';
  inverse?: boolean;
}) {
  const isOnTarget = inverse ? current <= target : current >= target;
  const percentage = inverse
    ? Math.min(100, (target / current) * 100)
    : Math.min(100, (current / target) * 100);

  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm text-dark-text">{name}</span>
        <div className="flex items-center gap-2">
          <span className="text-sm font-semibold text-dark-text">
            {unit === '$' ? `${unit}${current}` : `${current}${unit}`}
          </span>
          {isOnTarget ? (
            <ArrowUpRight className="w-4 h-4 text-status-healthy" />
          ) : (
            <ArrowDownRight className="w-4 h-4 text-status-warning" />
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 text-xs text-dark-muted mb-2">
        <span>Target: {unit === '$' ? `${unit}${target}` : `${target}${unit}`}</span>
      </div>
      <div className="h-1.5 bg-dark-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            status === 'critical'
              ? 'bg-status-critical'
              : status === 'warning'
              ? 'bg-status-warning'
              : 'bg-status-healthy'
          }`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
