'use client';

import { useEffect, useState } from 'react';
import { GPTConsoleOverlay } from '@/components/console/GPTConsoleOverlay';

export default function ConsolePage() {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div className="h-full flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold text-dark-text mb-2">GPT Console</h1>
        <p className="text-dark-muted mb-4">
          Your AI-powered IT operations assistant
        </p>
        <button
          onClick={() => setIsOpen(true)}
          className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-brand-primary/90 transition-colors"
        >
          Open Console
        </button>
      </div>
      <GPTConsoleOverlay isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </div>
  );
}
