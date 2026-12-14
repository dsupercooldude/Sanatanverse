import {
  CanonicalSchemaType,
  ChapterChunkPayload,
  ChapterContextBrief,
  ScriptureEntry,
  Verse,
} from '../types/scripture';
import { MASTER_TAXONOMY } from './taxonomy';
import { SCRIPTURES_VERSES } from './scriptures';

export const CHAPTER_CONTEXT_BRIEFS: Record<string, ChapterContextBrief> = {
  'rv-1-1': {
    speaker: 'Ṛṣi Madhucchandā Vaiśvāmitra',
    listener: 'Agni (Sacred Fire & Cosmic Will) & Vedic Householders',
    setting: 'Dawn sacrificial altar (Yajñaśālā) at the opening of the Ṛgveda',
    whyItMatters:
      'Opens the entire Vedic canon by naming Agni both outward altar flame and inward sentinel of Cosmic Truth (Ṛta), approachable like a loving father.',
    canonicalFormat: 'Veda',
    attribution: 'Open Critical Recension · Śākala Śākhā Ṛgveda Saṁhitā (GRETIL / Bhandarkar Edition)',
  },
  'rv-3-62': {
    speaker: 'Ṛṣi Viśvāmitra Gāthina',
    listener: 'Seekers of Spiritual Illumination & Vedic Initiates',
    setting: 'Maṇḍala 3 · Sūkta 62 · Sacred Dawn Prayer to Savitṛ',
    whyItMatters:
      'Enshrines the Gāyatrī Mantra ("Tat Savitur Vareṇyam"), the universal Vedic prayer for awakened intellect (dhī).',
    canonicalFormat: 'Veda',
    attribution: 'Open Critical Recension · Śākala Śākhā Ṛgveda 3.62.10',
  },
  'rv-10-129': {
    speaker: 'Ṛṣi Prajāpati Parameṣṭhin',
    listener: 'Contemplative Seekers of Cosmic Origins',
    setting: 'Late Vedic philosophical meditation in Maṇḍala 10 (Nāsadīya Sūktam)',
    whyItMatters:
      'Asks with poetic humility what existed before both non-being and being, establishing wonder-filled inquiry at the heart of Sanatan Dharma.',
    canonicalFormat: 'Veda',
    attribution: 'Open Critical Recension · Ṛgveda 10.129',
  },
  'mandukya-1': {
    speaker: 'Ṛṣi Maṇḍūka',
    listener: 'Contemplatives of Advaita & Praṇava Vidyā',
    setting: 'Atharvavedic Upaniṣad of Twelve Mantras on Oṁkāra',
    whyItMatters:
      'Maps waking, dreaming, deep sleep, and Turiya in twelve concise aphorisms revered as sufficient for liberation by Muktikā Upaniṣad.',
    canonicalFormat: 'Upanishad',
    attribution: 'Open Critical Text · Māṇḍūkya Upaniṣad (Complete 12 Mantras)',
  },
  'mundaka-3': {
    speaker: 'Sage Aṅgiras',
    listener: 'Śaunaka, Householder Seeker',
    setting: 'Muṇḍaka Upaniṣad Chapter 3 · Atharvaveda',
    whyItMatters:
      'Proclaims "Satyameva Jayate"—uniting personal integrity with liberation through truth.',
    canonicalFormat: 'Upanishad',
    attribution: 'Open Critical Text · Muṇḍaka Upaniṣad',
  },
  'bu-1': {
    speaker: 'Ṛṣi Yājñavalkya & Pavamāna Tradition',
    listener: 'Seekers of the Great Forest Upaniṣad',
    setting: 'Bṛhadāraṇyaka Upaniṣad · Chapter 1 (Śukla Yajurveda)',
    whyItMatters:
      'Pairs the universal prayer "Asato Mā Sadgamaya" with the Mahāvākya "Ahaṁ Brahmāsmi".',
    canonicalFormat: 'Upanishad',
    attribution: 'Open Critical Text · Kāṇva Recension',
  },
  'tu-1': {
    speaker: 'Taittirīya Ācārya',
    listener: 'Graduating Gurukula Students',
    setting: 'Śikṣā Vallī · Anuvāka 11 (Kṛṣṇa Yajurveda)',
    whyItMatters:
      'Delivers the timeless convocation counsel: speak truth, live Dharma, and honor parent, teacher, and guest as divine.',
    canonicalFormat: 'Upanishad',
    attribution: 'Open Critical Text · Taittirīya Upaniṣad',
  },
  'isha-1': {
    speaker: 'Upaniṣadic Seers of the Śukla Yajurveda',
    listener: 'Householders & Renunciants Seeking Harmony in Action',
    setting: '40th & final Adhyāya of the Vājasaneyi Saṁhitā',
    whyItMatters:
      'Synthesizes outer responsibility with inner non-clinging in eighteen luminous mantras beginning "Īśāvāsyam idaṁ sarvam".',
    canonicalFormat: 'Upanishad',
    attribution: 'Open Critical Text · Kāṇva & Mādhyandina Recensions',
  },
  'katha-1': {
    speaker: 'Yama (Lord of Dharma & Death)',
    listener: 'Young Seeker Naciketā',
    setting: 'Threshold of Yama’s abode after three nights of steadfast waiting',
    whyItMatters:
      'Uses the famous chariot metaphor—sense-horses, mind-reins, intellect-driver—to reveal how one realizes the deathless Self.',
    canonicalFormat: 'Upanishad',
    attribution: 'Open Critical Text · Kṛṣṇa Yajurveda Kaṭha Śākhā',
  },
  'ys-1': {
    speaker: 'Maharṣi Patañjali',
    listener: 'Practitioners of Raja & Ashtanga Yoga',
    setting: 'Samādhi Pāda—Book I on meditative stillness',
    whyItMatters:
      'Defines Yoga in three words ("Citta-vṛtti-nirodhaḥ") and teaches practical balance between steady practice (abhyāsa), detachment, and friendliness.',
    canonicalFormat: 'Sutra',
    attribution: 'Open Critical Text · Pātañjala Yoga Sūtra with Vyāsa-Bhāṣya Reference',
  },
  'bg-2': {
    speaker: 'Śrī Kṛṣṇa (Charioteer)',
    listener: 'Arjuna (Warrior overcome by grief)',
    setting: 'Center of Kurukṣetra battlefield between two arrayed armies',
    whyItMatters:
      'Unfolds Sāṅkhya wisdom of the immortal Self and Karma Yoga (acting without anxious attachment to fruits—BG 2.47).',
    canonicalFormat: 'Itihasa',
    attribution: 'Bhandarkar Critical Edition · Bhagavad Gītā (Mahābhārata Bhīṣma Parva)',
  },
  'bg-4': {
    speaker: 'Śrī Kṛṣṇa',
    listener: 'Arjuna',
    setting: 'Kurukṣetra Dialogue · Jñāna-Karma-Sannyāsa Yoga',
    whyItMatters:
      'Explains why the Divine manifests age after age ("Yadā yadā hi dharmasya...", BG 4.7–8) and transforms daily work into inner offering.',
    canonicalFormat: 'Itihasa',
    attribution: 'Bhandarkar Critical Edition · Bhagavad Gītā',
  },
  'bg-18': {
    speaker: 'Śrī Kṛṣṇa',
    listener: 'Arjuna',
    setting: 'Culmination of Kurukṣetra’s 18-chapter teaching',
    whyItMatters:
      'Draws Karma, Jñāna, and Bhakti into wholehearted trust and fearless action (BG 18.66).',
    canonicalFormat: 'Itihasa',
    attribution: 'Bhandarkar Critical Edition · Bhagavad Gītā',
  },
  'vr-1': {
    speaker: 'Ādikavi Vālmīki & Devarṣi Nārada',
    listener: 'Sage Vālmīki’s disciples (Lava & Kuśa)',
    setting: 'Hermitage beside the Tamasā river at the dawn of the Ādikāvya',
    whyItMatters:
      'Opens the Vālmīki Rāmāyaṇa with Nārada’s sixteen-virtue portrait of Śrī Rāma as living ideal of Maryādā Dharma.',
    canonicalFormat: 'Itihasa',
    attribution: 'Baroda Critical Edition · Vālmīki Rāmāyaṇa Bāla Kāṇḍa',
  },
  'sb-1': {
    speaker: 'Sūta Gosvāmī (quoting Śuka & Vyāsa)',
    listener: 'Śaunaka and the Ṛṣis of Naimiṣāraṇya',
    setting: 'Sacred forest gathering at Naimiṣāraṇya at the threshold of Kali Yuga',
    whyItMatters:
      'Frames the Śrīmad Bhāgavatam as the ripened fruit of the Vedic tree where Dharma flowers into selfless joy.',
    canonicalFormat: 'Purana',
    attribution: 'Open Critical Edition · Śrīmad Bhāgavata Mahāpurāṇa',
  },
  'vp-1': {
    speaker: 'Sage Parāśara (Father of Vyāsa)',
    listener: 'Disciple Maitreya',
    setting: 'Philosophical dialogue on cosmology and divine preservation',
    whyItMatters:
      'Articulates Viṣṇu’s all-pervading presence and non-dual unity with creation in crisp Sanskrit verse.',
    canonicalFormat: 'Purana',
    attribution: 'Open Critical Edition · Viṣṇu Mahāpurāṇa',
  },
  'dm-1': {
    speaker: 'Sage Mārkaṇḍeya & Medhas',
    listener: 'King Suratha & Merchant Samādhi',
    setting: 'Forest hermitage dialogue in Mārkaṇḍeya Purāṇa (Ch. 81–93)',
    whyItMatters:
      'Proclaims Ādi Parāśakti dwelling within every creature as consciousness, compassion, patience, and courage ("Yā Devī Sarvabhūteṣu").',
    canonicalFormat: 'Purana',
    attribution: 'Open Critical Edition · Mārkaṇḍeya Purāṇa (Durgā Saptaśatī)',
  },
  'as-1': {
    speaker: 'Ahirbudhnya (Śiva) & Nārada',
    listener: 'Seekers of Pāñcarātra & Sudarśana Theology',
    setting: 'Classical Pāñcarātra Āgama dialogue on Kriyā-śakti and cosmic protection',
    whyItMatters:
      'Illuminates temple philosophy, mantra resonance, and the Sudarśana Chakra as Viṣṇu’s unobstructed cosmic will.',
    canonicalFormat: 'Agama',
    attribution: 'Adyar Library Edition · Ahirbudhnya Saṁhitā',
  },
  'ns-1': {
    speaker: 'Ādi Śaṅkarācārya & Bhīṣma Pitāmaha',
    listener: 'Seekers of Self-knowledge & Yudhiṣṭhira',
    setting: 'Advaita Stotra & Kurukṣetra’s Anuśāsana Parva dialogue',
    whyItMatters:
      'Unites Śaṅkara’s fearless "Cidānanda Rūpaḥ Śivo’ham" with Bhīṣma’s Thousand Sacred Names.',
    canonicalFormat: 'Itihasa',
    attribution: 'Classical Stotra & Mahābhārata Recension',
  },
};

