'use client';

import { useState } from 'react';
import {
  User,
  Shield,
  Bell,
  Palette,
  Key,
  Building,
  Users,
  Database,
} from 'lucide-react';

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'api', label: 'API Keys', icon: Key },
  { id: 'organization', label: 'Organization', icon: Building },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'data', label: 'Data Management', icon: Database },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState('profile');

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-dark-text">Settings</h1>
        <p className="text-dark-muted">Manage your account and application preferences</p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar */}
        <div className="w-56 flex-shrink-0">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'bg-brand-primary/20 text-brand-primary'
                      : 'text-dark-muted hover:text-dark-text hover:bg-dark-card'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === 'profile' && <ProfileSettings />}
          {activeTab === 'security' && <SecuritySettings />}
          {activeTab === 'notifications' && <NotificationSettings />}
          {activeTab === 'appearance' && <AppearanceSettings />}
          {activeTab === 'api' && <APISettings />}
          {activeTab === 'organization' && <OrganizationSettings />}
          {activeTab === 'team' && <TeamSettings />}
          {activeTab === 'data' && <DataSettings />}
        </div>
      </div>
    </div>
  );
}

function ProfileSettings() {
  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-dark-text mb-6">Profile Settings</h2>
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center">
            <User className="w-10 h-10 text-white" />
          </div>
          <button className="px-4 py-2 text-sm bg-dark-bg border border-dark-border rounded-lg hover:border-brand-primary transition-colors">
            Change Avatar
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <InputField label="First Name" defaultValue="John" />
          <InputField label="Last Name" defaultValue="Doe" />
          <InputField label="Email" defaultValue="john.doe@company.com" type="email" />
          <InputField label="Job Title" defaultValue="SRE Engineer" />
        </div>

        <button className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors">
          Save Changes
        </button>
      </div>
    </div>
  );
}

function SecuritySettings() {
  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-6">Password</h2>
        <div className="space-y-4 max-w-md">
          <InputField label="Current Password" type="password" />
          <InputField label="New Password" type="password" />
          <InputField label="Confirm Password" type="password" />
          <button className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors">
            Update Password
          </button>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-6">Two-Factor Authentication</h2>
        <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
          <div>
            <p className="text-sm text-dark-text">Authenticator App</p>
            <p className="text-xs text-dark-muted">Use an authenticator app for 2FA</p>
          </div>
          <button className="px-4 py-2 text-sm bg-status-healthy/20 text-status-healthy rounded-lg">
            Enabled
          </button>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-6">Active Sessions</h2>
        <div className="space-y-3">
          <SessionRow device="MacBook Pro" location="San Francisco, CA" current />
          <SessionRow device="iPhone 14" location="San Francisco, CA" />
          <SessionRow device="Windows PC" location="New York, NY" />
        </div>
      </div>
    </div>
  );
}

function NotificationSettings() {
  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-dark-text mb-6">Notification Preferences</h2>
      <div className="space-y-4">
        <NotificationToggle
          title="Critical Alerts"
          description="Receive notifications for critical incidents"
          defaultChecked
        />
        <NotificationToggle
          title="High Alerts"
          description="Receive notifications for high-priority incidents"
          defaultChecked
        />
        <NotificationToggle
          title="Medium Alerts"
          description="Receive notifications for medium-priority incidents"
        />
        <NotificationToggle
          title="Runbook Approvals"
          description="Get notified when runbooks need approval"
          defaultChecked
        />
        <NotificationToggle
          title="Weekly Reports"
          description="Receive weekly summary reports"
          defaultChecked
        />
      </div>
    </div>
  );
}

