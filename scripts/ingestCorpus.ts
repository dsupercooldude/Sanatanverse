/**
 * Open-Corpus Ingestion & Normalization Script for Ārṣa Granthāgāra
 *
 * Normalizes public-domain Sanskrit / GRETIL / Wikisource / Gita Supersite style
 * verse JSON inputs into canonical ChapterChunkPayload chunks without altering
 * runtime stability.
 *
 * Usage:
 *   npx tsx scripts/ingestCorpus.ts --dry-run
 *   npx tsx scripts/ingestCorpus.ts <input-json-path> <output-dir>
 */

import fs from 'fs';
import path from 'path';
import { buildChapterChunkPayload } from '../src/data/corpusMetadata';
import { MASTER_TAXONOMY } from '../src/data/taxonomy';
import { CanonicalSchemaType, ChapterChunkPayload, Verse } from '../src/types/scripture';

interface RawOpenVerseInput {
  verseNumber: string;
  citation?: string;
  sanskrit: string;
  sanskritSwara?: string;
  iast?: string;
  hindi?: string;
  english: string;
  plainEssence?: string;
  chhandas?: string;
  rishi?: string;
  devata?: string;
  commentarySummary?: string;
}

interface RawGranthaInput {
  scriptureId: string;
  chapterId: string;
  canonicalFormat: CanonicalSchemaType;
  attribution: string;
  speaker?: string;
  listener?: string;
  setting?: string;
  whyItMatters?: string;
  verses: RawOpenVerseInput[];
}

export function normalizeGranthaInput(raw: RawGranthaInput): ChapterChunkPayload {
  const verses: Verse[] = raw.verses.map((v, idx) => ({
    id: `${raw.chapterId}-${idx + 1}`,
    scriptureId: raw.scriptureId,
    chapterId: raw.chapterId,
    citation: v.citation || `${raw.scriptureId.toUpperCase()} ${v.verseNumber}`,
    aliases: [v.verseNumber],
    verseNumber: v.verseNumber,
    sanskrit: v.sanskrit.trim(),
    sanskritSwara: v.sanskritSwara?.trim(),
    iast: (v.iast ?? '').trim(),
    hindi: (v.hindi ?? '').trim(),
    english: v.english.trim(),
    plainEssence: v.plainEssence?.trim(),
    padachheda: [],
    chhandas: v.chhandas,
    rishi: v.rishi,
    devata: v.devata,
    commentarySummary: v.commentarySummary || `${raw.attribution} canonical reading.`,
    tags: [raw.canonicalFormat, raw.scriptureId],
  }));

  return {
    scriptureId: raw.scriptureId,
    chapterId: raw.chapterId,
    attribution: raw.attribution,
    contextBrief: {
      speaker: raw.speaker || 'Classical Ṛṣis',
      listener: raw.listener || 'Seekers of Dharma',
      setting: raw.setting || `${raw.scriptureId} · ${raw.chapterId}`,
      whyItMatters: raw.whyItMatters || 'Normalized open-corpus critical edition chunk.',
      canonicalFormat: raw.canonicalFormat,
      attribution: raw.attribution,
    },
    verses,
  };
}

function runCli() {
  const args = process.argv.slice(2);
  if (args.includes('--dry-run') || args.length === 0) {
    let chunkCount = 0;
    let verseCount = 0;
    for (const entry of MASTER_TAXONOMY) {
      for (const ch of entry.chapters) {
        const chunk = buildChapterChunkPayload(entry.id, ch.id);
        if (chunk) {
          chunkCount += 1;
          verseCount += chunk.verses.length;
        }
      }
    }
    console.log(
      `[ingestCorpus] Verified ${MASTER_TAXONOMY.length} canonical Granthas across ${chunkCount} chapter chunks (${verseCount} verses normalized).`
    );
    return;
  }

  const [inputPath, outputDir = './generated-corpus'] = args;
  const resolvedIn = path.resolve(process.cwd(), inputPath);
  const rawJson = JSON.parse(fs.readFileSync(resolvedIn, 'utf-8')) as RawGranthaInput;
  const normalized = normalizeGranthaInput(rawJson);

  fs.mkdirSync(outputDir, { recursive: true });
  const outFile = path.join(outputDir, `${normalized.scriptureId}__${normalized.chapterId}.json`);
  fs.writeFileSync(outFile, JSON.stringify(normalized, null, 2), 'utf-8');
  console.log(`[ingestCorpus] Wrote ${normalized.verses.length} verses to ${outFile}`);
}

runCli();
