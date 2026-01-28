'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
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
  Plug,
  MessageSquare,
  Settings,
  ChevronLeft,
  ChevronRight,
  Cpu,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { StatusDot } from '../ui/StatusDot';

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  onOpenConsole: () => void;
}

const modules = [
  {
    id: 'executive',
    label: 'Executive',
    items: [
      { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'module-dashboard', status: 'healthy' as const },
      { href: '/bizops', icon: TrendingUp, label: 'BizOps', color: 'module-bizops', status: 'healthy' as const },
      { href: '/revops', icon: DollarSign, label: 'RevOps', color: 'module-revops', status: 'warning' as const },
    ],
  },
  {
    id: 'operations',
    label: 'Operations',
    items: [
      { href: '/ucops', icon: Phone, label: 'UC Ops', color: 'module-ucops', status: 'healthy' as const },
      { href: '/sysops', icon: Server, label: 'Sys Ops', color: 'module-sysops', status: 'critical' as const },
      { href: '/cloudops', icon: Cloud, label: 'Cloud Ops', color: 'module-cloudops', status: 'healthy' as const },
      { href: '/devops', icon: GitBranch, label: 'Dev Ops', color: 'module-devops', status: 'warning' as const },
      { href: '/dataops', icon: Database, label: 'Data Ops', color: 'module-dataops', status: 'healthy' as const },
      { href: '/secops', icon: Shield, label: 'Sec Ops', color: 'module-secops', status: 'healthy' as const },
    ],
  },
  {
    id: 'integrations',
    label: 'Integrations',
    items: [
      { href: '/integrations', icon: Plug, label: 'Enterprise Interfaces', color: 'module-integrations', status: 'healthy' as const },
    ],
  },
];

export function Sidebar({ collapsed, onToggle, onOpenConsole }: SidebarProps) {
  const pathname = usePathname();

  return (
    <aside
      className={cn(
        'flex flex-col bg-dark-card border-r border-dark-border transition-all duration-300',
        collapsed ? 'w-16' : 'w-64'
      )}
    >
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-dark-border">
        <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center">
          <Cpu className="w-5 h-5 text-white" />
        </div>
        {!collapsed && (
          <div className="flex-1 min-w-0">
            <h1 className="text-sm font-bold text-gradient truncate">ITOpsGPT</h1>
            <p className="text-xs text-dark-muted truncate">AI IT Operations Control Center</p>
          </div>
        )}
      </div>

      {/* GPT Console Button */}
      <div className="p-3">
        <button
          onClick={onOpenConsole}
          className={cn(
            'w-full flex items-center gap-3 px-3 py-2.5 rounded-lg',
            'bg-gradient-to-r from-brand-primary to-brand-secondary',
            'text-white font-medium text-sm',
            'hover:opacity-90 transition-opacity',
            'shadow-lg glow-primary'
          )}
        >
          <MessageSquare className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>GPT Console</span>}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-6">
        {modules.map((group) => (
          <div key={group.id}>
            {!collapsed && (
              <h3 className="px-3 mb-2 text-xs font-semibold text-dark-muted uppercase tracking-wider">
                {group.label}
              </h3>
            )}
            <ul className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;

                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        'sidebar-item',
                        isActive && 'sidebar-item-active'
                      )}
                      title={collapsed ? item.label : undefined}
                    >
                      <Icon className="w-5 h-5 flex-shrink-0" />
                      {!collapsed && (
                        <>
                          <span className="flex-1 truncate">{item.label}</span>
                          <StatusDot status={item.status} />
                        </>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-dark-border">
        <Link
          href="/settings"
          className="sidebar-item"
          title={collapsed ? 'Settings' : undefined}
        >
          <Settings className="w-5 h-5 flex-shrink-0" />
          {!collapsed && <span>Settings</span>}
        </Link>

        <button
          onClick={onToggle}
          className="w-full sidebar-item mt-2"
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="w-5 h-5" />
          ) : (
            <>
              <ChevronLeft className="w-5 h-5" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}