function AppearanceSettings() {
  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-dark-text mb-6">Appearance</h2>
      <div className="space-y-6">
        <div>
          <label className="block text-sm text-dark-text mb-2">Theme</label>
          <div className="flex gap-3">
            <button className="px-4 py-2 bg-brand-primary/20 text-brand-primary border border-brand-primary rounded-lg">
              Dark
            </button>
            <button className="px-4 py-2 bg-dark-bg border border-dark-border text-dark-muted rounded-lg">
              Light
            </button>
            <button className="px-4 py-2 bg-dark-bg border border-dark-border text-dark-muted rounded-lg">
              System
            </button>
          </div>
        </div>

        <div>
          <label className="block text-sm text-dark-text mb-2">Accent Color</label>
          <div className="flex gap-3">
            {['#6366f1', '#8b5cf6', '#06b6d4', '#22c55e', '#f59e0b'].map((color) => (
              <button
                key={color}
                className="w-8 h-8 rounded-lg border-2 border-transparent hover:border-white transition-colors"
                style={{ backgroundColor: color }}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

function APISettings() {
  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-dark-text mb-6">API Keys</h2>
      <div className="space-y-4">
        <div className="p-4 bg-dark-bg rounded-lg">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-dark-text">Production API Key</span>
            <button className="text-xs text-status-critical">Revoke</button>
          </div>
          <code className="text-xs text-dark-muted">sk-prod-****************************</code>
          <p className="text-xs text-dark-muted mt-1">Created: Jan 15, 2025</p>
        </div>

        <button className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors">
          Generate New Key
        </button>
      </div>
    </div>
  );
}

function OrganizationSettings() {
  return (
    <div className="card">
      <h2 className="text-lg font-semibold text-dark-text mb-6">Organization</h2>
      <div className="space-y-4 max-w-md">
        <InputField label="Organization Name" defaultValue="Acme Corp" />
        <InputField label="Domain" defaultValue="acme.aiopsgpt.io" />
        <div>
          <label className="block text-sm text-dark-text mb-2">Plan</label>
          <div className="p-4 bg-dark-bg rounded-lg flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-dark-text">Enterprise</p>
              <p className="text-xs text-dark-muted">Unlimited users, all features</p>
            </div>
            <button className="text-sm text-brand-primary">Manage</button>
          </div>
        </div>
      </div>
    </div>
  );
}

function TeamSettings() {
  return (
    <div className="card">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-lg font-semibold text-dark-text">Team Members</h2>
        <button className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors">
          Invite Member
        </button>
      </div>
      <div className="space-y-3">
        <TeamMemberRow name="John Doe" email="john@company.com" role="Admin" />
        <TeamMemberRow name="Jane Smith" email="jane@company.com" role="Editor" />
        <TeamMemberRow name="Bob Wilson" email="bob@company.com" role="Viewer" />
      </div>
    </div>
  );
}

function DataSettings() {
  return (
    <div className="space-y-6">
      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-6">Data Retention</h2>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
            <div>
              <p className="text-sm text-dark-text">Hot Data (Full Resolution)</p>
              <p className="text-xs text-dark-muted">Recent metrics and logs</p>
            </div>
            <span className="text-sm text-dark-text">7 days</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
            <div>
              <p className="text-sm text-dark-text">Warm Data (Aggregated)</p>
              <p className="text-xs text-dark-muted">Hourly aggregations</p>
            </div>
            <span className="text-sm text-dark-text">30 days</span>
          </div>
          <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
            <div>
              <p className="text-sm text-dark-text">Cold Data (Archive)</p>
              <p className="text-xs text-dark-muted">Daily aggregations</p>
            </div>
            <span className="text-sm text-dark-text">180 days</span>
          </div>
        </div>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-dark-text mb-6">Export Data</h2>
        <button className="px-4 py-2 bg-dark-bg border border-dark-border text-dark-text rounded-lg hover:border-brand-primary transition-colors">
          Export All Data
        </button>
      </div>
    </div>
  );
}

function InputField({
  label,
  defaultValue,
  type = 'text',
}: {
  label: string;
  defaultValue?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="block text-sm text-dark-text mb-2">{label}</label>
      <input
        type={type}
        defaultValue={defaultValue}
        className="w-full px-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-dark-text focus:outline-none focus:border-brand-primary transition-colors"
      />
    </div>
  );
}

function SessionRow({
  device,
  location,
  current = false,
}: {
  device: string;
  location: string;
  current?: boolean;
}) {
  return (
    <div className="flex items-center justify-between p-3 bg-dark-bg rounded-lg">
      <div>
        <p className="text-sm text-dark-text flex items-center gap-2">
          {device}
          {current && (
            <span className="px-2 py-0.5 text-xs bg-status-healthy/20 text-status-healthy rounded">
              Current
            </span>
          )}
        </p>
        <p className="text-xs text-dark-muted">{location}</p>
      </div>
      {!current && (
        <button className="text-xs text-status-critical">Revoke</button>
      )}
    </div>
  );
}

function NotificationToggle({
  title,
  description,
  defaultChecked = false,
}: {
  title: string;
  description: string;
  defaultChecked?: boolean;
}) {
  return (
    <div className="flex items-center justify-between p-4 bg-dark-bg rounded-lg">
      <div>
        <p className="text-sm text-dark-text">{title}</p>
        <p className="text-xs text-dark-muted">{description}</p>
      </div>
      <input
        type="checkbox"
        defaultChecked={defaultChecked}
        className="w-5 h-5 rounded bg-dark-border border-dark-border text-brand-primary focus:ring-brand-primary focus:ring-offset-dark-bg"
      />
    </div>
  );
}

function TeamMemberRow({
  name,
  email,
  role,
}: {
  name: string;
  email: string;
  role: string;
}) {
  return (
    <div className="flex items-center justify-between p-3 bg-dark-bg rounded-lg">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center">
          <span className="text-white text-sm font-medium">
            {name.split(' ').map(n => n[0]).join('')}
          </span>
        </div>
        <div>
          <p className="text-sm text-dark-text">{name}</p>
          <p className="text-xs text-dark-muted">{email}</p>
        </div>
      </div>
      <span className="px-3 py-1 text-xs bg-dark-border rounded-full">{role}</span>
    </div>
  );
}
