import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CANONICAL_GRAND_TOTALS,
  CANONICAL_STRUCTURES,
  getCanonicalStructureForScripture,
} from '../data/canonicalStructure';
import { buildChapterChunkPayload } from '../data/corpusMetadata';
import {
  DEFAULT_LEARNING_PROGRESS,
  getRecommendedNextModule,
  LEARNING_STAGES,
} from '../data/learningCurriculum';
import { SCRIPTURES_VERSES } from '../data/scriptures';
import { MASTER_TAXONOMY } from '../data/taxonomy';
import { parseSwaraSegments } from './ambientAudio';
import {
  buildVersesCsv,
  buildVersesJson,
  buildVersesMarkdown,
  countExpectedCoordinates,
  generateCanonicalCoordinateRows,
} from './corpusExport';
import { getLanguageDir, UI_LANGUAGES } from './i18n';
import {
  buildDiagnosticReport,
  filterMasterIndex,
  resolveCitation,
  searchVerses,
} from './scriptureEngine';

test('citation resolver resolves exact and expanded primary scripture citations', () => {
  const bg = resolveCitation('BG 2.47');
  assert.ok(bg);
  assert.equal(bg.verse.id, 'bg-2-47');
  assert.equal(bg.scripture.id, 'bhagavad-gita');

  const rv = resolveCitation('rv 1.1.1');
  assert.ok(rv);
  assert.equal(rv.verse.citation, 'RV 1.1.1');

  const gayatri = resolveCitation('RV 3.62.10');
  assert.ok(gayatri);
  assert.equal(gayatri.verse.id, 'rv-3-62-10');

  const nasadiya = resolveCitation('RV 10.129.1');
  assert.ok(nasadiya);
  assert.equal(nasadiya.verse.id, 'rv-10-129-1');

  const ys = resolveCitation('YS 1.2');
  assert.ok(ys);
  assert.equal(ys.verse.citation, 'YS 1.2');

  const isha = resolveCitation('Isha 1');
  assert.ok(isha);
  assert.equal(isha.verse.citation, 'Isha 1');

  const mandukya = resolveCitation('Mandukya 12');
  assert.ok(mandukya);
  assert.equal(mandukya.verse.id, 'mandukya-12');

  const sundara = resolveCitation('VR 5.1.1');
  assert.ok(sundara);
  assert.equal(sundara.verse.id, 'vr-5-1-1');

  const sb = resolveCitation('SB 10.1.1');
  assert.ok(sb);
  assert.equal(sb.verse.id, 'sb-10-1-1');
});

test('multi-script search finds Devanagari, IAST, Hindi, English, Hinglish, and Urdu matches', () => {
  const devanagariHits = searchVerses('अग्निमीळे');
  assert.ok(devanagariHits.length >= 1);
  assert.equal(devanagariHits[0].verse.citation, 'RV 1.1.1');

  const iastHits = searchVerses('citta-vrtti-nirodhah');
  assert.ok(iastHits.length >= 1);
  assert.equal(iastHits[0].verse.citation, 'YS 1.2');

  const englishHits = searchVerses('Dharma');
  assert.ok(englishHits.length >= 4);

  const hindiHits = searchVerses('कर्म');
  assert.ok(hindiHits.length >= 2);

  const hinglishHits = searchVerses('adhikar sirf');
  assert.ok(hinglishHits.some((h) => h.verse.id === 'bg-2-47'));

  const urduHits = searchVerses('تمہارا اختیار');
  assert.ok(urduHits.some((h) => h.verse.id === 'bg-2-47'));
});

test('Master Index filters across all 6 branches, supports Urdu & Hinglish, and sorts A-Z', () => {
  const shruti = filterMasterIndex({
    category: 'Shruti',
    language: 'All',
    deityQuery: '',
    rishiQuery: '',
    searchQuery: '',
    sortMode: 'canonical',
  });
  assert.ok(shruti.length >= 15);
  assert.ok(shruti.every((item) => item.category === 'Shruti'));

  const urduTexts = filterMasterIndex({
    category: 'All',
    language: 'Urdu',
    deityQuery: '',
    rishiQuery: '',
    searchQuery: '',
    sortMode: 'canonical',
  });
  assert.ok(urduTexts.length >= 10);

  const puranasAz = filterMasterIndex({
    category: 'Purana',
    language: 'All',
    deityQuery: '',
    rishiQuery: '',
    searchQuery: '',
    sortMode: 'az',
  });
  assert.ok(puranasAz.length >= 18);
  assert.ok(puranasAz[0].title.localeCompare(puranasAz[1].title) <= 0);
});

