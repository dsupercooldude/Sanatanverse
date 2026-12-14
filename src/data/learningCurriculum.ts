import { LearningProgressState, LearningStage } from '../types/scripture';

export const LEARNING_STAGES: LearningStage[] = [
  {
    stageNumber: 1,
    levelLabel: 'Stage 1 · Beginner Friendly',
    title: 'Foundations & Living Stories',
    sanskritTitle: 'प्रवेशिका · कथा-बोधः',
    goal: 'Build an intuitive map of deities, cosmic ideals, and how Dharma works in everyday choices before tackling dense philosophy.',
    howToStudy:
      'Start by reading one story thread (like Hanumān → Gaṇeśa), walk a short Journey, and read one gentle hymn with Plain Essence enabled.',
    modules: [
      {
        id: 's1-story-links',
        title: 'How the Cosmos Connects: Hanumān to Gaṇeśa',
        subtitle: 'Experience Sanatan Dharma as an interconnected web of stories rather than isolated facts.',
        characterId: 'hanuman',
        estimatedMinutes: 6,
        keyTakeaway:
          'Purāṇic figures bridge generations—like Hanumān freeing Śani in Laṅkā connecting two millennia of stories to Gaṇeśa’s elephant head.',
        reflectionQuestion: 'Which quality of Hanumān (courage, humility, devotion, or learning) resonates most in your daily life?',
      },
      {
        id: 's1-ramayana-dharma',
        title: 'Ideal of Character: Vālmīki Rāmāyaṇa Opening',
        subtitle: 'Explore the sixteen noble qualities Nārada describes when Vālmīki asks for a human exemplar.',
        scriptureId: 'valmiki-ramayana',
        chapterId: 'vr-1',
        citationQuery: 'VR 1.1.1',
        characterId: 'rama',
        estimatedMinutes: 8,
        keyTakeaway:
          'Dharma begins as human integrity—truthfulness, self-restraint, compassion, and keeping one’s word under pressure.',
        reflectionQuestion: 'Notice the difference between anger and steady clarity in Vālmīki’s description of Rāma.',
      },
      {
        id: 's1-agni-dawn',
        title: 'First Light: Ṛgveda 1.1 (Agni Sūktam)',
        subtitle: 'Read the very first hymn of the Vedic tradition with simple word-by-word meanings.',
        scriptureId: 'rigveda',
        chapterId: 'rv-1-1',
        citationQuery: 'RV 1.1.1',
        characterId: 'agni',
        estimatedMinutes: 8,
        keyTakeaway:
          'Agni represents both outer altar flame and inner aspiration—the guardian of Cosmic Order (Ṛta) who is approachable like a loving parent.',
        reflectionQuestion: 'Where do you notice a "first spark" of sincerity in your own routine?',
      },
    ],
  },
  {
    stageNumber: 2,
    levelLabel: 'Stage 2 · Core Synthesis',
    title: 'Heart of Philosophy: Gītā & Upaniṣads',
    sanskritTitle: 'तत्त्व-प्रवेशः · गीता-उपनिषदः',
    goal: 'Learn how Karma, Bhakti, Meditation, and Non-Duality work together as practical psychology and direct inner freedom.',
    howToStudy:
      'Read each verse slowly with "Plain Essence" on first, click any unfamiliar Sanskrit word in Padachheda, then compare Advaita and Bhakti commentaries.',
    modules: [
      {
        id: 's2-gita-action',
        title: 'Acting Without Anxiety: Bhagavad Gītā Chapter 2',
        subtitle: 'Meet Kṛṣṇa and Arjuna between two armies as Kṛṣṇa introduces Sāṅkhya and Karma Yoga.',
        scriptureId: 'bhagavad-gita',
        chapterId: 'bg-2',
        citationQuery: 'BG 2.47',
        characterId: 'krishna',
        estimatedMinutes: 12,
        keyTakeaway:
          'Yoga is equanimity (samatva)—giving 100% effort to present action while releasing frantic attachment to outcomes.',
        reflectionQuestion: 'What task in your week would feel lighter if done in the spirit of BG 2.47?',
      },
      {
        id: 's2-isha-vision',
        title: 'Seeing Unity in Work: Īśāvāsya Upaniṣad',
        subtitle: 'Study the eighteen mantras harmonizing active worldly life with contemplation of the One.',
        scriptureId: 'isha-upanishad',
        chapterId: 'isha-1',
        citationQuery: 'Isha 1',
        characterId: 'brahman',
        estimatedMinutes: 12,
        keyTakeaway:
          'Renunciation in the Upaniṣads means enjoying life gently with gratitude rather than grasping out of fear.',
        reflectionQuestion: 'How does seeing every creature "in the Self and the Self in every creature" (Īśa 6) shift how we treat strangers?',
      },
      {
        id: 's2-katha-chariot',
        title: 'Mind & Chariot Dialogue: Kaṭha Upaniṣad',
        subtitle: 'Join young Naciketā questioning Yama on what endures beyond mortality.',
        scriptureId: 'katha-upanishad',
        chapterId: 'katha-1',
        citationQuery: 'Katha 1.3.3',
        characterId: 'yama',
        estimatedMinutes: 10,
        keyTakeaway:
          'Sense organs are horses, mind is the reins, discriminating intellect (buddhi) is the charioteer, and the Self is the passenger.',
        reflectionQuestion: 'Are your "reins" (manas) currently following calm buddhi or chasing every sensory distraction?',
      },
    ],
  },
  {
    stageNumber: 3,
    levelLabel: 'Stage 3 · Rich Context',
    title: 'Epics, Purāṇas & Devotional Traditions',
    sanskritTitle: 'इतिहास · पुराण · भक्तिः',
    goal: 'Understand how Purāṇas translate subtle Vedānta into cosmic geography, Śakti theology, and regional Bhakti movements.',
    howToStudy:
      'Switch Sampradaya Lenses in the 3D Universe (`Vaiṣṇava`, `Śaiva`, `Śākta`) to see how different traditions re-center the cosmos, then read their source verses.',
    modules: [
      {
        id: 's3-devi-shakti',
        title: 'Divine Feminine Strength: Devī Māhātmyam',
        subtitle: 'Explore Śākta philosophy recognizing Consciousness, Mercy, and Peace inside every living being.',
        scriptureId: 'devi-mahatmyam',
        chapterId: 'dm-1',
        citationQuery: 'DM 5.14',
        characterId: 'durga',
        estimatedMinutes: 10,
        keyTakeaway:
          'Every resilient quality—wisdom, patience, courage, forgiveness—is saluted as a living manifestation of Devī.',
        reflectionQuestion: 'Which form of Śakti in "Yā Devī Sarvabhūteṣu" do you most need to cultivate right now?',
      },
      {
        id: 's3-bhagavata-bhakti',
        title: 'Bhāgavata Purāṇa: Ripened Fruit of the Vedas',
        subtitle: 'Read Naimiṣāraṇya’s opening inquiry on the highest good of humanity.',
        scriptureId: 'bhagavata-purana',
        chapterId: 'sb-1',
        citationQuery: 'SB 1.1.1',
        characterId: 'narada',
        estimatedMinutes: 10,
        keyTakeaway:
          'When Vyāsa felt restless after compiling every Vedic branch, Nārada showed him that joy awakens when wisdom meets selfless love (Parā Bhakti).',
        reflectionQuestion: 'Why did Vyāsa feel incomplete until he composed the Bhāgavata Purāṇa?',
      },
    ],
  },
  {
    stageNumber: 4,
    levelLabel: 'Stage 4 · Deep Contemplation',
    title: 'Vedic Swaras, Yoga Sūtras & Āgamas',
    sanskritTitle: 'वेदस्वर · योगसूत्र · आगमः',
    goal: 'Engage directly with primary Sanskrit tools—Vedic pitch-accented chanting (Udātta/Anudātta/Svarita), Pātañjala Sūtras, and Vedānta schools.',
    howToStudy:
      'Turn on "Vedic Swaras" and the chanting audio tone guide in the Reader, practice Padachheda word breakdown, and follow Advaita/Viśiṣṭādvaita/Dvaita nuances.',
    modules: [
      {
        id: 's4-yoga-sutras',
        title: 'Stilling the Mind: Patañjali’s Yoga Sūtras',
        subtitle: 'Examine Samādhi Pāda aphorisms on citta-vṛtti-nirodha, practice, and friendliness (maitrī).',
        scriptureId: 'yoga-sutras',
        chapterId: 'ys-1',
        citationQuery: 'YS 1.2',
        characterId: 'patanjali',
        estimatedMinutes: 12,
        keyTakeaway:
          'Yoga Sūtra 1.33 prescribes four social attitudes—friendliness to the joyful, compassion to the suffering, gladness at virtue, equanimity toward faults—to keep the mind clear.',
        reflectionQuestion: 'Which of the four attitudes in YS 1.33 transforms your toughest relationships?',
      },
      {
        id: 's4-nasadiya-vedic',
        title: 'Vedic Inquiry & Swara Chanting: Nāsadīya Sūktam',
        subtitle: 'Contemplate Ṛgveda 10.129 alongside live Swara pitch visualization and Āgamic Sudarśana synthesis.',
        scriptureId: 'rigveda',
        chapterId: 'rv-10-129',
        citationQuery: 'RV 10.129.1',
        characterId: 'prajapati',
        estimatedMinutes: 12,
        keyTakeaway:
          'Vedic Swara accents safeguard exact oral vibration over millennia while Nāsadīya Sūktam holds open the deepest cosmological mystery.',
        reflectionQuestion: 'Notice how listening to Swara pitch transitions changes the pace of reading a mantra.',
      },
      {
        id: 's4-advaita-stotra',
        title: 'Prasthānatrayī & Nirvāṇa Ṣaṭkam',
        subtitle: 'Compare Ādi Śaṅkara’s non-dual inquiry with Sahasranāma and Pāñcarātra Āgama syntheses.',
        scriptureId: 'nirvana-shatakam',
        chapterId: 'ns-1',
        citationQuery: 'NS 1',
        characterId: 'adi_shankara',
        estimatedMinutes: 10,
        keyTakeaway:
          'Neti-neti ("not merely mind, intellect, or ego") clears misidentification so compassionate action flows naturally.',
        reflectionQuestion: 'How do Advaita, Viśiṣṭādvaita, and Dvaita each illuminate a complementary facet of truth?',
      },
    ],
  },
];

