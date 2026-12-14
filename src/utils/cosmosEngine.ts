import {
  COSMOS_CHARACTERS,
  COSMOS_EDGES,
  DECK_DEFINITIONS,
  JOURNEY_TRAILS,
} from '../data/cosmos';
import { MASTER_TAXONOMY } from '../data/taxonomy';
import {
  CosmosCharacter,
  CosmosEdge,
  DeckDefinition,
  DeckId,
  RelationGroupLabel,
  SampradayaLens,
  ScriptureEntry,
} from '../types/scripture';
import { normalizeDiacritics, SearchResultItem, searchVerses } from './scriptureEngine';

const CHARACTER_MAP = new Map<string, CosmosCharacter>(
  COSMOS_CHARACTERS.map((c) => [c.id, c])
);

const DECK_MAP = new Map<DeckId, DeckDefinition>(
  DECK_DEFINITIONS.map((d) => [d.id, d])
);

const EDGE_BY_CHAR = new Map<string, CosmosEdge[]>();
for (const edge of COSMOS_EDGES) {
  const fromList = EDGE_BY_CHAR.get(edge.from);
  if (fromList) fromList.push(edge);
  else EDGE_BY_CHAR.set(edge.from, [edge]);

  if (edge.to !== edge.from) {
    const toList = EDGE_BY_CHAR.get(edge.to);
    if (toList) toList.push(edge);
    else EDGE_BY_CHAR.set(edge.to, [edge]);
  }
}

export const LENS_ANCHOR_CHARACTER: Record<SampradayaLens, string | null> = {
  All: null,
  Vaiṣṇava: 'vishnu',
  Śaiva: 'shiva',
  Śākta: 'adi_shakti',
  Smārta: 'adi_shankara',
  'Yoga & Darśana': 'patanjali',
  'Vedic & Ṛṣi': 'agni',
  Gāṇapatya: 'ganesha',
};

export function getCharacterById(id: string): CosmosCharacter | undefined {
  return CHARACTER_MAP.get(id);
}

export function getDeckById(deckId: DeckId): DeckDefinition {
  return DECK_MAP.get(deckId) ?? DECK_DEFINITIONS[0];
}

export function getEdgesForCharacter(characterId: string): CosmosEdge[] {
  return EDGE_BY_CHAR.get(characterId) ?? [];
}

export function getCharacterLinkCount(characterId: string): number {
  return getEdgesForCharacter(characterId).length;
}

export interface GroupedConnectionItem {
  edge: CosmosEdge;
  partner: CosmosCharacter;
  relationLabel: string;
}

export interface GroupedConnectionsSection {
  groupLabel: RelationGroupLabel;
  items: GroupedConnectionItem[];
}

export function getGroupedConnections(characterId: string): GroupedConnectionsSection[] {
  const order: RelationGroupLabel[] = [
    'Linked Story',
    'Family & Lineage',
    'Devotion & Ally',
    'Teacher–Disciple',
    'Avatāra & Form',
    'Author & Text',
    'Sacred Place & Object',
    'Adversary',
  ];
  const buckets = new Map<RelationGroupLabel, GroupedConnectionItem[]>();
  for (const label of order) {
    buckets.set(label, []);
  }

  for (const edge of getEdgesForCharacter(characterId)) {
    const isOutgoing = edge.from === characterId;
    const partnerId = isOutgoing ? edge.to : edge.from;
    const partner = getCharacterById(partnerId);
    if (!partner) continue;
    const relationLabel = isOutgoing ? edge.relationFromTo : edge.relationToFrom;
    const list = buckets.get(edge.groupLabel) ?? [];
    list.push({ edge, partner, relationLabel });
    buckets.set(edge.groupLabel, list);
  }

  return order
    .map((groupLabel) => ({
      groupLabel,
      items: buckets.get(groupLabel) ?? [],
    }))
    .filter((section) => section.items.length > 0);
}

export interface StoryPathStep {
  fromChar: CosmosCharacter;
  toChar: CosmosCharacter;
  edge: CosmosEdge;
  relationSummary: string;
}

export interface StoryPathResult {
  from: CosmosCharacter;
  to: CosmosCharacter;
  steps: StoryPathStep[];
  stepCount: number;
  mutualNeighbors: CosmosCharacter[];
  alternateSteps: StoryPathStep[] | null;
}