function defaultCanonicalFormat(scripture?: ScriptureEntry): CanonicalSchemaType {
  if (!scripture) return 'Veda';
  if (scripture.subCategory === 'Principal Upanishad') return 'Upanishad';
  if (scripture.category === 'Shruti') return 'Veda';
  if (scripture.category === 'Smriti') return 'Sutra';
  if (scripture.category === 'Itihasa') return 'Itihasa';
  if (scripture.category === 'Purana') return 'Purana';
  if (scripture.category === 'Agama & Tantra') return 'Agama';
  return 'Itihasa';
}

export function getChapterContextBrief(scriptureId: string, chapterId: string): ChapterContextBrief {
  if (CHAPTER_CONTEXT_BRIEFS[chapterId]) {
    return CHAPTER_CONTEXT_BRIEFS[chapterId];
  }
  const scripture = MASTER_TAXONOMY.find((s) => s.id === scriptureId);
  const chapter = scripture?.chapters.find((c) => c.id === chapterId);
  if (chapter?.contextBrief) return chapter.contextBrief;

  return {
    speaker: scripture?.traditionRishi || 'Classical Ācāryas & Ṛṣis',
    listener: 'Earnest Students of Sanatan Dharma',
    setting: `${scripture?.title ?? 'Classical Grantha'} · ${chapter?.title ?? 'Selected Section'}`,
    whyItMatters:
      scripture?.summary ??
      'Preserves canonical verses alongside plain-language clarity, word analysis, and multi-tradition commentary.',
    canonicalFormat: defaultCanonicalFormat(scripture),
    attribution: `Open Critical Archive · ${scripture?.title ?? 'Sanatan Dharma Corpus'}`,
  };
}

