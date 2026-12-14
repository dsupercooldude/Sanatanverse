import React, { useEffect, useRef, useState } from 'react';
import { Send, Sparkles, Trash2, X } from 'lucide-react';
import { Verse } from '../types/scripture';

interface ChatMessage {
  id: string;
  role: 'user' | 'model';
  text: string;
  meta?: string;
}

export interface ExternalGuidePrompt {
  id: string;
  label: string;
  prompt: string;
}

interface DharmaGuideDrawerProps {
  open: boolean;
  onClose: () => void;
  activeVerse: Verse | null;
  aiConfigured: boolean;
  externalPrompt?: ExternalGuidePrompt | null;
}

type ModelTier = 'fast' | 'general' | 'complex' | 'deep';
type TraditionRole = 'acharya' | 'advaita' | 'vishishtadvaita' | 'dvaita' | 'grammar';

function buildOfflineFallbackResponse(
  prompt: string,
  verse: Verse | null,
  role: TraditionRole
): string {
  const q = prompt.toLowerCase();
  if (!verse) {
    return `Local Offline Study Note (${role}): Select any verse in the Scripture Reader (such as BG 2.47, RV 1.1.1, Isha 1, or YS 1.2) or explore any connection in Connect Two (such as Hanuman → Ganesha via Shani in Brahmavaivarta Purana and Rudra-Shiva lore) for full scriptural citations. Live Gemini responses activate automatically when GEMINI_API_KEY is configured in Settings > Secrets.`;
  }

  if (q.includes('grammar') || q.includes('sandhi') || q.includes('samasa') || role === 'grammar') {
    const padLines =
      verse.padachheda.length > 0
        ? verse.padachheda.map((p) => `• ${p.word} (${p.iast}): ${p.meaning}`).join('\n')
        : 'Word-by-word Padachheda breakdown is not attached to this verse.';
    return `Padachheda & Grammatical Study for ${verse.citation} (Local Offline Fallback):\n\n${padLines}\n\nMeter / Lineage: ${verse.chhandas ?? 'Classical Anushtubh / Sutra'} · ${verse.rishi ?? 'Traditional Parampara'}.`;
  }

  const lensIntro: Record<TraditionRole, string> = {
    acharya: 'Comparative Acharya Synthesis',
    advaita: 'Advaita Vedanta Lens (Adi Shankaracharya)',
    vishishtadvaita: 'Vishishtadvaita Lens (Sri Ramanujacharya)',
    dvaita: 'Dvaita Tattvavada Lens (Sri Madhvacharya)',
    grammar: 'Paninian Grammatical Lens',
  };

  return `${lensIntro[role]} on ${verse.citation} (Local Offline Fallback):\n\nSanskrit: ${verse.sanskrit}\nEnglish: ${verse.english}\n\nTraditional Note: ${verse.commentarySummary}\n\nHindi Bhavartha: ${verse.hindi}`;
}