test('canonical structure covers 20k+ Vedic, 24k Ramayana, 100k Mahabharata, and 400k+ Purana indices', () => {
  assert.ok(CANONICAL_GRAND_TOTALS.vedicMantras >= 20000);
  assert.equal(CANONICAL_GRAND_TOTALS.ramayanaShlokas, 24000);
  assert.equal(CANONICAL_GRAND_TOTALS.mahabharataShlokas, 100000);
  assert.ok(CANONICAL_GRAND_TOTALS.puranaShlokas >= 400000);

  const rvToc = getCanonicalStructureForScripture('rigveda');
  assert.ok(rvToc && rvToc.divisions.length === 10);

  const mandukyaChunk = buildChapterChunkPayload('mandukya-upanishad', 'mandukya-1');
  assert.ok(mandukyaChunk && mandukyaChunk.verses.length === 12);

  const ishaChunk = buildChapterChunkPayload('isha-upanishad', 'isha-1');
  assert.ok(ishaChunk && ishaChunk.verses.length === 19);
});

test('Hinglish and Urdu UI language registration and RTL helper work cleanly', () => {
  assert.ok(UI_LANGUAGES.some((l) => l.code === 'hinglish'));
  assert.ok(UI_LANGUAGES.some((l) => l.code === 'ur'));
  assert.equal(getLanguageDir('ur'), 'rtl');
  assert.equal(getLanguageDir('hinglish'), 'ltr');
  assert.equal(getLanguageDir('en'), 'ltr');
});

test('diagnostic report passes corpus, search, storage, and routing checks', () => {
  const report = buildDiagnosticReport({ aiConnected: false, hasDocument: false });
  assert.equal(report.overallStatus, 'Verified');
  assert.equal(report.checks.length, 5);
  assert.equal(report.checks[0].status, 'passed');
  assert.equal(report.checks[1].status, 'passed');
});

test('chapter chunk payload enriches verses with Hinglish, Urdu, context brief, and Swara segments', () => {
  const chunk = buildChapterChunkPayload('rigveda', 'rv-1-1');
  assert.ok(chunk);
  assert.ok(chunk.contextBrief.speaker.includes('Madhucchandā'));
  assert.equal(chunk.verses.length, 9);
  const firstVerse = chunk.verses[0];
  assert.ok(firstVerse.plainEssence && firstVerse.plainEssence.length > 20);
  assert.ok(firstVerse.hinglish && firstVerse.hinglish.length > 10);
  assert.ok(firstVerse.urdu && firstVerse.urdu.length > 10);
  assert.ok(firstVerse.traditionCommentaries && firstVerse.traditionCommentaries.length >= 2);
  assert.ok(firstVerse.characterIds && firstVerse.characterIds.includes('agni'));

  const segments = parseSwaraSegments(firstVerse.sanskritSwara ?? '');
  assert.ok(segments.some((s) => s.tone === 'anudatta'));
  assert.ok(segments.some((s) => s.tone === 'svarita'));
});

test('progressive learning ladder recommends next uncompleted module across 4 stages', () => {
  assert.equal(LEARNING_STAGES.length, 4);
  const initialRec = getRecommendedNextModule(DEFAULT_LEARNING_PROGRESS);
  assert.equal(initialRec.stage.stageNumber, 1);
  assert.equal(initialRec.module.id, 's1-story-links');

  const afterFirst = getRecommendedNextModule({
    ...DEFAULT_LEARNING_PROGRESS,
    completedModuleIds: ['s1-story-links'],
  });
  assert.equal(afterFirst.module.id, 's1-ramayana-dharma');
});