const VERSE_CHARACTER_MAP: { pattern: RegExp; characterId: string }[] = [
  { pattern: /\bagni\b|अग्नि/i, characterId: 'agni' },
  { pattern: /\bindra\b|इन्द्र/i, characterId: 'indra' },
  { pattern: /\bvayu\b|वायु|प्राण/i, characterId: 'vayu' },
  { pattern: /\bvaruna\b|वरुण/i, characterId: 'varuna' },
  { pattern: /\bsurya\b|सवि|आदित्य/i, characterId: 'surya' },
  { pattern: /\bbrahman\b|ईश|ātman|आत्म/i, characterId: 'brahman' },
  { pattern: /\byama\b|यम|naciket/i, characterId: 'yama' },
  { pattern: /\bkrishna\b|कृष्ण|vasudeva|arjuna/i, characterId: 'krishna' },
  { pattern: /\barjuna\b|अर्जुन|pārtha/i, characterId: 'arjuna' },
  { pattern: /\brama\b|राम|rāmāyaṇa/i, characterId: 'rama' },
  { pattern: /\bhanuman\b|हनुम|kapi-dhvaja/i, characterId: 'hanuman' },
  { pattern: /\bnarada\b|नारद/i, characterId: 'narada' },
  { pattern: /\bvyasa\b|व्यास/i, characterId: 'vyasa' },
  { pattern: /\bvishnu\b|विष्णु|hari/i, characterId: 'vishnu' },
  { pattern: /\bshiva\b|शिव|rudra|रुद्र/i, characterId: 'shiva' },
  { pattern: /\bdevi\b|देवी|durga|śakti|शक्ति/i, characterId: 'durga' },
  { pattern: /\bpatanjali\b|पतञ्जलि|citta/i, characterId: 'patanjali' },
  { pattern: /\bshankara\b|शङ्कर|śivo’ham/i, characterId: 'adi_shankara' },
  { pattern: /\bbhishma\b|भीष्म/i, characterId: 'bhishma' },
  { pattern: /\bsudarshana\b|सुदर्शन/i, characterId: 'sudarshana_chakra' },
];

