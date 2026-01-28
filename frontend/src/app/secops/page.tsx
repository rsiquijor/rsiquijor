'use client';

import {
  Shield,
  AlertTriangle,
  Eye,
  Lock,
  Globe,
  Activity,
  FileText,
} from 'lucide-react';
import { MetricCard } from '@/components/modules/MetricCard';
import { StatusBadge, StatusDot } from '@/components/ui/StatusDot';

export default function SecOpsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-text">Sec Ops</h1>
        <p className="text-dark-muted">Security operations, threat detection, and incident response</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Open Alerts"
          value="7"
          trend={{ value: -3, isPositive: true }}
          icon={AlertTriangle}
          status="healthy"
          subtitle="0 critical"
        />
        <MetricCard
          title="Threats Blocked"
          value="1,247"
          trend={{ value: 12, isPositive: true }}
          icon={Shield}
          status="healthy"
          subtitle="Last 24 hours"
        />
        <MetricCard
          title="MTTD"
          value="3.2m"
          trend={{ value: -15, isPositive: true }}
          icon={Eye}
          status="healthy"
          subtitle="Mean time to detect"
        />
        <MetricCard
          title="Compliance"
          value="94%"
          trend={{ value: 2, isPositive: true }}
          icon={Lock}
          status="healthy"
          subtitle="Controls passing"
        />
      </div>

      {/* Active Threats */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-dark-text">Security Alerts</h2>
          <StatusBadge status="warning" label="7 Open" />
        </div>
        <div className="space-y-3">
          <SecurityAlertRow
            id="SEC-1247"
            title="Unusual login pattern detected"
            source="Azure AD"
            severity="high"
            mitre="T1078 - Valid Accounts"
            time="15 min ago"
            status="investigating"
          />
          <SecurityAlertRow
            id="SEC-1246"
            title="Multiple failed SSH attempts"
            source="Linux Hosts"
            severity="medium"
            mitre="T1110 - Brute Force"
            time="45 min ago"
            status="triaging"
          />
          <SecurityAlertRow
            id="SEC-1245"
            title="Suspicious outbound connection"
            source="Firewall"
            severity="medium"
            mitre="T1071 - Application Layer Protocol"
            time="1h ago"
            status="investigating"
          />
          <SecurityAlertRow
            id="SEC-1244"
            title="Privilege escalation attempt"
            source="Windows Server"
            severity="high"
            mitre="T1068 - Exploitation for Privilege Escalation"
            time="2h ago"
            status="contained"
          />
        </div>
      </div>

      {/* Threat Intelligence & MITRE */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">Threat Intelligence</h2>
          <div className="space-y-3">
            <ThreatIntelRow
              indicator="185.234.xx.xx"
              type="IP Address"
              source="VirusTotal"
              confidence={85}
              lastSeen="2h ago"
            />
            <ThreatIntelRow
              indicator="malware-domain.com"
              type="Domain"
              source="Threat Feed"
              confidence={92}
              lastSeen="4h ago"
            />
            <ThreatIntelRow
              indicator="a1b2c3d4e5f6..."
              type="File Hash"
              source="Sandbox"
              confidence={78}
              lastSeen="1d ago"
            />
          </div>
        </div>

        <div className="card">
          <h2 className="text-lg font-semibold text-dark-text mb-4">MITRE ATT&CK Coverage</h2>
          <div className="space-y-3">
            <MitreRow tactic="Initial Access" coverage={85} detections={12} />
            <MitreRow tactic="Execution" coverage={72} detections={8} />
            <MitreRow tactic="Persistence" coverage={68} detections={6} />
            <MitreRow tactic="Privilege Escalation" coverage={78} detections={9} />
            <MitreRow tactic="Defense Evasion" coverage={62} detections={5} />
            <MitreRow tactic="Credential Access" coverage={81} detections={10} />
          </div>
        </div>
      </div>

      {/* Compliance Overview */}
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-4">Compliance Status</h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <ComplianceCard framework="SOC 2" score={96} controls={45} failing={2} />
          <ComplianceCard framework="ISO 27001" score={92} controls={38} failing={3} />
          <ComplianceCard framework="PCI DSS" score={98} controls={52} failing={1} />
          <ComplianceCard framework="HIPAA" score={89} controls={28} failing={3} />
        </div>
      </div>
    </div>
  );
}