function runBfs(
  startId: string,
  targetId: string,
  excludedEdgeId?: string
): CosmosEdge[] | null {
  if (startId === targetId) return [];

  const visited = new Set<string>([startId]);
  const queue: { nodeId: string; path: CosmosEdge[] }[] = [{ nodeId: startId, path: [] }];

  while (queue.length > 0) {
    const current = queue.shift()!;
    const incident = getEdgesForCharacter(current.nodeId);

    for (const edge of incident) {
      if (excludedEdgeId && edge.id === excludedEdgeId) continue;
      const nextId = edge.from === current.nodeId ? edge.to : edge.from;
      if (visited.has(nextId)) continue;

      const nextPath = [...current.path, edge];
      if (nextId === targetId) {
        return nextPath;
      }

      visited.add(nextId);
      queue.push({ nodeId: nextId, path: nextPath });
    }
  }

  return null;
}

function computeHopDistances(anchorId: string): Map<string, number> {
  const distances = new Map<string, number>();
  distances.set(anchorId, 0);
  const queue: string[] = [anchorId];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const dist = distances.get(cur) ?? 0;
    for (const edge of getEdgesForCharacter(cur)) {
      const nextId = edge.from === cur ? edge.to : edge.from;
      if (!distances.has(nextId)) {
        distances.set(nextId, dist + 1);
        queue.push(nextId);
      }
    }
  }
  return distances;
}

function hydrateEdgeSteps(startId: string, edges: CosmosEdge[]): StoryPathStep[] {
  const steps: StoryPathStep[] = [];
  let cursor = startId;

  for (const edge of edges) {
    const isForward = edge.from === cursor;
    const nextId = isForward ? edge.to : edge.from;
    const fromChar = getCharacterById(cursor);
    const toChar = getCharacterById(nextId);
    if (fromChar && toChar) {
      steps.push({
        fromChar,
        toChar,
        edge,
        relationSummary: isForward ? edge.relationFromTo : edge.relationToFrom,
      });
    }
    cursor = nextId;
  }

  return steps;
}

export function findShortestStoryPath(fromId: string, toId: string): StoryPathResult | null {
  const from = getCharacterById(fromId);
  const to = getCharacterById(toId);
  if (!from || !to) return null;

  if (fromId === toId) {
    return {
      from,
      to,
      steps: [],
      stepCount: 0,
      mutualNeighbors: [],
      alternateSteps: null,
    };
  }

  const primaryEdges = runBfs(fromId, toId);
  if (!primaryEdges) return null;

  const steps = hydrateEdgeSteps(fromId, primaryEdges);

  const fromNeighbors = new Set(
    getEdgesForCharacter(fromId).map((e) => (e.from === fromId ? e.to : e.from))
  );
  const mutualNeighbors = getEdgesForCharacter(toId)
    .map((e) => (e.from === toId ? e.to : e.from))
    .filter((id) => fromNeighbors.has(id))
    .map((id) => getCharacterById(id))
    .filter((c): c is CosmosCharacter => Boolean(c));

  let alternateSteps: StoryPathStep[] | null = null;
  if (primaryEdges.length > 0) {
    const altEdges = runBfs(fromId, toId, primaryEdges[0].id);
    if (altEdges && altEdges.length <= primaryEdges.length + 2) {
      alternateSteps = hydrateEdgeSteps(fromId, altEdges);
    }
  }

  return {
    from,
    to,
    steps,
    stepCount: steps.length,
    mutualNeighbors,
    alternateSteps,
  };
}

export function filterDeckCharacters(options: {
  query: string;
  deckId: DeckId | 'All';
  lens: SampradayaLens;
}): CosmosCharacter[] {
  const q = normalizeDiacritics(options.query);
  const raw = options.query.trim();

  const matches = COSMOS_CHARACTERS.filter((char) => {
    if (options.deckId !== 'All' && char.deckId !== options.deckId) return false;
    if (options.lens !== 'All' && !char.lenses.includes(options.lens)) return false;

    if (q) {
      const hay = normalizeDiacritics(`${char.name} ${char.iast} ${char.hook} ${char.biography}`);
      if (!hay.includes(q) && !char.sanskrit.includes(raw)) {
        return false;
      }
    }
    return true;
  });

  if (!q) {
    return [...matches].sort(
      (a, b) =>
        Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
        getCharacterLinkCount(b.id) - getCharacterLinkCount(a.id)
    );
  }

  const scoreMatch = (char: CosmosCharacter): number => {
    const nameNorm = normalizeDiacritics(char.name);
    const iastNorm = normalizeDiacritics(char.iast);
    if (nameNorm === q || iastNorm === q || char.sanskrit === raw) return 4;
    if (nameNorm.startsWith(q) || iastNorm.startsWith(q)) return 3;
    if (nameNorm.includes(q) || iastNorm.includes(q) || char.sanskrit.includes(raw)) return 2;
    return 1;
  };

  return [...matches].sort(
    (a, b) =>
      scoreMatch(b) - scoreMatch(a) ||
      Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
      getCharacterLinkCount(b.id) - getCharacterLinkCount(a.id)
  );
}

