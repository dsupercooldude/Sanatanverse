export type { CanonicalDivisionNode, CanonicalCollectionCatalog } from './canonical/types';
import { CanonicalCollectionCatalog } from './canonical/types';
import { SHRUTI_CATALOG } from './canonical/shrutiCatalog';
import { SMRITI_ITIHASA_CATALOG } from './canonical/smritiItihasaCatalog';
import { PURANA_AGAMA_CATALOG } from './canonical/puranaAgamaCatalog';

export const CANONICAL_STRUCTURES: Record<string, CanonicalCollectionCatalog> = {
  ...SHRUTI_CATALOG,
  ...SMRITI_ITIHASA_CATALOG,
  ...PURANA_AGAMA_CATALOG,
};

export function getCanonicalStructureForScripture(
  scriptureId: string
): CanonicalCollectionCatalog | null {
  return CANONICAL_STRUCTURES[scriptureId] ?? null;
}

export function getAllCanonicalCollections(): CanonicalCollectionCatalog[] {
  return Object.values(CANONICAL_STRUCTURES);
}

const ALL_VEDIC_IDS = [
  'rigveda',
  'shukla-yajurveda',
  'krishna-yajurveda',
  'samaveda',
  'atharvaveda',
];

const EIGHTEEN_MAHAPURANA_IDS = [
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
];

function sumCollectionTotals(ids: string[]): number {
  return ids.reduce((acc, id) => acc + (CANONICAL_STRUCTURES[id]?.totalCanonicalVerses ?? 0), 0);
}

export const CANONICAL_GRAND_TOTALS = {
  vedicMantras: sumCollectionTotals(ALL_VEDIC_IDS), // 22,587
  ramayanaShlokas: CANONICAL_STRUCTURES['valmiki-ramayana'].totalCanonicalVerses, // 24,000
  mahabharataShlokas: CANONICAL_STRUCTURES['mahabharata'].totalCanonicalVerses, // 100,000
  puranaShlokas: sumCollectionTotals(EIGHTEEN_MAHAPURANA_IDS), // 400,000
  combinedCanonShlokas:
    sumCollectionTotals(ALL_VEDIC_IDS) +
    CANONICAL_STRUCTURES['valmiki-ramayana'].totalCanonicalVerses +
    CANONICAL_STRUCTURES['mahabharata'].totalCanonicalVerses +
    sumCollectionTotals(EIGHTEEN_MAHAPURANA_IDS), // 546,587
  all66GranthasTotalShlokas: Object.values(CANONICAL_STRUCTURES).reduce(
    (sum, c) => sum + c.divisions.reduce((dSum, d) => dSum + d.estimatedVerses, 0),
    0
  ),
};
