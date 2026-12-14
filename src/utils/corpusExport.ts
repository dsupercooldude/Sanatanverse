import { CANONICAL_STRUCTURES, getCanonicalStructureForScripture } from '../data/canonicalStructure';
import { CanonicalCollectionCatalog, CanonicalDivisionNode } from '../data/canonical/types';
import { enrichVerse } from '../data/corpusMetadata';
import { SCRIPTURES_VERSES } from '../data/scriptures';
import { MASTER_TAXONOMY } from '../data/taxonomy';
import { ScriptureEntry, Verse } from '../types/scripture';

export type ExportScope = 'canon546k' | 'all66';

export interface CanonicalCoordinateRow {
  scriptureId: string;
  code: string;
  scriptureTitle: string;
  category: string;
  divisionNumber: string;
  divisionName: string;
  verseIndex: number;
  citation: string;
  status: 'verbatim_loaded' | 'canonical_coordinate_indexed';
  sanskrit: string;
  iast: string;
  hindi: string;
  hinglish: string;
  urdu: string;
  english: string;
  criticalEdition: string;
  externalEditionLabel: string;
  externalEditionUrl: string;
}

const CANON_546K_IDS = new Set([
  'rigveda',
  'shukla-yajurveda',
  'krishna-yajurveda',
  'samaveda',
  'atharvaveda',
  'valmiki-ramayana',
  'mahabharata',
  'brahma-purana',
  'padma-purana',
  'vishnu-purana',
  'shiva-purana',
  'bhagavata-purana',
  'narada-purana',
  'markandeya-purana',
  'agni-purana',
  'bhavishya-purana',
  'brahmavaivarta-purana',
  'linga-purana',
  'varaha-purana',
  'skanda-purana',
  'vamana-purana',
  'kurma-purana',
  'matsya-purana',
  'garuda-purana',
  'brahmanda-purana',
]);

