'use client';

import { Bell, Search, MessageSquare, User } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
  onOpenConsole: () => void;
}

export function Header({ onOpenConsole }: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <header className="h-16 px-6 flex items-center justify-between border-b border-dark-border bg-dark-card/50 backdrop-blur-sm">
      {/* Search */}
      <div className="flex-1 max-w-xl">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-dark-muted" />
          <input
            type="text"
            placeholder="Search incidents, services, metrics..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-dark-bg border border-dark-border rounded-lg text-sm text-dark-text placeholder:text-dark-muted focus:outline-none focus:border-brand-primary transition-colors"
          />
          <kbd className="absolute right-3 top-1/2 -translate-y-1/2 px-2 py-0.5 text-xs text-dark-muted bg-dark-border rounded">
            ⌘K
          </kbd>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 ml-4">
        {/* Quick GPT Access */}
        <button
          onClick={onOpenConsole}
          className="flex items-center gap-2 px-3 py-2 text-sm text-dark-muted hover:text-dark-text hover:bg-dark-bg rounded-lg transition-colors"
        >
          <MessageSquare className="w-4 h-4" />
          <span className="hidden sm:inline">Ask GPT</span>
        </button>

        {/* Notifications */}
        <button className="relative p-2 text-dark-muted hover:text-dark-text hover:bg-dark-bg rounded-lg transition-colors">
          <Bell className="w-5 h-5" />
          <span className="absolute top-1 right-1 w-2 h-2 bg-status-critical rounded-full"></span>
        </button>

        {/* User Menu */}
        <button className="flex items-center gap-2 p-2 text-dark-muted hover:text-dark-text hover:bg-dark-bg rounded-lg transition-colors">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center">
            <User className="w-4 h-4 text-white" />
          </div>
        </button>
      </div>
    </header>
  );
}