export const DharmaGuideDrawer: React.FC<DharmaGuideDrawerProps> = ({
  open,
  onClose,
  activeVerse,
  aiConfigured,
  externalPrompt = null,
}) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'model',
      text: 'Namaste. Ask about Sandhi-Samasa breakdowns, Upanishadic cross-references, Purāṇic character links (like Hanumān & Gaṇeśa), or Advaita, Vishishtadvaita, and Dvaita commentaries.',
      meta: aiConfigured ? 'Gemini Ready' : 'Offline Commentary Fallback Active',
    },
  ]);
  const [input, setInput] = useState('');
  const [modelTier, setModelTier] = useState<ModelTier>('general');
  const [traditionRole, setTraditionRole] = useState<TraditionRole>('acharya');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const lastHandledPromptIdRef = useRef<string | null>(null);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    if (open && externalPrompt && externalPrompt.id !== lastHandledPromptIdRef.current) {
      lastHandledPromptIdRef.current = externalPrompt.id;
      setInput(externalPrompt.prompt);
    }
  }, [open, externalPrompt]);

  if (!open) return null;

  const sendMessage = async (textToSend: string) => {
    const trimmed = textToSend.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };

    const nextThread = [...messages, userMsg];
    setMessages(nextThread);
    setInput('');
    setErrorMsg('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          modelTier,
          traditionRole,
          verseContext: activeVerse
            ? {
                citation: activeVerse.citation,
                sanskrit: activeVerse.sanskrit,
                iast: activeVerse.iast,
                hindi: activeVerse.hindi,
                english: activeVerse.english,
                commentarySummary: activeVerse.commentarySummary,
              }
            : undefined,
          messages: nextThread
            .filter((m) => m.id !== 'welcome')
            .map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 503 && data.code === 'NO_API_KEY') {
          const fallbackReply = buildOfflineFallbackResponse(trimmed, activeVerse, traditionRole);
          setMessages((prev) => [
            ...prev,
            {
              id: `m-${Date.now()}`,
              role: 'model',
              text: fallbackReply,
              meta: 'Local Offline Commentary Fallback',
            },
          ]);
        } else {
          setErrorMsg(
            data.requiresPaidKey
              ? `${data.error} — Switch to Study (gemini-4-hydrogen) or Fast (gemini-3.5-flash-lite), or configure a paid API key in Settings > Secrets.`
              : data.error || 'Unable to reach Dharma Guide.'
          );
        }
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `m-${Date.now()}`,
            role: 'model',
            text: data.reply,
            meta: data.model,
          },
        ]);
      }
    } catch {
      const fallbackReply = buildOfflineFallbackResponse(trimmed, activeVerse, traditionRole);
      setMessages((prev) => [
        ...prev,
        {
          id: `m-${Date.now()}`,
          role: 'model',
          text: fallbackReply,
          meta: 'Offline Commentary Fallback',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const quickPrompts = activeVerse
    ? [
        `Break down the Sandhi and Samasa in ${activeVerse.citation}`,
        `Compare Advaita and Vishishtadvaita views on ${activeVerse.citation}`,
        `Show Shruti/Smriti cross-references related to ${activeVerse.citation}`,
      ]
    : [
        'Explain the relationship between Shruti and Smriti',
        'How does Nishkama Karma connect Isha 2 and Gita 2.47?',
        'What are the four Mahavakyas across the four Vedas?',
      ];

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close Dharma Guide drawer"
        onClick={onClose}
        className="flex-1 bg-black/45 backdrop-blur-xs cursor-pointer"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Ask Dharma Guide AI Companion"
        className="w-full max-w-lg bg-[#FAF7F2] dark:bg-[#110E0C] border-l border-[#D4AF37]/30 flex flex-col h-full shadow-2xl"
      >
        {/* Header */}
        <div className="p-5 border-b border-[#D4AF37]/25 flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#C85A17] dark:text-[#E59A3C]" />
              <h2 className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]">
                Dharma Guide
              </h2>
            </div>
            <p className="text-xs text-[#665649] dark:text-[#B0A394]">
              {aiConfigured
                ? 'Gemini Connected · Multi-turn Scriptural Study'
                : 'Local Offline Commentary Fallback Active'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() =>
                setMessages([
                  {
                    id: 'welcome',
                    role: 'model',
                    text: 'Conversation cleared. Pose your next question on scripture, grammar, or darshana.',
                    meta: aiConfigured ? 'Gemini Ready' : 'Offline Commentary Fallback Active',
                  },
                ])
              }
              aria-label="Clear chat history"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#D4AF37]/30 text-[#665649] dark:text-[#B0A394] hover:text-[#23170F] dark:hover:text-[#F2ECE1] cursor-pointer"
            >
              <Trash2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Dharma Guide"
              className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#D4AF37]/30 text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Context & Role/Model Controls */}
        <div className="p-4 border-b border-[#D4AF37]/20 bg-white/60 dark:bg-[#1B1613]/70 space-y-3">
          {activeVerse && (
            <div className="text-xs text-[#665649] dark:text-[#B0A394] flex items-center justify-between gap-2">
              <span className="truncate">
                Context: <strong className="text-[#C85A17] dark:text-[#E59A3C]">{activeVerse.citation}</strong> ·{' '}
                {activeVerse.sanskrit.slice(0, 48)}...
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label
                htmlFor="guide-role-select"
                className="block text-[11px] font-medium text-[#665649] dark:text-[#B0A394] mb-1"
              >
                Commentary Role
              </label>
              <select
                id="guide-role-select"
                value={traditionRole}
                onChange={(e) => setTraditionRole(e.target.value as TraditionRole)}
                className="w-full px-2.5 py-1.5 text-xs rounded-md border border-[#D4AF37]/30 bg-white dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1]"
              >
                <option value="acharya">Comparative Acharya</option>
                <option value="advaita">Advaita (Adi Shankara)</option>
                <option value="vishishtadvaita">Vishishtadvaita (Ramanuja)</option>
                <option value="dvaita">Dvaita (Madhvacharya)</option>
                <option value="grammar">Paninian Grammar</option>
              </select>
            </div>

            <div>
              <label
                htmlFor="guide-model-select"
                className="block text-[11px] font-medium text-[#665649] dark:text-[#B0A394] mb-1"
              >
                Reasoning Engine
              </label>
              <select
                id="guide-model-select"
                value={modelTier}
                onChange={(e) => setModelTier(e.target.value as ModelTier)}
                className="w-full px-2.5 py-1.5 text-xs rounded-md border border-[#D4AF37]/30 bg-white dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1]"
              >
                <option value="general">Study (Hydrogen)</option>
                <option value="fast">Fast Lookup (Flash Lite)</option>
                <option value="complex">Interactive (Neon · Paid)</option>
                <option value="deep">Deep Reason (Carbon · Paid)</option>
              </select>
            </div>
          </div>
        </div>

        {/* Scrollable Message Thread */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div
                className={`max-w-[88%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                  msg.role === 'user'
                    ? 'bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C]'
                    : 'border border-[#D4AF37]/30 bg-white/90 dark:bg-[#1B1613] text-[#23170F] dark:text-[#F2ECE1]'
                }`}
              >
                {msg.text}
              </div>
              {msg.meta && (
                <span className="text-[11px] text-[#665649] dark:text-[#B0A394] mt-1 px-1">
                  {msg.id === 'welcome'
                    ? aiConfigured
                      ? 'Gemini Ready'
                      : 'Offline Commentary Fallback Active'
                    : msg.meta}
                </span>
              )}
            </div>
          ))}

          {loading && (
            <div className="text-xs text-[#665649] dark:text-[#B0A394] italic">
              Contemplating scriptural sources...
            </div>
          )}

          {errorMsg && (
            <div className="rounded-lg border border-red-500/40 bg-red-500/10 px-3 py-2 text-xs text-red-700 dark:text-red-300">
              {errorMsg}
            </div>
          )}

          <div ref={scrollEndRef} />
        </div>

        {/* Quick Prompts + Composer */}
        <div className="p-4 border-t border-[#D4AF37]/25 bg-white/70 dark:bg-[#1B1613]/80 space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {quickPrompts.map((qp) => (
              <button
                key={qp}
                type="button"
                onClick={() => sendMessage(qp)}
                className="text-left text-[11px] px-2.5 py-1 rounded-md border border-[#D4AF37]/30 bg-[#FAF7F2] dark:bg-[#110E0C] text-[#665649] dark:text-[#B0A394] hover:border-[#C85A17] hover:text-[#23170F] dark:hover:text-[#F2ECE1] transition-colors cursor-pointer"
              >
                {qp}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="dharma-guide-input" className="sr-only">
              Ask Dharma Guide
            </label>
            <input
              id="dharma-guide-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about grammar, philosophy, or cross-references..."
              className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-[#D4AF37]/35 bg-white dark:bg-[#110E0C] text-[#23170F] dark:text-[#F2ECE1] focus:outline-none focus:ring-1 focus:ring-[#C85A17]"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              aria-label="Send question to Dharma Guide"
              className="inline-flex items-center justify-center w-10 h-10 rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] disabled:opacity-50 cursor-pointer"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      </aside>
    </div>
  );
};
