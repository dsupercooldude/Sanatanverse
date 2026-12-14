import test from 'node:test';
import assert from 'node:assert/strict';
import { JOURNEY_TRAILS, RELATIONSHIP_TYPE_NAMES } from '../data/cosmos';
import {
  computeCosmosLayout,
  filterDeckCharacters,
  findShortestStoryPath,
  getGroupedConnections,
  searchCosmosAndScriptures,
  verifyCosmosGraphIntegrity,
} from './cosmosEngine';

test('cosmos graph integrity: exact 1,176 characters, 3,359 edges, 32 relation types, zero dangling links', () => {
  const report = verifyCosmosGraphIntegrity();
  assert.deepEqual(report.danglingReferences, []);
  assert.deepEqual(report.unreachableIds, []);
  assert.equal(report.allValid, true);
  assert.equal(report.totalCharacters, 1176);
  assert.equal(report.totalEdges, 3359);
  assert.equal(RELATIONSHIP_TYPE_NAMES.length, 32);
  assert.equal(report.totalDecks, 20);
});

test('shortest story path links Hanuman to Ganesha in 2 steps with Shani story and alternate thread', () => {
  const path = findShortestStoryPath('hanuman', 'ganesha');
  assert.ok(path);
  assert.equal(path.from.id, 'hanuman');
  assert.equal(path.to.id, 'ganesha');
  assert.equal(path.stepCount, 2);
  assert.equal(path.steps[0].toChar.id, 'shani');
  assert.equal(path.steps[1].toChar.id, 'ganesha');
  assert.ok(path.steps[0].edge.story.includes('Laṅkā') || path.steps[0].edge.story.includes('Śani'));
  assert.ok(path.steps[1].edge.story.includes('Brahmavaivarta Purāṇa'));
  assert.ok(path.mutualNeighbors.some((c) => c.id === 'shani'));
  assert.ok(path.alternateSteps && path.alternateSteps.length >= 2);
});

test('grouped connections and deck filtering return accurate story data across 1,176 cards', () => {
  const hanumanGroups = getGroupedConnections('hanuman');
  assert.ok(hanumanGroups.length >= 3);
  const allPartnerIds = hanumanGroups.flatMap((g) => g.items.map((i) => i.partner.id));
  assert.ok(allPartnerIds.includes('rama'));
  assert.ok(allPartnerIds.includes('shani'));
  assert.ok(allPartnerIds.includes('bhima'));

  const ganeshaCards = filterDeckCharacters({ query: 'ganesh', deckId: 'All', lens: 'All' });
  assert.equal(ganeshaCards[0]?.id, 'ganesha');

  const shaivaCards = filterDeckCharacters({ query: '', deckId: 'All', lens: 'Śaiva' });
  assert.ok(shaivaCards.some((c) => c.id === 'shiva'));
  assert.ok(shaivaCards.some((c) => c.id === 'hanuman'));

  const nagaCards = filterDeckCharacters({ query: '', deckId: 'nagas-yakshas', lens: 'All' });
  assert.ok(nagaCards.length >= 15);
});

test('cosmos layout supports 20 decks, 1,176 nodes, Sampradaya re-centering, and 9 guided journeys', () => {
  const layout = computeCosmosLayout('All');
  assert.equal(layout.nodes.length, 1176);
  assert.equal(layout.nodeMap.size, 1176);
  assert.equal(layout.clusters.length, 20);
  assert.equal(layout.centerAnchorId, null);

  const vaishnava = computeCosmosLayout('Vaiṣṇava');
  assert.equal(vaishnava.centerAnchorId, 'vishnu');
  const vishnuNode = vaishnava.nodeMap.get('vishnu');
  assert.ok(vishnuNode);
  assert.equal(vishnuNode.x, 0);
  assert.equal(vishnuNode.y, 0);
  assert.equal(vishnuNode.z, 0);
  assert.equal(vishnuNode.hopDistance, 0);

  const hanumanNode = vaishnava.nodeMap.get('hanuman');
  assert.ok(hanumanNode && (hanumanNode.hopDistance ?? 0) >= 1);

  assert.ok(JOURNEY_TRAILS.length >= 9);

  const search = searchCosmosAndScriptures('Hanuman');
  assert.ok(search.characters.some((c) => c.id === 'hanuman'));
});

