import React, { useEffect, useMemo, useRef, useState } from 'react';
import { COSMOS_CHARACTERS } from '../data/cosmos';
import { VEDIC_GLOSSARY } from '../data/taxonomy';
import { GlossaryEntry } from '../types/scripture';

interface LinkedProseProps {
  text: string;
  excludeCharacterId?: string;
  onSelectCharacter: (id: string) => void;
  className?: string;
}

type ProseSegment =
  | { type: 'text'; value: string }
  | { type: 'character'; label: string; characterId: string; sanskrit: string }
  | { type: 'glossary'; label: string; entry: GlossaryEntry };

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

interface MatchCandidate {
  start: number;
  end: number;
  kind: 'character' | 'glossary';
  label: string;
  characterId?: string;
  sanskrit?: string;
  entry?: GlossaryEntry;
}

const GlossaryTermSpan: React.FC<{ label: string; entry: GlossaryEntry }> = ({ label, entry }) => {
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDocDown = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDocDown);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <span
      ref={wrapperRef}
      className="relative inline-block"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-expanded={open}
        title={`${entry.term} (${entry.devanagari}) — ${entry.definition}`}
        className="inline border-b border-dotted border-[#C85A17]/75 dark:border-[#E59A3C]/75 text-[#23170F] dark:text-[#F2ECE1] hover:text-[#C85A17] dark:hover:text-[#E59A3C] transition-colors cursor-help"
      >
        {label}
      </button>

      {open && (
        <span
          role="tooltip"
          className="absolute left-0 bottom-full mb-2 z-40 w-64 sm:w-72 rounded-xl border border-[#D4AF37]/45 bg-[#FAF7F2] dark:bg-[#161210] p-3 text-left shadow-xl pointer-events-auto"
        >
          <span className="flex items-baseline justify-between gap-2 border-b border-[#D4AF37]/20 pb-1.5">
            <span className="font-display text-sm font-semibold text-[#C85A17] dark:text-[#E59A3C]">
              {entry.term}
            </span>
            <span className="font-devanagari text-xs text-[#665649] dark:text-[#B0A394]">
              {entry.devanagari}
            </span>
          </span>
          <span className="block text-[10px] uppercase tracking-wider text-[#665649] dark:text-[#B0A394] mt-1">
            {entry.category}
          </span>
          <span className="block text-xs leading-relaxed text-[#23170F] dark:text-[#F2ECE1] mt-1">
            {entry.definition}
          </span>
        </span>
      )}
    </span>
  );
};

export const LinkedProse: React.FC<LinkedProseProps> = ({
  text,
  excludeCharacterId,
  onSelectCharacter,
  className = '',
}) => {
  const segments = useMemo<ProseSegment[]>(() => {
    if (!text) return [];

    // Build character name patterns (longest first)
    const charEntries: { pattern: string; id: string; sanskrit: string }[] = [];
    for (const c of COSMOS_CHARACTERS) {
      if (c.id === excludeCharacterId) continue;
      charEntries.push({ pattern: c.name, id: c.id, sanskrit: c.sanskrit });
      if (c.iast && c.iast.toLowerCase() !== c.name.toLowerCase()) {
        charEntries.push({ pattern: c.iast, id: c.id, sanskrit: c.sanskrit });
      }
    }
    charEntries.sort((a, b) => b.pattern.length - a.pattern.length);

    // Build glossary term patterns (longest first)
    const glossaryPatterns: { pattern: string; entry: GlossaryEntry }[] = [];
    for (const g of VEDIC_GLOSSARY) {
      glossaryPatterns.push({ pattern: g.term, entry: g });
      if (g.aliases) {
        for (const alias of g.aliases) {
          if (alias.length >= 3) {
            glossaryPatterns.push({ pattern: alias, entry: g });
          }
        }
      }
    }
    glossaryPatterns.sort((a, b) => b.pattern.length - a.pattern.length);

    const candidates: MatchCandidate[] = [];

    const overlapsExisting = (start: number, end: number) =>
      candidates.some((c) => !(end <= c.start || start >= c.end));

    // 1. Match character mentions
    for (const item of charEntries) {
      if (item.pattern.length < 3) continue;
      const rx = new RegExp(`(^|[^\\p{L}])(${escapeRegExp(item.pattern)})(?=$|[^\\p{L}])`, 'gu');
      let m: RegExpExecArray | null;
      while ((m = rx.exec(text)) !== null) {
        const start = m.index + m[1].length;
        const end = start + m[2].length;
        if (!overlapsExisting(start, end)) {
          candidates.push({
            start,
            end,
            kind: 'character',
            label: m[2],
            characterId: item.id,
            sanskrit: item.sanskrit,
          });
        }
      }
    }

    // 2. Match Sanskrit glossary terms inside remaining text
    for (const item of glossaryPatterns) {
      if (item.pattern.length < 3) continue;
      const rx = new RegExp(`(^|[^\\p{L}])(${escapeRegExp(item.pattern)})(?=$|[^\\p{L}])`, 'giu');
      let m: RegExpExecArray | null;
      while ((m = rx.exec(text)) !== null) {
        const start = m.index + m[1].length;
        const end = start + m[2].length;
        if (!overlapsExisting(start, end)) {
          candidates.push({
            start,
            end,
            kind: 'glossary',
            label: m[2],
            entry: item.entry,
          });
        }
      }
    }

    candidates.sort((a, b) => a.start - b.start);

    const out: ProseSegment[] = [];
    let cursor = 0;
    for (const cand of candidates) {
      if (cand.start > cursor) {
        out.push({ type: 'text', value: text.slice(cursor, cand.start) });
      }
      if (cand.kind === 'character' && cand.characterId) {
        out.push({
          type: 'character',
          label: cand.label,
          characterId: cand.characterId,
          sanskrit: cand.sanskrit ?? '',
        });
      } else if (cand.kind === 'glossary' && cand.entry) {
        out.push({
          type: 'glossary',
          label: cand.label,
          entry: cand.entry,
        });
      }
      cursor = cand.end;
    }
    if (cursor < text.length) {
      out.push({ type: 'text', value: text.slice(cursor) });
    }
    return out;
  }, [text, excludeCharacterId]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.type === 'text') {
          return <React.Fragment key={idx}>{seg.value}</React.Fragment>;
        }
        if (seg.type === 'character') {
          return (
            <button
              key={`${seg.characterId}-${idx}`}
              type="button"
              onClick={() => onSelectCharacter(seg.characterId)}
              title={`Open ${seg.label} (${seg.sanskrit}) dossier`}
              className="inline font-medium text-[#C85A17] dark:text-[#E59A3C] underline decoration-[#C85A17]/45 dark:decoration-[#E59A3C]/45 underline-offset-2 hover:decoration-[#C85A17] dark:hover:decoration-[#E59A3C] transition-colors cursor-pointer"
            >
              {seg.label}
            </button>
          );
        }
        return <GlossaryTermSpan key={`${seg.entry.term}-${idx}`} label={seg.label} entry={seg.entry} />;
      })}
    </span>
  );
};
