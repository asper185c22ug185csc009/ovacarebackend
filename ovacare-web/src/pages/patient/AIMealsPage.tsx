import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, RotateCcw, Send, Sparkles } from 'lucide-react';
import { Card } from '../../components/ui/Card';
import { QUICK_MEAL_PROMPTS } from '../../data/constants';
import { aiMealService } from '../../services/aiMealService';
import { extractErrorMessage } from '../../utils/helpers';
import type { ChatMessage } from '../../types';

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  text: 'Hi! What would you like to eat today? Ask me for healthy PCOS-friendly meal ideas, snacks, or balanced food swaps.',
  isUser: false,
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
};

export const AIMealsPage: React.FC = () => {
  const proxyConfigured = aiMealService.isProxyConfigured();

  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const sendText = async (raw: string) => {
    const text = raw.trim();
    if (!text || sending) return;

    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, text, isUser: true, timestamp: now },
    ]);
    setInput('');
    setSending(true);

    try {
      const res = await aiMealService.sendMessage(text);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          text: res.reply,
          isUser: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now()}`,
          text: extractErrorMessage(err),
          isUser: false,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          isError: true,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendText(input);
  };

  return (
    <div className="space-y-4 max-w-4xl mx-auto">
      <Card padded={false} className="overflow-hidden flex flex-col h-[calc(100vh-11rem)] min-h-[540px]">
        {/* Header matching AIMeals.swift */}
        <div className="bg-ova-header flex items-center justify-between px-6 py-4 text-white">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white/20 backdrop-blur-sm">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-tight">AI Meal Assistant</h1>
              <p className="text-xs text-white/90">Ask what food is best for you</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMessages([INITIAL_MESSAGE])}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/18 px-3 py-1.5 text-xs font-semibold hover:bg-white/28 transition cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {/* Security Notice if proxy not yet set */}
        {!proxyConfigured && (
          <div className="flex items-start gap-2.5 bg-amber-50 border-b border-amber-200 px-5 py-3 text-xs text-amber-800">
            <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-amber-600" />
            <p>
              <strong>Backend AI proxy required:</strong> For security, the OpenRouter API key from the
              iOS app was intentionally <strong>not</strong> copied into this web frontend. Add a PHP
              proxy endpoint and set <code className="rounded bg-amber-100 px-1 py-0.5">VITE_AI_PROXY_URL</code>{' '}
              in <code className="rounded bg-amber-100 px-1 py-0.5">.env</code> to enable live replies.
            </p>
          </div>
        )}

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4 bg-[#FAF7FF]">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex ${msg.isUser ? 'justify-end' : 'justify-start'}`}
            >
              <div
                className={`max-w-[82%] sm:max-w-[70%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
                  msg.isUser
                    ? 'bg-ova-button text-white rounded-br-md'
                    : msg.isError
                    ? 'bg-rose-50 border border-rose-200 text-rose-700 rounded-bl-md'
                    : 'bg-white border border-[#EDE3FF] text-[#2E1959] rounded-bl-md'
                }`}
              >
                <p className="whitespace-pre-wrap">{msg.text}</p>
                <p
                  className={`mt-1.5 text-[10px] ${
                    msg.isUser ? 'text-white/75 text-right' : 'text-slate-400'
                  }`}
                >
                  {msg.timestamp}
                </p>
              </div>
            </div>
          ))}

          {sending && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-md bg-white border border-[#EDE3FF] px-4 py-3 text-sm text-[#7D52D9] shadow-sm">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-[#A154FC] animate-bounce" />
                  <span className="h-2 w-2 rounded-full bg-[#A154FC] animate-bounce [animation-delay:120ms]" />
                  <span className="h-2 w-2 rounded-full bg-[#A154FC] animate-bounce [animation-delay:240ms]" />
                </span>
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Quick Prompts */}
        <div className="flex items-center gap-2 overflow-x-auto px-4 py-2.5 bg-white border-t border-[#F0E6FF]">
          {QUICK_MEAL_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendText(prompt)}
              className="shrink-0 rounded-full border border-[#E6DCFA] bg-[#FAF7FF] px-3 py-1 text-xs font-medium text-[#6B29CF] hover:bg-[#EFE6FF] transition cursor-pointer"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSubmit} className="flex items-center gap-3 p-4 bg-white border-t border-[#F0E6FF]">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your meal..."
            className="flex-1 rounded-2xl border border-[#E6DCFA] bg-[#FAF7FF] px-4 py-3 text-sm text-[#1F1635] placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#A154FC]/30 focus:border-[#7D52D9]"
          />
          <button
            type="submit"
            disabled={!input.trim() || sending}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ova-button text-white shadow-md hover:brightness-105 disabled:opacity-45 disabled:cursor-not-allowed transition cursor-pointer"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </Card>
    </div>
  );
};