export function csvEscape(value: string | number | undefined | null): string {
  if (value === undefined || value === null) return '';
  const str = String(value);
  if (
    str.includes('"') ||
    str.includes(',') ||
    str.includes('\n') ||
    str.includes('\r')
  ) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

const VERSES_CSV_HEADERS = [
  'id',
  'scriptureId',
  'scriptureCode',
  'scriptureTitle',
  'citation',
  'verseNumber',
  'sanskrit',
  'sanskritSwara',
  'iast',
  'hindi',
  'hinglish',
  'urdu',
  'english',
  'plainEssence',
  'commentarySummary',
  'rishi',
  'devata',
  'chhandas',
  'externalArchiveUrl',
];

export function buildVersesJson(verses: Verse[]): string {
  const scriptureMap = new Map<string, ScriptureEntry>(
    MASTER_TAXONOMY.map((s) => [s.id, s])
  );
  const enriched = verses.map((v) => {
    const e = enrichVerse(v);
    const meta = scriptureMap.get(v.scriptureId);
    const canon = getCanonicalStructureForScripture(v.scriptureId);
    return {
      ...e,
      scriptureCode: meta?.code ?? v.scriptureId,
      scriptureTitle: meta?.title ?? v.scriptureId,
      externalArchiveLabel: canon?.externalArchiveLabel ?? '',
      externalArchiveUrl: canon?.externalArchiveUrl ?? '',
    };
  });
  return JSON.stringify(
    {
      archive: 'Ārṣa Granthāgāra · Sanatan Dharma Scripture Corpus',
      exportedAt: new Date().toISOString(),
      totalVerses: enriched.length,
      verses: enriched,
    },
    null,
    2
  );
}

export function buildVersesCsv(verses: Verse[]): string {
  const scriptureMap = new Map<string, ScriptureEntry>(
    MASTER_TAXONOMY.map((s) => [s.id, s])
  );
  const lines: string[] = [VERSES_CSV_HEADERS.join(',')];
  for (const raw of verses) {
    const v = enrichVerse(raw);
    const s = scriptureMap.get(v.scriptureId);
    const canon = getCanonicalStructureForScripture(v.scriptureId);
    lines.push(
      [
        csvEscape(v.id),
        csvEscape(v.scriptureId),
        csvEscape(s?.code ?? ''),
        csvEscape(s?.title ?? ''),
        csvEscape(v.citation),
        csvEscape(v.verseNumber),
        csvEscape(v.sanskrit),
        csvEscape(v.sanskritSwara ?? ''),
        csvEscape(v.iast),
        csvEscape(v.hindi),
        csvEscape(v.hinglish ?? ''),
        csvEscape(v.urdu ?? ''),
        csvEscape(v.english),
        csvEscape(v.plainEssence ?? ''),
        csvEscape(v.commentarySummary),
        csvEscape(v.rishi ?? ''),
        csvEscape(v.devata ?? ''),
        csvEscape(v.chhandas ?? ''),
        csvEscape(canon?.externalArchiveUrl ?? ''),
      ].join(',')
    );
  }
  return `\uFEFF${lines.join('\n')}`;
}

export function buildVersesMarkdown(verses: Verse[], heading = 'Ārṣa Granthāgāra · Scripture Export'): string {
  const scriptureMap = new Map<string, ScriptureEntry>(
    MASTER_TAXONOMY.map((s) => [s.id, s])
  );
  const blocks: string[] = [
    `# ${heading}`,
    '',
    `Exported ${verses.length} verbatim primary verse(s) with multi-lingual apparatus.`,
    '',
  ];

  for (const raw of verses) {
    const v = enrichVerse(raw);
    const s = scriptureMap.get(v.scriptureId);
    const canon = getCanonicalStructureForScripture(v.scriptureId);
    blocks.push(`## ${v.citation}${s ? ` — ${s.title}` : ''}`);
    blocks.push('');
    if (v.rishi || v.devata || v.chhandas) {
      blocks.push(
        `*Meta:* ${[v.chhandas, v.rishi ? `Rishi: ${v.rishi}` : '', v.devata ? `Devata: ${v.devata}` : '']
          .filter(Boolean)
          .join(' · ')}`
      );
      blocks.push('');
    }
    blocks.push(`**Sanskrit:** ${v.sanskrit}`);
    blocks.push('');
    blocks.push(`**IAST:** *${v.iast}*`);
    blocks.push('');
    blocks.push(`**Hindi:** ${v.hindi}`);
    if (v.hinglish) {
      blocks.push('');
      blocks.push(`**Hinglish:** ${v.hinglish}`);
    }
    if (v.urdu) {
      blocks.push('');
      blocks.push(`**Urdu:** ${v.urdu}`);
    }
    blocks.push('');
    blocks.push(`**English:** ${v.english}`);
    blocks.push('');
    blocks.push(`**Commentary Note:** ${v.commentarySummary}`);
    if (canon?.externalArchiveUrl) {
      blocks.push('');
      blocks.push(`**Authoritative Critical Source:** [${canon.externalArchiveLabel}](${canon.externalArchiveUrl})`);
    }
    blocks.push('');
    blocks.push('---');
    blocks.push('');
  }
  return blocks.join('\n');
}

function inferDivisionNumberForVerse(
  verse: Verse,
  catalog: CanonicalCollectionCatalog
): string {
  const exactFeatured = catalog.divisions.find(
    (d) =>
      d.featuredCitation &&
      d.featuredCitation.trim().toLowerCase() === verse.citation.trim().toLowerCase()
  );
  if (exactFeatured) return exactFeatured.number;

  const numMatch = verse.citation.match(/\b(\d+)/);
  if (numMatch) {
    const candidate = numMatch[1];
    const divMatch = catalog.divisions.find(
      (d) => d.number === candidate || String(Number.parseInt(d.number, 10)) === candidate
    );
    if (divMatch) return divMatch.number;
  }

  return catalog.divisions[0]?.number ?? '1';
}

function buildVerbatimDivisionIndex(): Map<string, Map<string, Map<number, Verse>>> {
  const index = new Map<string, Map<string, Map<number, Verse>>>();

  for (const raw of SCRIPTURES_VERSES) {
    const catalog = CANONICAL_STRUCTURES[raw.scriptureId];
    if (!catalog || catalog.divisions.length === 0) continue;

    const divNumber = inferDivisionNumberForVerse(raw, catalog);
    const targetDiv =
      catalog.divisions.find((d) => d.number === divNumber) ?? catalog.divisions[0];

    let byDiv = index.get(raw.scriptureId);
    if (!byDiv) {
      byDiv = new Map();
      index.set(raw.scriptureId, byDiv);
    }
    let slotMap = byDiv.get(targetDiv.number);
    if (!slotMap) {
      slotMap = new Map();
      byDiv.set(targetDiv.number, slotMap);
    }

    const enriched = enrichVerse(raw);
    const tailStr = String(raw.verseNumber).split('.').pop() ?? String(raw.verseNumber);
    const parsedNum = Number.parseInt(tailStr, 10);
    let slot =
      Number.isFinite(parsedNum) && parsedNum >= 1 && parsedNum <= targetDiv.estimatedVerses
        ? parsedNum
        : 1;
    while (slotMap.has(slot) && slot < targetDiv.estimatedVerses) {
      slot += 1;
    }
    while (slotMap.has(slot) && slot > 1) {
      slot -= 1;
    }
    slotMap.set(slot, enriched);
  }

  return index;
}

export function* generateCanonicalCoordinateRows(options?: {
  scriptureId?: string;
  scope?: ExportScope;
}): Generator<CanonicalCoordinateRow, void, unknown> {
  const scope: ExportScope = options?.scope ?? 'canon546k';
  const targetScriptureId = options?.scriptureId?.trim();
  const verbatimIndex = buildVerbatimDivisionIndex();

  const orderedEntries = MASTER_TAXONOMY.filter((entry) => {
    if (targetScriptureId) return entry.id === targetScriptureId;
    if (scope === 'canon546k') return CANON_546K_IDS.has(entry.id);
    return true;
  });

  for (const entry of orderedEntries) {
    const catalog = CANONICAL_STRUCTURES[entry.id];
    if (!catalog) continue;
    const scriptureDivIndex = verbatimIndex.get(entry.id);

    for (const div of catalog.divisions) {
      const slotMap = scriptureDivIndex?.get(div.number);
      const count = div.estimatedVerses;

      for (let i = 1; i <= count; i += 1) {
        const verbatim = slotMap?.get(i);
        if (verbatim) {
          yield {
            scriptureId: entry.id,
            code: entry.code,
            scriptureTitle: entry.title,
            category: entry.category,
            divisionNumber: div.number,
            divisionName: div.name,
            verseIndex: i,
            citation: verbatim.citation,
            status: 'verbatim_loaded',
            sanskrit: verbatim.sanskrit,
            iast: verbatim.iast,
            hindi: verbatim.hindi,
            hinglish: verbatim.hinglish ?? '',
            urdu: verbatim.urdu ?? '',
            english: verbatim.english,
            criticalEdition: catalog.criticalEdition,
            externalEditionLabel: div.externalEditionLabel,
            externalEditionUrl: div.externalEditionUrl,
          };
        } else {
          yield {
            scriptureId: entry.id,
            code: entry.code,
            scriptureTitle: entry.title,
            category: entry.category,
            divisionNumber: div.number,
            divisionName: div.name,
            verseIndex: i,
            citation: `${entry.code} ${div.number}.${i}`,
            status: 'canonical_coordinate_indexed',
            sanskrit: '',
            iast: '',
            hindi: '',
            hinglish: '',
            urdu: '',
            english: '',
            criticalEdition: catalog.criticalEdition,
            externalEditionLabel: div.externalEditionLabel,
            externalEditionUrl: div.externalEditionUrl,
          };
        }
      }
    }
  }
}

export const CONCORDANCE_CSV_HEADER =
  'scriptureId,code,scriptureTitle,category,divisionNumber,divisionName,verseIndex,citation,status,sanskrit,iast,hindi,hinglish,urdu,english,criticalEdition,externalEditionLabel,externalEditionUrl';

export function formatCanonicalCoordinateCsvRow(row: CanonicalCoordinateRow): string {
  if (row.status === 'verbatim_loaded') {
    return [
      csvEscape(row.scriptureId),
      csvEscape(row.code),
      csvEscape(row.scriptureTitle),
      csvEscape(row.category),
      csvEscape(row.divisionNumber),
      csvEscape(row.divisionName),
      row.verseIndex,
      csvEscape(row.citation),
      row.status,
      csvEscape(row.sanskrit),
      csvEscape(row.iast),
      csvEscape(row.hindi),
      csvEscape(row.hinglish),
      csvEscape(row.urdu),
      csvEscape(row.english),
      csvEscape(row.criticalEdition),
      csvEscape(row.externalEditionLabel),
      csvEscape(row.externalEditionUrl),
    ].join(',');
  }

  // Fast path for indexed coordinate rows with empty text columns
  return `${csvEscape(row.scriptureId)},${csvEscape(row.code)},${csvEscape(row.scriptureTitle)},${csvEscape(row.category)},${row.divisionNumber},${csvEscape(row.divisionName)},${row.verseIndex},${csvEscape(row.citation)},canonical_coordinate_indexed,,,,,,,${csvEscape(row.criticalEdition)},${csvEscape(row.externalEditionLabel)},${csvEscape(row.externalEditionUrl)}`;
}

export function countExpectedCoordinates(options?: {
  scriptureId?: string;
  scope?: ExportScope;
}): number {
  const scope: ExportScope = options?.scope ?? 'canon546k';
  const targetScriptureId = options?.scriptureId?.trim();
  let total = 0;
  for (const entry of MASTER_TAXONOMY) {
    if (targetScriptureId && entry.id !== targetScriptureId) continue;
    if (!targetScriptureId && scope === 'canon546k' && !CANON_546K_IDS.has(entry.id)) continue;
    const catalog = CANONICAL_STRUCTURES[entry.id];
    if (!catalog) continue;
    for (const d of catalog.divisions as CanonicalDivisionNode[]) {
      total += d.estimatedVerses;
    }
  }
  return total;
}

export function triggerClientDownload(
  filename: string,
  content: string,
  mimeType: string
): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