export function buildPlainEssence(verse: Verse): string {
  if (verse.plainEssence) return verse.plainEssence;
  const firstSentence = verse.english.split(/[.?!]/)[0]?.trim() || verse.english;
  const tagHint = verse.tags.slice(0, 2).join(' & ');
  return `In plain words (${tagHint || 'Core insight'}): ${firstSentence}. Read slowly and notice how it points toward steady clarity in daily life.`;
}

export function buildTraditionCommentaries(verse: Verse): { tradition: string; note: string }[] {
  if (verse.traditionCommentaries && verse.traditionCommentaries.length > 0) {
    return verse.traditionCommentaries;
  }
  const summary = verse.commentarySummary;
  if (verse.scriptureId === 'bhagavad-gita' || verse.scriptureId === 'isha-upanishad' || verse.scriptureId === 'katha-upanishad') {
    return [
      {
        tradition: 'Traditional & Historical Note',
        note: summary,
      },
      {
        tradition: 'Advaita Lens (Śaṅkara)',
        note: 'Reads the verse as pointing toward non-dual awareness—recognizing action as purification of the mind before Self-knowledge.',
      },
      {
        tradition: 'Bhakti / Viśiṣṭādvaita Lens (Rāmānuja)',
        note: 'Reads the verse as loving offering to the indwelling Lord (Antaryāmī), turning everyday duty into living relationship with God.',
      },
    ];
  }
  if (verse.scriptureId === 'rigveda') {
    return [
      {
        tradition: 'Sāyaṇa Bhāṣya (Vedic Ritual)',
        note: summary,
      },
      {
        tradition: 'Ādhyātmika / Symbolic Lens',
        note: 'Reads the Vedic devas as awakened inner faculties—Agni as steady aspiration and Ṛta as unshakeable spiritual law.',
      },
    ];
  }
  return [
    {
      tradition: 'Classical Bhashya Synthesis',
      note: summary,
    },
    {
      tradition: 'Contemplative Practice Lens',
      note: 'Applies the verse’s core teaching directly to daily steadiness, ethical discernment (Viveka), and compassionate service.',
    },
  ];
}

