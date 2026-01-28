'use client';

import Link from 'next/link';
import {
  LayoutDashboard,
  TrendingUp,
  DollarSign,
  Phone,
  Server,
  Cloud,
  GitBranch,
  Database,
  Shield,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatusDot } from '../ui/StatusDot';

type ModuleStatus = 'healthy' | 'warning' | 'critical' | 'unknown';

interface Module {
  id: string;
  name: string;
  href: string;
  icon: React.ElementType;
  color: string;
  status: ModuleStatus;
  metrics: {
    label: string;
    value: string;
  }[];
}

const modules: Module[] = [
  {
    id: 'ucops',
    name: 'UC Ops',
    href: '/ucops',
    icon: Phone,
    color: 'bg-module-ucops',
    status: 'healthy',
    metrics: [
      { label: 'Mean MOS', value: '4.2' },
      { label: 'Call Drop Rate', value: '0.3%' },
    ],
  },
  {
    id: 'sysops',
    name: 'Sys Ops',
    href: '/sysops',
    icon: Server,
    color: 'bg-module-sysops',
    status: 'critical',
    metrics: [
      { label: 'Hosts', value: '247/250' },
      { label: 'CPU Alert', value: '3' },
    ],
  },
  {
    id: 'cloudops',
    name: 'Cloud Ops',
    href: '/cloudops',
    icon: Cloud,
    color: 'bg-module-cloudops',
    status: 'healthy',
    metrics: [
      { label: 'Regions', value: '4/4' },
      { label: 'Cost', value: '$12.4K/d' },
    ],
  },
  {
    id: 'devops',
    name: 'Dev Ops',
    href: '/devops',
    icon: GitBranch,
    color: 'bg-module-devops',
    status: 'warning',
    metrics: [
      { label: 'Deploy Rate', value: '12/day' },
      { label: 'Failed', value: '2' },
    ],
  },
  {
    id: 'dataops',
    name: 'Data Ops',
    href: '/dataops',
    icon: Database,
    color: 'bg-module-dataops',
    status: 'healthy',
    metrics: [
      { label: 'Pipelines', value: '45/45' },
      { label: 'Freshness', value: '98%' },
    ],
  },
  {
    id: 'secops',
    name: 'Sec Ops',
    href: '/secops',
    icon: Shield,
    color: 'bg-module-secops',
    status: 'healthy',
    metrics: [
      { label: 'Open Alerts', value: '7' },
      { label: 'Critical', value: '0' },
    ],
  },
];

export function ModuleHealthGrid() {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-lg font-semibold text-dark-text">Module Health</h2>
        <div className="flex items-center gap-4 text-xs text-dark-muted">
          <span className="flex items-center gap-1">
            <StatusDot status="healthy" size="sm" />
            Healthy
          </span>
          <span className="flex items-center gap-1">
            <StatusDot status="warning" size="sm" />
            Warning
          </span>
          <span className="flex items-center gap-1">
            <StatusDot status="critical" size="sm" />
            Critical
          </span>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        {modules.map((module) => (
          <ModuleCard key={module.id} module={module} />
        ))}
      </div>
    </div>
  );
}

function ModuleCard({ module }: { module: Module }) {
  const Icon = module.icon;

  return (
    <Link
      href={module.href}
      className="group p-4 bg-dark-bg rounded-xl border border-dark-border hover:border-brand-primary/50 transition-all duration-200"
    >
      <div className="flex items-center justify-between mb-3">
        <div className={cn('p-2 rounded-lg', module.color)}>
          <Icon className="w-5 h-5 text-white" />
        </div>
        <StatusDot status={module.status} />
      </div>

      <h3 className="text-sm font-semibold text-dark-text mb-2 group-hover:text-brand-primary transition-colors">
        {module.name}
      </h3>

      <div className="space-y-1">
        {module.metrics.map((metric, idx) => (
          <div key={idx} className="flex items-center justify-between text-xs">
            <span className="text-dark-muted">{metric.label}</span>
            <span className="text-dark-text font-medium">{metric.value}</span>
          </div>
        ))}
      </div>
    </Link>
  );
}