export interface CosmosLayoutNode {
  character: CosmosCharacter;
  deck: DeckDefinition;
  x: number;
  y: number;
  z: number;
  hopDistance: number;
  radius: number;
  linkCount: number;
  matchesLens: boolean;
}

export interface CosmosClusterAnchor {
  deck: DeckDefinition;
  x: number;
  y: number;
  z: number;
  count: number;
}

export interface CosmosLayoutData {
  activeLens: SampradayaLens;
  centerAnchorId: string | null;
  rings: number[];
  nodes: CosmosLayoutNode[];
  clusters: CosmosClusterAnchor[];
  nodeMap: Map<string, CosmosLayoutNode>;
}

const CLUSTER_POSITIONS: Record<DeckId, { x: number; y: number; z: number }> = {
  'supreme-trimurti': { x: 0, y: -275, z: 45 },
  'devi-shakti': { x: -420, y: -245, z: -55 },
  'puranic-devas': { x: 410, y: -230, z: 55 },
  'vishnu-avataras': { x: 840, y: -255, z: -70 },
  'shiva-forms': { x: -55, y: -55, z: 85 },
  'vedic-devas': { x: -860, y: -195, z: 35 },
  'grahas-nakshatras': { x: -750, y: 30, z: -90 },
  ramayana: { x: 310, y: 20, z: 25 },
  'asuras-rakshasas': { x: 915, y: 35, z: -100 },
  'krishna-world': { x: -640, y: 265, z: 75 },
  mahabharata: { x: 225, y: 245, z: -40 },
  'rishis-prajapatis': { x: -235, y: 315, z: 65 },
  'saints-acharyas': { x: 725, y: 275, z: 45 },
  'nagas-yakshas': { x: -425, y: -15, z: -125 },
  'kings-lineages': { x: 595, y: -15, z: 125 },
  'tantra-siddhas': { x: -330, y: -510, z: 105 },
  'sacred-places': { x: 255, y: -500, z: -80 },
  'sacred-objects': { x: 615, y: -495, z: 95 },
  'pre-vedic-origins': { x: -860, y: -455, z: -105 },
  'regional-folk': { x: -20, y: 530, z: -75 },
};

function relaxNodesWithGrid(
  nodes: CosmosLayoutNode[],
  iterations: number,
  minDx: number,
  minDy: number,
  pinOrigin: boolean
) {
  const cellSize = 95;
  for (let iter = 0; iter < iterations; iter++) {
    const grid = new Map<string, CosmosLayoutNode[]>();
    for (const node of nodes) {
      const gx = Math.floor(node.x / cellSize);
      const gy = Math.floor(node.y / cellSize);
      const key = `${gx},${gy}`;
      const bucket = grid.get(key);
      if (bucket) bucket.push(node);
      else grid.set(key, [node]);
    }

    for (const a of nodes) {
      const gx = Math.floor(a.x / cellSize);
      const gy = Math.floor(a.y / cellSize);
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const neighbors = grid.get(`${gx + ox},${gy + oy}`);
          if (!neighbors) continue;
          for (const b of neighbors) {
            if (a.character.id >= b.character.id) continue;
            const dx = b.x - a.x;
            const dy = b.y - a.y;
            if (Math.abs(dx) < minDx && Math.abs(dy) < minDy) {
              const pushX = (minDx - Math.abs(dx)) * 0.14 * (dx >= 0 ? 1 : -1);
              const pushY = (minDy - Math.abs(dy)) * 0.18 * (dy >= 0 ? 1 : -1);
              if (!pinOrigin || a.hopDistance > 0) {
                a.x -= pushX;
                a.y -= pushY;
              }
              if (!pinOrigin || b.hopDistance > 0) {
                b.x += pushX;
                b.y += pushY;
              }
            }
          }
        }
      }
    }
  }
}

