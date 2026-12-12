// Combat engine: energy (Sun), hand, draw/discard/exhaust piles, block,
// Thorn, Pollen bursts, Bloom growth, powers and enemy intents.
import { makeCard } from './cards.js';
import { spawnEnemy, rollIntent, encounterFor } from './enemies.js';
import { sfx } from './audio.js';

export function startCombat(S, kind) {
  const ids = encounterFor(S.rng, S.floor, kind);
  S.combat = {
    kind, turn: 0, energy: 3, maxEnergy: 3, energyNext: 0,
    drawPile: S.rng.shuffle(S.deck.map((c) => ({ ...c, bloomBonus: 0 }))),
    hand: [], discard: [], exhausted: [],
    enemies: ids.map((id) => spawnEnemy(S.rng, id, S.floor)),
    block: 0, thorn: 0, powers: [], doubleNext: false, keepBlock: false,
    firstAttackDone: false, log: '', floaters: [], shake: 0,
  };
  const C = S.combat;
  if (S.relics.includes('gloves')) C.thorn += 2;
  if (S.relics.includes('boots')) C.block += 6;
  if (S.relics.includes('bell')) C.enemies.forEach((e) => { if (e.elite || e.boss) e.pollen += 4; });
  C.enemies.forEach((e) => rollIntent(S.rng, e));
  S.phase = 'combat';
  startTurn(S, true);
  C.log = kind === 'boss' ? 'The Heart Tree wakes! Prune it back to sleep!'
    : kind === 'elite' ? 'An elite engine blocks the row!' : 'Clockwork beasts rustle in the rows!';
}
export function drawCards(S, n) {
  const C = S.combat;
  for (let i = 0; i < n; i++) {
    if (!C.drawPile.length) {
      if (!C.discard.length) break;
      C.drawPile = S.rng.shuffle(C.discard); C.discard = [];
      C.log = 'Discard shuffled back into the deck.';
    }
    if (C.hand.length < 10) C.hand.push(C.drawPile.pop());
  }
}
function startTurn(S, first = false) {
  const C = S.combat;
  C.turn += 1;
  if (!C.keepBlock) C.block = 0;
  C.keepBlock = false;
  C.energy = C.maxEnergy + C.energyNext; C.energyNext = 0;
  if (first && S.relics.includes('lens')) C.energy += 1;
  if (C.powers.includes('photo')) C.energy += 1;
  if (C.powers.includes('worldtree')) { heal(S, 3); }
  let draw = 5 + (first && S.relics.includes('satchel') ? 1 : 0) + (C.powers.includes('worldtree') ? 1 : 0);
  drawCards(S, draw);
  C.enemies.forEach((e) => { e.weak = Math.max(0, e.weak); });
  sfx.turn();
}
export function heal(S, n) { S.hp = Math.min(S.maxHp, S.hp + n); }
function floater(S, target, text, cls) {
  S.combat.floaters.push({ id: Math.random().toString(36).slice(2), target, text, cls, born: Date.now() });
}
export function damageEnemy(S, e, amount, label = '') {
  const C = S.combat;
  let dmg = amount;
  if (C.powers.includes('crown')) dmg += 2;
  if (!C.firstAttackDone && S.relics.includes('shears')) { dmg += 6; C.firstAttackDone = true; }
  if (C.doubleNext) { dmg *= 2; C.doubleNext = false; }
  const blocked = Math.min(e.block, dmg);
  e.block -= blocked; dmg -= blocked;
  e.hp -= dmg; e.flash = Date.now();
  floater(S, e.uid, blocked && !dmg ? `🛡️ ${blocked}` : `-${dmg}${label}`, 'dmg');
  sfx.hit();
  if (e.hp <= 0) C.log = `${e.name} winds down and stops. ⚙️`;
}
export function applyPollen(S, e, n) {
  e.pollen += n;
  floater(S, e.uid, `🌼 Pollen ${e.pollen}/5`, 'pollen');
  if (e.pollen >= 5) {
    e.pollen -= 5;
    const burst = 12 + (S.relics.includes('prism') ? 6 : 0);
    e.hp -= burst; e.flash = Date.now();
    floater(S, e.uid, `💥 BURST -${burst}`, 'burst');
    S.combat.log = `Pollen bursts on ${e.name} for ${burst}!`;
    sfx.burst(); S.combat.shake = Date.now();
  }
}
export function canPlay(S, card) { return S.combat.energy >= card.cost; }
export function needsTarget(card) {
  return (card.dmg && !card.all && !card.random) || card.pollen || card.weaken;
}
export function playCard(S, card, target) {
  const C = S.combat;
  if (!canPlay(S, card)) return false;
  C.energy -= card.cost;
  C.hand = C.hand.filter((c) => c.uid !== card.uid);
  const alive = () => C.enemies.filter((e) => e.hp > 0);
  const tgt = target && target.hp > 0 ? target : alive()[0];
  if (card.type === 'Attack' && card.dmg) {
    const total = card.dmg + (card.bloomBonus || 0);
    const hits = card.hits || 1;
    for (let h = 0; h < hits; h++) {
      if (card.all) alive().forEach((e) => damageEnemy(S, e, total));
      else if (card.random) { const a = alive(); if (a.length) damageEnemy(S, S.rng.pick(a), total); }
      else if (tgt) damageEnemy(S, tgt, total);
    }
    if (card.lifesteal) heal(S, card.lifesteal * alive().length);
  }
  if (card.pollen && tgt) applyPollen(S, tgt, card.pollen);
  if (card.pollenAll) alive().forEach((e) => applyPollen(S, e, card.pollenAll));
  if (card.pollenRandom) { const a = alive(); if (a.length) applyPollen(S, S.rng.pick(a), card.pollenRandom); }
  if (card.weaken && tgt) { tgt.weak += card.weaken; floater(S, tgt.uid, `🍂 -${card.weaken} Str`, 'pollen'); }
  if (card.block) { C.block += card.block; floater(S, 'player', `🛡️ +${card.block}`, 'block'); sfx.block(); }
  if (card.thorn) C.thorn += card.thorn;
  if (card.heal) { heal(S, card.heal); floater(S, 'player', `💚 +${card.heal}`, 'heal'); }
  if (card.energy) C.energy += card.energy;
  if (card.energyNext) C.energyNext += card.energyNext;
  if (card.keepBlock) C.keepBlock = true;
  if (card.doubleNext) C.doubleNext = true;
  if (card.power && !C.powers.includes(card.power)) C.powers.push(card.power);
  if (card.prune && C.hand.length) {
    const victim = S.rng.pick(C.hand);
    C.hand = C.hand.filter((c) => c.uid !== victim.uid);
    C.exhausted.push(victim);
    C.log = `Pruned ${victim.name} into compost.`;
  }
  if (card.draw) drawCards(S, card.draw);
  if (card.exhaust || card.type === 'Power') C.exhausted.push(card);
  else C.discard.push(card);
  sfx.play();
  checkCombatEnd(S);
  return true;
}
export function endTurn(S) {
  const C = S.combat;
  // Bloom: unplayed Bloom cards grow in hand instead of discarding.
  const kept = [];
  for (const c of C.hand) {
    if (c.bloom) { c.bloomBonus = (c.bloomBonus || 0) + c.bloom; kept.push(c); }
    else C.discard.push(c);
  }
  C.hand = kept;
  // Enemies act on their telegraphed intents.
  for (const e of C.enemies) {
    if (e.hp <= 0 || !e.intent) continue;
    const { kind, amount } = e.intent;
    e.block = 0;
    if (kind === 'attack') {
      let dmg = Math.max(0, amount + e.strength - e.weak);
      if (C.powers.includes('scarecrow')) dmg = Math.max(0, dmg - 1);
      const blocked = Math.min(C.block, dmg);
      C.block -= blocked; dmg -= blocked;
      if (dmg > 0) { S.hp -= dmg; floater(S, 'player', `-${dmg}`, 'hurt'); sfx.hurt(); C.shake = Date.now(); }
      else floater(S, 'player', '🛡️ Blocked!', 'block');
      if (C.thorn > 0 && e.hp > 0) { e.hp -= C.thorn; floater(S, e.uid, `🌵 -${C.thorn}`, 'dmg'); }
      C.log = `${e.name} attacks for ${amount + e.strength - e.weak}!`;
    } else if (kind === 'block') { e.block += amount; floater(S, e.uid, `🛡️ +${amount}`, 'block'); }
    else if (kind === 'buff') { e.strength += amount; floater(S, e.uid, `⬆️ Str +${amount}`, 'pollen'); }
    else if (kind === 'weaken') { C.weakPlayer = (C.weakPlayer || 0) + amount; floater(S, 'player', `🍂 Weakened`, 'hurt'); }
    else if (kind === 'summon' && C.enemies.filter((x) => x.hp > 0).length < 4) {
      const wasp = spawnEnemy(S.rng, 'wasp', S.floor);
      rollIntent(S.rng, wasp); C.enemies.push(wasp);
      C.log = `${e.name} winds up a Clock Wasp!`;
    }
    e.weak = 0;
    rollIntent(S.rng, e);
  }
  if (S.hp <= 0) { S.hp = 0; S.phase = 'gameover'; return; }
  if (checkCombatEnd(S)) return;
  startTurn(S);
}
export function checkCombatEnd(S) {
  const C = S.combat;
  if (!C.enemies.every((e) => e.hp <= 0)) return false;
  if (S.relics.includes('watering')) heal(S, 2);
  const goldBase = C.kind === 'boss' ? 0 : C.kind === 'elite' ? S.rng.int(35, 55) : S.rng.int(12, 28);
  S.pendingGold = Math.round(goldBase * (S.relics.includes('ledger') ? 1.25 : 1));
  S.gold += S.pendingGold;
  sfx.coin();
  if (C.kind === 'boss') { S.phase = 'victory'; sfx.win(); return true; }
  S.phase = 'reward';
  return true;
}
export { makeCard };