function SecurityAlertRow({
  id,
  title,
  source,
  severity,
  mitre,
  time,
  status,
}: {
  id: string;
  title: string;
  source: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  mitre: string;
  time: string;
  status: 'investigating' | 'triaging' | 'contained' | 'resolved';
}) {
  const severityColors = {
    critical: 'bg-status-critical/10 border-status-critical/30',
    high: 'bg-orange-500/10 border-orange-500/30',
    medium: 'bg-status-warning/10 border-status-warning/30',
    low: 'bg-blue-400/10 border-blue-400/30',
  };

  return (
    <div className={`p-3 rounded-lg border ${severityColors[severity]}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-brand-primary">{id}</span>
          <StatusBadge
            status={severity === 'critical' || severity === 'high' ? 'critical' : 'warning'}
            label={severity}
          />
        </div>
        <span className="text-xs text-dark-muted">{time}</span>
      </div>
      <p className="text-sm font-medium text-dark-text mb-1">{title}</p>
      <div className="flex items-center gap-4 text-xs text-dark-muted">
        <span>Source: {source}</span>
        <span className="text-brand-primary">{mitre}</span>
        <span className="capitalize">{status}</span>
      </div>
    </div>
  );
}

function ThreatIntelRow({
  indicator,
  type,
  source,
  confidence,
  lastSeen,
}: {
  indicator: string;
  type: string;
  source: string;
  confidence: number;
  lastSeen: string;
}) {
  return (
    <div className="p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <span className="text-sm font-mono text-dark-text">{indicator}</span>
        <span className={`text-xs font-medium ${confidence > 80 ? 'text-status-critical' : 'text-status-warning'}`}>
          {confidence}% confidence
        </span>
      </div>
      <div className="flex items-center gap-4 text-xs text-dark-muted">
        <span className="px-2 py-0.5 bg-dark-border rounded">{type}</span>
        <span>Source: {source}</span>
        <span>Last seen: {lastSeen}</span>
      </div>
    </div>
  );
}

function MitreRow({
  tactic,
  coverage,
  detections,
}: {
  tactic: string;
  coverage: number;
  detections: number;
}) {
  return (
    <div className="flex items-center gap-4">
      <span className="text-sm text-dark-text w-40">{tactic}</span>
      <div className="flex-1 h-2 bg-dark-border rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full ${coverage > 75 ? 'bg-status-healthy' : coverage > 50 ? 'bg-status-warning' : 'bg-status-critical'}`}
          style={{ width: `${coverage}%` }}
        />
      </div>
      <span className="text-sm text-dark-muted w-16">{coverage}%</span>
      <span className="text-xs text-dark-muted w-20">{detections} rules</span>
    </div>
  );
}

function ComplianceCard({
  framework,
  score,
  controls,
  failing,
}: {
  framework: string;
  score: number;
  controls: number;
  failing: number;
}) {
  const status = score >= 95 ? 'healthy' : score >= 85 ? 'warning' : 'critical';

  return (
    <div className="p-4 bg-dark-bg rounded-lg">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm font-medium text-dark-text">{framework}</span>
        <StatusDot status={status} />
      </div>
      <p className="text-2xl font-bold text-dark-text">{score}%</p>
      <div className="flex items-center gap-4 mt-2 text-xs text-dark-muted">
        <span>{controls} controls</span>
        <span className={failing > 0 ? 'text-status-warning' : ''}>{failing} failing</span>
      </div>
    </div>
  );
}
