import React, { useState } from 'react';
import { Check, Copy, Download, X } from 'lucide-react';
import { Verse } from '../types/scripture';

interface VerseCardModalProps {
  verse: Verse | null;
  onClose: () => void;
}

function wrapLines(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const test = current ? `${current} ${word}` : word;
    if (ctx.measureText(test).width > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export const VerseCardModal: React.FC<VerseCardModalProps> = ({ verse, onClose }) => {
  const [cardTheme, setCardTheme] = useState<'parchment' | 'obsidian'>('parchment');
  const [copied, setCopied] = useState(false);

  if (!verse) return null;

  const handleCopyCard = async () => {
    const formatted = `${verse.sanskrit}\n\n${verse.iast}\n\n“${verse.english}”\n— ${verse.citation} · Ārṣa Granthāgāra`;
    try {
      await navigator.clipboard.writeText(formatted);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleDownloadPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 1200;
    canvas.height = 760;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const isDark = cardTheme === 'obsidian';
    ctx.fillStyle = isDark ? '#110E0C' : '#FAF7F2';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Hairline gold frame
    ctx.strokeStyle = isDark ? 'rgba(212, 175, 55, 0.45)' : 'rgba(200, 90, 23, 0.35)';
    ctx.lineWidth = 2;
    ctx.strokeRect(36, 36, canvas.width - 72, canvas.height - 72);

    ctx.fillStyle = isDark ? '#E59A3C' : '#C85A17';
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(verse.citation.toUpperCase(), 80, 100);

    ctx.fillStyle = isDark ? '#F2ECE1' : '#23170F';
    ctx.font = '500 34px "Noto Serif Devanagari", serif';
    const sanskritLines = wrapLines(ctx, verse.sanskrit, 1040);
    let y = 175;
    for (const line of sanskritLines.slice(0, 4)) {
      ctx.fillText(line, 80, y);
      y += 52;
    }

    y += 16;
    ctx.fillStyle = isDark ? '#B0A394' : '#665649';
    ctx.font = 'italic 20px Georgia, serif';
    const iastLines = wrapLines(ctx, verse.iast, 1040);
    for (const line of iastLines.slice(0, 3)) {
      ctx.fillText(line, 80, y);
      y += 32;
    }

    y += 28;
    ctx.fillStyle = isDark ? '#F2ECE1' : '#23170F';
    ctx.font = '400 24px Georgia, serif';
    const engLines = wrapLines(ctx, `“${verse.english}”`, 1040);
    for (const line of engLines.slice(0, 5)) {
      ctx.fillText(line, 80, y);
      y += 36;
    }

    ctx.fillStyle = isDark ? '#B0A394' : '#665649';
    ctx.font = '500 18px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('Ārṣa Granthāgāra · Sanatan Dharma Digital Archive', 80, 685);

    const link = document.createElement('a');
    link.download = `${verse.citation.replace(/\s+/g, '_').toLowerCase()}_card.png`;
    link.href = canvas.toDataURL('image/png');
    link.click();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="verse-card-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/55 backdrop-blur-xs"
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#D4AF37]/35 bg-[#FAF7F2] dark:bg-[#1B1613] p-6 space-y-5 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#D4AF37]/20 pb-3">
          <div>
            <h2
              id="verse-card-modal-title"
              className="font-display text-2xl font-semibold text-[#23170F] dark:text-[#F2ECE1]"
            >
              Aesthetic Verse Card · {verse.citation}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close verse card modal"
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-[#D4AF37]/30 text-[#23170F] dark:text-[#F2ECE1] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Theme Switch for Card */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setCardTheme('parchment')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              cardTheme === 'parchment'
                ? 'bg-[#C85A17] border-transparent text-white'
                : 'border-[#D4AF37]/30 text-[#665649] dark:text-[#B0A394]'
            }`}
          >
            Sattvic Parchment
          </button>
          <button
            type="button"
            onClick={() => setCardTheme('obsidian')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
              cardTheme === 'obsidian'
                ? 'bg-[#E59A3C] border-transparent text-[#110E0C]'
                : 'border-[#D4AF37]/30 text-[#665649] dark:text-[#B0A394]'
            }`}
          >
            Dhyana Obsidian
          </button>
        </div>

        {/* Rendered Preview Card */}
        <div
          className={`rounded-xl border p-8 space-y-4 ${
            cardTheme === 'obsidian'
              ? 'bg-[#110E0C] border-[#D4AF37]/40 text-[#F2ECE1]'
              : 'bg-[#FAF7F2] border-[#C85A17]/30 text-[#23170F]'
          }`}
        >
          <div
            className={`text-xs font-mono-tabular font-semibold tracking-wider uppercase ${
              cardTheme === 'obsidian' ? 'text-[#E59A3C]' : 'text-[#C85A17]'
            }`}
          >
            {verse.citation}
          </div>
          <p className="font-devanagari text-2xl leading-relaxed font-medium">{verse.sanskrit}</p>
          <p
            className={`text-xs italic ${
              cardTheme === 'obsidian' ? 'text-[#B0A394]' : 'text-[#665649]'
            }`}
          >
            {verse.iast}
          </p>
          <p className="font-prose text-base leading-relaxed">“{verse.english}”</p>
          <div
            className={`pt-2 border-t text-[11px] ${
              cardTheme === 'obsidian'
                ? 'border-[#D4AF37]/20 text-[#B0A394]'
                : 'border-[#D4AF37]/30 text-[#665649]'
            }`}
          >
            Ārṣa Granthāgāra · Sanatan Dharma Digital Archive
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-end gap-3">
          <button
            type="button"
            onClick={handleCopyCard}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium rounded-lg border border-[#D4AF37]/35 text-[#23170F] dark:text-[#F2ECE1] hover:border-[#C85A17] cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'Copied Quote' : 'Copy Quote Text'}</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadPng}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-[#C85A17] dark:bg-[#E59A3C] text-white dark:text-[#110E0C] cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Download PNG Card</span>
          </button>
        </div>
      </div>
    </div>
  );
};
