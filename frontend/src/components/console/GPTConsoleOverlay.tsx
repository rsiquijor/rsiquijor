'use client';

import { useState, useRef, useEffect } from 'react';
import { X, Send, Loader2, Bot, User, Wrench, CheckCircle, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import ReactMarkdown from 'react-markdown';

interface Message {
  id: string;
  role: 'user' | 'assistant' | 'tool';
  content: string;
  timestamp: Date;
  toolCall?: {
    name: string;
    status: 'pending' | 'running' | 'completed' | 'failed';
    result?: string;
  };
}

interface GPTConsoleOverlayProps {
  isOpen: boolean;
  onClose: () => void;
}

const suggestedQueries = [
  "Why is checkout failing in us-east-1?",
  "Show me the top 5 incidents from the last 24 hours",
  "What's the current error rate for the payment service?",
  "List all services with SLO burn > 50%",
  "Correlate recent changes with current alerts",
];

export function GPTConsoleOverlay({ isOpen, onClose }: GPTConsoleOverlayProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (isOpen && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isOpen]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    // Simulate API call (replace with actual API integration)
    setTimeout(() => {
      const assistantMessage: Message = {
        id: crypto.randomUUID(),
        role: 'assistant',
        content: generateMockResponse(userMessage.content),
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setIsLoading(false);
    }, 1500);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleSuggestionClick = (query: string) => {
    setInput(query);
    inputRef.current?.focus();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="w-full max-w-4xl h-[80vh] bg-dark-card rounded-2xl border border-dark-border shadow-2xl flex flex-col overflow-hidden animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-dark-border">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-brand-primary to-brand-accent flex items-center justify-center">
              <Bot className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-dark-text">GPT Console</h2>
              <p className="text-sm text-dark-muted">AI-powered IT operations assistant</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 text-dark-muted hover:text-dark-text hover:bg-dark-bg rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto custom-scrollbar p-6 space-y-4">
          {messages.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <Bot className="w-16 h-16 text-dark-muted mb-4" />
              <h3 className="text-xl font-semibold text-dark-text mb-2">
                How can I help you today?
              </h3>
              <p className="text-dark-muted mb-6 max-w-md">
                Ask me about incidents, metrics, logs, or run automated playbooks.
                I can help diagnose issues and suggest remediation actions.
              </p>
              <div className="flex flex-wrap gap-2 justify-center max-w-2xl">
                {suggestedQueries.map((query, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestionClick(query)}
                    className="px-3 py-2 text-sm text-dark-muted bg-dark-bg border border-dark-border rounded-lg hover:border-brand-primary hover:text-brand-primary transition-colors"
                  >
                    {query}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            messages.map((message) => (
              <MessageBubble key={message.id} message={message} />
            ))
          )}

          {isLoading && (
            <div className="flex items-center gap-3 text-dark-muted">
              <Loader2 className="w-5 h-5 animate-spin" />
              <span>Analyzing...</span>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <form onSubmit={handleSubmit} className="p-4 border-t border-dark-border">
          <div className="flex items-end gap-3">
            <div className="flex-1 relative">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask about incidents, metrics, or run playbooks..."
                rows={1}
                className="w-full px-4 py-3 bg-dark-bg border border-dark-border rounded-xl text-dark-text placeholder:text-dark-muted focus:outline-none focus:border-brand-primary resize-none"
                style={{ minHeight: '48px', maxHeight: '200px' }}
              />
            </div>
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className={cn(
                'p-3 rounded-xl transition-colors',
                input.trim() && !isLoading
                  ? 'bg-brand-primary text-white hover:bg-brand-primary/90'
                  : 'bg-dark-border text-dark-muted cursor-not-allowed'
              )}
            >
              {isLoading ? (
                <Loader2 className="w-5 h-5 animate-spin" />
              ) : (
                <Send className="w-5 h-5" />
              )}
            </button>
          </div>
          <p className="mt-2 text-xs text-dark-muted">
            Press Enter to send, Shift+Enter for new line
          </p>
        </form>
      </div>
    </div>
  );
}

function MessageBubble({ message }: { message: Message }) {
  const isUser = message.role === 'user';
  const isTool = message.role === 'tool';

  return (
    <div
      className={cn(
        'flex gap-3',
        isUser ? 'flex-row-reverse' : 'flex-row'
      )}
    >
      <div
        className={cn(
          'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
          isUser
            ? 'bg-brand-primary'
            : isTool
            ? 'bg-module-devops'
            : 'bg-gradient-to-br from-brand-primary to-brand-accent'
        )}
      >
        {isUser ? (
          <User className="w-4 h-4 text-white" />
        ) : isTool ? (
          <Wrench className="w-4 h-4 text-white" />
        ) : (
          <Bot className="w-4 h-4 text-white" />
        )}
      </div>

      <div
        className={cn(
          'flex-1 max-w-[80%]',
          isUser ? 'text-right' : 'text-left'
        )}
      >
        <div
          className={cn(
            'inline-block px-4 py-3 rounded-2xl',
            isUser
              ? 'bg-brand-primary text-white rounded-tr-sm'
              : isTool
              ? 'bg-dark-bg border border-dark-border rounded-tl-sm'
              : 'bg-dark-bg border border-dark-border rounded-tl-sm'
          )}
        >
          {isTool && message.toolCall && (
            <div className="flex items-center gap-2 mb-2 text-sm">
              {message.toolCall.status === 'completed' ? (
                <CheckCircle className="w-4 h-4 text-status-healthy" />
              ) : message.toolCall.status === 'failed' ? (
                <AlertCircle className="w-4 h-4 text-status-critical" />
              ) : (
                <Loader2 className="w-4 h-4 animate-spin text-brand-primary" />
              )}
              <span className="font-mono text-dark-muted">
                {message.toolCall.name}
              </span>
            </div>
          )}

          <div className="prose prose-invert prose-sm max-w-none">
            <ReactMarkdown>{message.content}</ReactMarkdown>
          </div>
        </div>

        <p className="mt-1 text-xs text-dark-muted">
          {message.timestamp.toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
}

// Mock response generator (replace with actual API)
function generateMockResponse(query: string): string {
  if (query.toLowerCase().includes('checkout') || query.toLowerCase().includes('failing')) {
    return `## Root Cause Analysis

Based on my analysis of the last 30 minutes of data:

### Findings
1. **Primary Issue**: High error rate (23.5%) detected in \`checkout-service\` in us-east-1
2. **Correlation**: This started 12 minutes after deployment \`deploy-4521\` at 14:32 UTC
3. **Impact**: ~2,400 failed checkout attempts, estimated revenue impact: $45,000

### Evidence
- Error logs show \`NullPointerException\` in \`PaymentProcessor.validateCard()\`
- CPU utilization normal (34%), Memory normal (62%)
- No database connection issues detected
- The deployment \`deploy-4521\` modified \`PaymentProcessor.java\`

### Recommended Actions
1. **Immediate**: Rollback deployment \`deploy-4521\`
2. **Short-term**: Review code changes in \`PaymentProcessor.validateCard()\`

Would you like me to execute the rollback runbook? This requires approval.`;
  }

  if (query.toLowerCase().includes('incidents')) {
    return `## Top 5 Incidents (Last 24 Hours)

| ID | Service | Severity | Status | Duration |
|-----|---------|----------|--------|----------|
| INC-4521 | checkout-service | Critical | Active | 45m |
| INC-4520 | payment-gateway | High | Resolved | 2h 15m |
| INC-4519 | user-auth | Medium | Resolved | 1h 30m |
| INC-4518 | inventory-api | Low | Resolved | 30m |
| INC-4517 | notification-svc | Low | Resolved | 15m |

### Summary
- **Active Incidents**: 1 (Critical)
- **MTTR (24h)**: 52 minutes
- **Total Impact Hours**: 4.5h

Would you like details on any specific incident?`;
  }

  return `I understand you're asking about: "${query}"

Let me analyze the relevant data from your infrastructure...

Based on my analysis:
- All systems are currently operational
- No anomalies detected in the last hour
- SLO compliance is at 99.2%

Is there anything specific you'd like me to investigate further?`;
}