export const LEARNING_STORAGE_KEY = 'arsa_granthagara_learning_v1';

export const DEFAULT_LEARNING_PROGRESS: LearningProgressState = {
  completedModuleIds: [],
  completedQuizScores: {},
  reflections: {},
};

export function loadLearningProgress(): LearningProgressState {
  try {
    const raw = localStorage.getItem(LEARNING_STORAGE_KEY);
    if (!raw) return DEFAULT_LEARNING_PROGRESS;
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    return {
      completedModuleIds: Array.isArray(parsed.completedModuleIds) ? parsed.completedModuleIds : [],
      completedQuizScores: parsed.completedQuizScores ?? {},
      reflections: parsed.reflections ?? {},
    };
  } catch {
    return DEFAULT_LEARNING_PROGRESS;
  }
}

export function saveLearningProgress(state: LearningProgressState): void {
  try {
    localStorage.setItem(LEARNING_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage limits
  }
}

export function getRecommendedNextModule(progress: LearningProgressState) {
  for (const stage of LEARNING_STAGES) {
    for (const mod of stage.modules) {
      if (!progress.completedModuleIds.includes(mod.id)) {
        return { stage, module: mod };
      }
    }
  }
  const lastStage = LEARNING_STAGES[LEARNING_STAGES.length - 1];
  return { stage: lastStage, module: lastStage.modules[lastStage.modules.length - 1] };
}