export function computeCosmosLayout(activeLens: SampradayaLens): CosmosLayoutData {
  const centerAnchorId = LENS_ANCHOR_CHARACTER[activeLens];
  const nodes: CosmosLayoutNode[] = [];
  const nodeMap = new Map<string, CosmosLayoutNode>();
  const clusterGroups: { deck: DeckDefinition; members: CosmosLayoutNode[] }[] = [];

  if (!centerAnchorId) {
    // Full Galaxy View: 20 Constellations distributed in 3D space
    for (const deck of DECK_DEFINITIONS) {
      const members = COSMOS_CHARACTERS.filter((c) => c.deckId === deck.id);
      const center = CLUSTER_POSITIONS[deck.id] ?? { x: 0, y: 0, z: 0 };
      const clusterNodes: CosmosLayoutNode[] = [];

      const total = members.length;
      members.forEach((character, index) => {
        const goldenAngle = 2.399963229728653;
        const angle = index * goldenAngle + (deck.name.length % 7) * 0.45;
        const spread = total <= 3 ? 42 : 28 + Math.sqrt(index + 1) * 26;
        const x = center.x + Math.cos(angle) * spread;
        const y = center.y + Math.sin(angle) * spread * 0.78;
        const z = center.z + Math.sin(angle * 1.7 + index) * 68;

        const linkCount = getCharacterLinkCount(character.id);
        const radius = Math.min(12.5, 4.2 + Math.sqrt(linkCount) * 1.65);

        const node: CosmosLayoutNode = {
          character,
          deck,
          x,
          y,
          z,
          hopDistance: 0,
          radius,
          linkCount,
          matchesLens: true,
        };
        nodes.push(node);
        clusterNodes.push(node);
        nodeMap.set(character.id, node);
      });

      clusterGroups.push({ deck, members: clusterNodes });
    }

    relaxNodesWithGrid(nodes, 4, 42, 26, false);

    const clusters: CosmosClusterAnchor[] = clusterGroups.map(({ deck, members }) => {
      const center = CLUSTER_POSITIONS[deck.id] ?? { x: 0, y: 0, z: 0 };
      if (members.length === 0) {
        return { deck, x: center.x, y: center.y - 40, z: center.z, count: 0 };
      }
      const avgX = members.reduce((sum, m) => sum + m.x, 0) / members.length;
      const minY = Math.min(...members.map((m) => m.y));
      const avgZ = members.reduce((sum, m) => sum + m.z, 0) / members.length;
      return {
        deck,
        x: avgX,
        y: minY - 30,
        z: avgZ,
        count: members.length,
      };
    });

    return {
      activeLens,
      centerAnchorId: null,
      rings: [320, 620, 940],
      nodes,
      clusters,
      nodeMap,
    };
  }

  // Sampradaya Lens Concentric Re-Centering (Physical origin re-mapping by BFS distance)
  const distances = computeHopDistances(centerAnchorId);
  const byHop = new Map<number, CosmosCharacter[]>();

  for (const char of COSMOS_CHARACTERS) {
    const hop = distances.get(char.id) ?? 5;
    const list = byHop.get(hop) ?? [];
    list.push(char);
    byHop.set(hop, list);
  }

  const ringRadii = [220, 415, 625, 845, 1060];
  const deckSectorMap = new Map<DeckId, number>();
  DECK_DEFINITIONS.forEach((d, idx) => deckSectorMap.set(d.id, idx));

  const clusterMembersMap = new Map<DeckId, CosmosLayoutNode[]>();
  DECK_DEFINITIONS.forEach((d) => clusterMembersMap.set(d.id, []));

  for (const [hop, chars] of Array.from(byHop.entries()).sort((a, b) => a[0] - b[0])) {
    const sorted = [...chars].sort(
      (a, b) =>
        (deckSectorMap.get(a.deckId) ?? 0) - (deckSectorMap.get(b.deckId) ?? 0) ||
        a.id.localeCompare(b.id)
    );
    const totalInRing = sorted.length;
    const baseRadius = hop === 0 ? 0 : ringRadii[hop - 1] ?? 845 + (hop - 4) * 210;

    sorted.forEach((character, idx) => {
      const deck = getDeckById(character.deckId);
      const linkCount = getCharacterLinkCount(character.id);
      const matchesLens = character.lenses.includes(activeLens) || hop <= 1;
      const radius =
        hop === 0
          ? 14
          : Math.min(12, 4.2 + Math.sqrt(linkCount) * 1.55 + (matchesLens ? 0.6 : 0));

      let x = 0;
      let y = 0;
      let z = 0;
      if (hop > 0) {
        const angle = (idx / totalInRing) * Math.PI * 2 - Math.PI / 2 + hop * 0.28;
        const radialJitter = ((idx % 5) - 2) * 18;
        const r = baseRadius + radialJitter;
        x = Math.cos(angle) * r;
        y = Math.sin(angle) * r * 0.84;
        z = Math.sin(angle * 2.2 + hop) * 65 + (matchesLens ? 28 : -48);
      }

      const node: CosmosLayoutNode = {
        character,
        deck,
        x,
        y,
        z,
        hopDistance: hop,
        radius,
        linkCount,
        matchesLens,
      };
      nodes.push(node);
      nodeMap.set(character.id, node);
      clusterMembersMap.get(character.deckId)?.push(node);
    });
  }

  relaxNodesWithGrid(nodes, 4, 40, 24, true);

  const clusters: CosmosClusterAnchor[] = DECK_DEFINITIONS.map((deck) => {
    const members = clusterMembersMap.get(deck.id) ?? [];
    if (members.length === 0) {
      return { deck, x: 0, y: 0, z: 0, count: 0 };
    }
    const avgX = members.reduce((s, m) => s + m.x, 0) / members.length;
    const minY = Math.min(...members.map((m) => m.y));
    const avgZ = members.reduce((s, m) => s + m.z, 0) / members.length;
    return { deck, x: avgX, y: minY - 26, z: avgZ, count: members.length };
  });

  return {
    activeLens,
    centerAnchorId,
    rings: ringRadii,
    nodes,
    clusters,
    nodeMap,
  };
}

