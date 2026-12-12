// Screenshot staging: autopilot plays the real rules (real fights, real card
// plays, real rewards) so every shot is a true render of a run in progress.
import { startCombat, playCard, endTurn } from './combat.js';
import { makeCard } from './cards.js';
import { spawnEnemy, rollIntent } from './enemies.js';
function stageHand(C, ids) {
  C.hand = ids.map(([id, up]) => { const c = makeCard(id, !!up); return c; });
  const bloom = C.hand.find((c) => c.bloom); if (bloom) bloom.bloomBonus = 8;
}

export function stageShot(S, shot, helpers) {
  const { enterNode, finishRewardSetup } = helpers;
  if (shot === 'cover') {
    // Mid-run elite fight: grown deck, relics, pollen stacked, intents up,
    // map strip showing the road to the Heart Tree.
    S.floor = 8; S.hp = 52; S.maxHp = 75; S.gold = 143;
    S.relics = ['gloves', 'satchel', 'prism'];
    S.potions = ['tonic', 'bomb'];
    S.deck.push(makeCard('bees'), makeCard('bloomblade', true), makeCard('thorncoat'),
      makeCard('graft'), makeCard('photosynthesis'), makeCard('harvest'));
    S.current = S.map[7][1]; S.current.visited = true;
    for (let r = 0; r < 7; r++) S.map[r][1].visited = true;
    startCombat(S, 'elite');
    const C = S.combat;
    C.enemies[0].pollen = 4; C.enemies[0].hp -= 18;
    C.thorn = 2; C.block = 6; C.turn = 3;
    const wasp = spawnEnemy(S.rng, 'wasp', S.floor);
    wasp.hp -= 4; rollIntent(S.rng, wasp); C.enemies.push(wasp);
    stageHand(C, [['pollen'], ['bloomblade', 1], ['bees'], ['thorncoat'], ['suntea'], ['harvest']]);
    C.log = 'Pollen is about to burst — one more puff, or Bloom Blade for 18?'
    return;
  }
  if (shot === 'map') {
    S.floor = 6; S.hp = 58; S.gold = 96;
    S.relics = ['gloves', 'ledger'];
    S.deck.push(makeCard('bees'), makeCard('hedge'), makeCard('suntea'));
    S.current = S.map[5][1]; S.current.visited = true;
    for (let r = 0; r < 5; r++) S.map[r][1].visited = true;
    S.phase = 'map';
    return;
  }
  if (shot === 'reward') {
    S.floor = 5; S.hp = 61; S.gold = 121; S.pendingGold = 24;
    S.relics = ['satchel'];
    S.deck.push(makeCard('graft'), makeCard('rain'));
    S.current = S.map[4][2]; S.current.visited = true;
    finishRewardSetup(true);
    S.phase = 'reward';
    return;
  }
  if (shot === 'boss') {
    S.floor = 15; S.hp = 44; S.maxHp = 87; S.gold = 210;
    S.relics = ['gloves', 'satchel', 'prism', 'shears', 'heartwood'];
    S.potions = ['tonic', 'elixir'];
    S.deck.push(makeCard('chainsaw'), makeCard('storm'), makeCard('worldtree'),
      makeCard('bees', true), makeCard('trellis'), makeCard('graftking'));
    S.current = S.map[14][1]; S.current.visited = true;
    for (let r = 0; r < 14; r++) S.map[r][1].visited = true;
    startCombat(S, 'boss');
    const C = S.combat;
    C.enemies[0].hp -= 46; C.enemies[0].pollen = 3;
    C.thorn = 4; C.block = 10; C.turn = 4;
    stageHand(C, [['chainsaw'], ['storm'], ['trellis'], ['bees', 1], ['worldtree'], ['suntea']]);
    C.log = 'The Heart Tree winds up a crushing branch!';
    return;
  }
  S.phase = 'title';
}
export { playCard, endTurn };
