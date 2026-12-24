import { useEffect, useRef, useState, type FormEvent } from 'react';
import { AlertTriangle, Bot, RefreshCw, Send, User } from 'lucide-react';
import { isAiConfigured, sendAssistantMessage } from '../../services/aiService';
import type { ChatMessage } from '../../types';
import { PageHeader, Card, Badge } from '../../components/ui/DataDisplay';
import { Button } from '../../components/ui/Button';

const QUICK_PROMPTS = [
  'How do I submit a daily task update?',
  'Steps to apply for leave in WorkHive',
  'Tips to plan my work schedule effectively',
];

function createMessage(text: string, isUser: boolean, isError = false): ChatMessage {
  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    text,
    isUser,
    isError,
    timestamp: new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }),
  };
}

export default function EmployeeChatbotPage() {
  const configured = isAiConfigured();
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    createMessage("Hi! I'm your WorkHive Assistant. How can I help you today?", false),
  ]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [lastPrompt, setLastPrompt] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const dispatchPrompt = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setLastPrompt(trimmed);
    setMessages((prev) => [...prev, createMessage(trimmed, true)]);
    setInput('');
    setSending(true);

    try {
      const history = messages
        .filter((m) => !m.isError)
        .map((m) => ({
          role: m.isUser ? ('user' as const) : ('assistant' as const),
          content: m.text,
        }));
      const reply = await sendAssistantMessage(trimmed, history);
      setMessages((prev) => [...prev, createMessage(reply, false)]);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to reach AI Assistant.';
      setMessages((prev) => [...prev, createMessage(msg, false, true)]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    dispatchPrompt(input);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <PageHeader
        title="WorkHive AI Assistant"
        description="Powered by the same OpenRouter assistant prompt as the iOS app."
        actions={
          <Badge variant={configured ? 'success' : 'warning'}>
            {configured ? 'Configured' : 'API key required'}
          </Badge>
        }
      />

      {!configured && (
        <div className="flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-semibold">OpenRouter API key not configured</p>
            <p className="mt-1 text-xs leading-relaxed text-amber-800">
              For security, the hardcoded key from the iOS source was intentionally excluded from
              this web bundle. Add <code className="rounded bg-amber-100 px-1 py-0.5">VITE_OPENROUTER_API_KEY</code>{' '}
              to <code className="rounded bg-amber-100 px-1 py-0.5">web-app/.env</code> (or better,
              proxy AI calls through a PHP endpoint in production) and restart the dev server.
            </p>
          </div>
        </div>
      )}

      <Card className="flex h-[560px] flex-col p-0 overflow-hidden">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.isUser ? 'flex-row-reverse' : 'flex-row'}`}
            >
              <div
                className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                  msg.isUser
                    ? 'bg-slate-900 text-white'
                    : msg.isError
                      ? 'bg-red-100 text-red-600'
                      : 'bg-[#FFF3CD] text-[#855B00]'
                }`}
              >
                {msg.isUser ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
              </div>
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.isUser
                    ? 'bg-[#FDB913] text-slate-950 font-medium rounded-tr-sm'
                    : msg.isError
                      ? 'border border-red-200 bg-red-50 text-red-800 rounded-tl-sm'
                      : 'bg-slate-100 text-slate-800 rounded-tl-sm'
                }`}
              >
                <p>{msg.text}</p>
                <div className="mt-1 flex items-center justify-between gap-3">
                  <span className="text-[10px] opacity-60">{msg.timestamp}</span>
                  {msg.isError && lastPrompt && (
                    <button
                      type="button"
                      onClick={() => dispatchPrompt(lastPrompt)}
                      className="inline-flex items-center gap-1 text-[11px] font-semibold text-red-700 hover:underline"
                    >
                      <RefreshCw className="h-3 w-3" /> Retry
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#FFF3CD] text-[#855B00]">
                <Bot className="h-4 w-4" />
              </div>
              <div className="rounded-2xl rounded-tl-sm bg-slate-100 px-4 py-3 text-xs font-medium text-slate-500">
                Thinking...
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        <div className="border-t border-slate-100 bg-slate-50/70 p-3.5 space-y-2.5">
          <div className="flex flex-wrap gap-1.5">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => dispatchPrompt(prompt)}
                disabled={sending}
                className="rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition hover:border-[#FDB913] hover:text-slate-900 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>
          <form onSubmit={handleSubmit} className="flex items-center gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about tasks, reminders, or leave requests..."
              className="h-11 flex-1 rounded-xl border border-slate-200 bg-white px-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-[#FDB913] focus:outline-none focus:ring-2 focus:ring-[#FDB913]/25"
              disabled={sending}
            />
            <Button type="submit" isLoading={sending} disabled={!input.trim()} leftIcon={<Send className="h-4 w-4" />}>
              Send
            </Button>
          </form>
        </div>
      </Card>
    </div>
  );
}