export interface UnifiedSearchResults {
  characters: CosmosCharacter[];
  verses: SearchResultItem[];
  scriptures: ScriptureEntry[];
}

export function searchCosmosAndScriptures(query: string): UnifiedSearchResults {
  const trimmed = query.trim();
  const q = normalizeDiacritics(trimmed);

  if (!trimmed) {
    return {
      characters: COSMOS_CHARACTERS.filter((c) => c.featured).slice(0, 6),
      verses: [],
      scriptures: [],
    };
  }

  const characters = filterDeckCharacters({ query: trimmed, deckId: 'All', lens: 'All' }).slice(0, 8);
  const verses = searchVerses(trimmed, 'All').slice(0, 6);
  const scriptures = MASTER_TAXONOMY.filter((s) => {
    const hay = normalizeDiacritics(`${s.title} ${s.iastTitle} ${s.code} ${s.deityTattva}`);
    return hay.includes(q) || s.sanskritTitle.includes(trimmed);
  }).slice(0, 5);

  return { characters, verses, scriptures };
}

export interface CosmosIntegrityReport {
  totalCharacters: number;
  totalEdges: number;
  totalDecks: number;
  totalJourneys: number;
  totalRelationshipTypes: number;
  hanumanToGaneshaSteps: number;
  unreachableIds: string[];
  danglingReferences: string[];
  allValid: boolean;
}

export function verifyCosmosGraphIntegrity(): CosmosIntegrityReport {
  const danglingReferences: string[] = [];
  const usedRelTypes = new Set<string>();

  for (const edge of COSMOS_EDGES) {
    if (!CHARACTER_MAP.has(edge.from)) danglingReferences.push(`edge:${edge.id}->${edge.from}`);
    if (!CHARACTER_MAP.has(edge.to)) danglingReferences.push(`edge:${edge.id}->${edge.to}`);
    if (edge.relationType) usedRelTypes.add(edge.relationType);
  }

  for (const journey of JOURNEY_TRAILS) {
    for (const stop of journey.stops) {
      if (!CHARACTER_MAP.has(stop.characterId)) {
        danglingReferences.push(`journey:${journey.id}->${stop.characterId}`);
      }
    }
  }

  const visited = new Set<string>(['hanuman']);
  const queue = ['hanuman'];
  while (queue.length > 0) {
    const id = queue.shift()!;
    for (const edge of getEdgesForCharacter(id)) {
      const next = edge.from === id ? edge.to : edge.from;
      if (!visited.has(next)) {
        visited.add(next);
        queue.push(next);
      }
    }
  }

  const unreachableIds = COSMOS_CHARACTERS.map((c) => c.id).filter((id) => !visited.has(id));
  const hanumanToGanesha = findShortestStoryPath('hanuman', 'ganesha');

  return {
    totalCharacters: COSMOS_CHARACTERS.length,
    totalEdges: COSMOS_EDGES.length,
    totalDecks: DECK_DEFINITIONS.length,
    totalJourneys: JOURNEY_TRAILS.length,
    totalRelationshipTypes: usedRelTypes.size,
    hanumanToGaneshaSteps: hanumanToGanesha?.stepCount ?? -1,
    unreachableIds,
    danglingReferences,
    allValid:
      danglingReferences.length === 0 &&
      unreachableIds.length === 0 &&
      Boolean(hanumanToGanesha && hanumanToGanesha.stepCount > 0),
  };
}