test('all 66 texts have dedicated divisions, matching totals, valid external edition URLs, and resolvable featured citations', () => {
  assert.equal(MASTER_TAXONOMY.length, 66);
  assert.equal(Object.keys(CANONICAL_STRUCTURES).length, 66);
  assert.equal(CANONICAL_GRAND_TOTALS.combinedCanonShlokas, 546587);

  for (const entry of MASTER_TAXONOMY) {
    const canon = getCanonicalStructureForScripture(entry.id);
    assert.ok(canon, `Missing canonical structure for ${entry.id}`);
    assert.ok(canon.divisions.length >= 1, `No divisions for ${entry.id}`);
    assert.ok(
      canon.externalArchiveUrl.startsWith('https://'),
      `Invalid externalArchiveUrl for ${entry.id}`
    );

    const divSum = canon.divisions.reduce((acc, d) => acc + d.estimatedVerses, 0);
    assert.equal(divSum, canon.totalCanonicalVerses, `Division sum mismatch for ${entry.id}`);

    for (const div of canon.divisions) {
      assert.ok(
        div.externalEditionUrl.startsWith('https://'),
        `Invalid externalEditionUrl for ${entry.id}:${div.id}`
      );
      assert.ok(div.externalEditionLabel.trim().length > 2);
      if (div.featuredCitation) {
        assert.ok(
          resolveCitation(div.featuredCitation),
          `Unresolved featuredCitation ${div.featuredCitation} in ${entry.id}:${div.id}`
        );
      }
    }
  }

  assert.equal(getCanonicalStructureForScripture('bhagavad-gita')?.divisions.length, 18);
  assert.equal(getCanonicalStructureForScripture('bhagavad-gita')?.totalCanonicalVerses, 700);
  assert.equal(getCanonicalStructureForScripture('bhagavata-purana')?.divisions.length, 12);
  assert.equal(getCanonicalStructureForScripture('bhagavata-purana')?.totalCanonicalVerses, 18000);
  assert.equal(getCanonicalStructureForScripture('valmiki-ramayana')?.divisions.length, 7);
  assert.equal(getCanonicalStructureForScripture('mahabharata')?.divisions.length, 18);
});

test('expanded authentic Sanskrit passages across Upanishads, Samaveda, Smriti, Darshanas, Gita, Devi Mahatmyam, and Stotras resolve', () => {
  const citations = [
    'SV 1.1',
    'SHB 1.1.1.4',
    'Kena 1.1',
    'CU 6.8.7',
    'AU 3.1.3',
    'SU 3.8',
    'BS 1.1.1',
    'SK 1',
    'NSU 1.1.1',
    'BG 5.18',
    'BG 11.32',
    'DM 1.73',
    'LS 1',
  ];
  for (const c of citations) {
    const resolved = resolveCitation(c);
    assert.ok(resolved, `Failed to resolve expanded citation ${c}`);
    assert.ok(resolved.verse.sanskrit.length > 5);
  }
  assert.ok(SCRIPTURES_VERSES.length >= 120);
});

test('corpus export generates exact canonical coordinates, embeds verbatim Sanskrit, and formats CSV/JSON/Markdown', () => {
  assert.equal(countExpectedCoordinates({ scope: 'canon546k' }), 546587);
  assert.equal(countExpectedCoordinates({ scriptureId: 'bhagavad-gita' }), 700);

  const gitaRows = Array.from(generateCanonicalCoordinateRows({ scriptureId: 'bhagavad-gita' }));
  assert.equal(gitaRows.length, 700);
  const bg247 = gitaRows.find((r) => r.citation === 'BG 2.47');
  assert.ok(bg247);
  assert.equal(bg247.status, 'verbatim_loaded');
  assert.ok(bg247.sanskrit.includes('कर्मण्येवाधिकारस्ते'));
  assert.ok(bg247.externalEditionUrl.startsWith('https://'));

  const indexedRow = gitaRows.find((r) => r.status === 'canonical_coordinate_indexed');
  assert.ok(indexedRow);
  assert.ok(indexedRow.externalEditionUrl.startsWith('https://'));

  const sampleVerses = SCRIPTURES_VERSES.slice(0, 4);
  const csv = buildVersesCsv(sampleVerses);
  assert.ok(csv.includes('BG 2.47') || csv.includes('RV 1.1.1'));
  const md = buildVersesMarkdown(sampleVerses, 'Sample Export');
  assert.ok(md.includes('# Sample Export'));
  const json = JSON.parse(buildVersesJson(sampleVerses));
  assert.equal(json.totalVerses, 4);
});