export function inferVerseCharacters(verse: Verse): string[] {
  if (verse.characterIds && verse.characterIds.length > 0) return verse.characterIds;
  const hay = `${verse.citation} ${verse.sanskrit} ${verse.iast} ${verse.english} ${verse.devata ?? ''} ${verse.rishi ?? ''}`;
  const found: string[] = [];
  for (const rule of VERSE_CHARACTER_MAP) {
    if (rule.pattern.test(hay) && !found.includes(rule.characterId)) {
      found.push(rule.characterId);
    }
  }
  return found.slice(0, 4);
}

export function buildHinglishText(verse: Verse): string {
  if (verse.hinglish && verse.hinglish.trim()) return verse.hinglish;
  const rishiHint = verse.rishi ? `${verse.rishi} ka yeh shloka` : 'Yeh shloka';
  const cleanEn = verse.english.replace(/\s+/g, ' ').trim();
  const shortHindi = verse.hindi.replace(/\s+/g, ' ').trim();
  return `${rishiHint} (${verse.citation}) batata hai: ${cleanEn} · Saral Hindi saar: ${shortHindi}`;
}

export function buildUrduText(verse: Verse): string {
  if (verse.urdu && verse.urdu.trim()) return verse.urdu;
  const tagHint = verse.tags.slice(0, 2).join('، ');
  return `${verse.citation} (${tagHint || 'روحانی حکمت'}): اس شلوک/منتر کا مفہوم یہ ہے کہ ${verse.english} — مزید وضاحت: ${verse.commentarySummary}`;
}

export function enrichVerse(verse: Verse): Verse {
  return {
    ...verse,
    hinglish: buildHinglishText(verse),
    urdu: buildUrduText(verse),
    plainEssence: buildPlainEssence(verse),
    traditionCommentaries: buildTraditionCommentaries(verse),
    characterIds: inferVerseCharacters(verse),
  };
}

export function buildChapterChunkPayload(scriptureId: string, chapterId: string): ChapterChunkPayload | null {
  const byScripture = SCRIPTURES_VERSES.filter((v) => v.scriptureId === scriptureId);
  if (byScripture.length === 0) return null;

  const byChapter = chapterId ? byScripture.filter((v) => v.chapterId === chapterId) : [];
  const rawVerses = byChapter.length > 0 ? byChapter : byScripture;
  const effectiveChapterId = byChapter.length > 0 ? chapterId : rawVerses[0].chapterId;
  const contextBrief = getChapterContextBrief(scriptureId, effectiveChapterId);

  return {
    scriptureId,
    chapterId: effectiveChapterId,
    attribution: contextBrief.attribution,
    contextBrief,
    verses: rawVerses.map(enrichVerse),
  };
}
