// Clockwork orchard beasts. Every enemy telegraphs an intent each turn:
// attack (with the exact number), block, buff, weaken, or summon — so the
// player plans around what is coming, never guesses.
export const ENEMIES = {
  sparrow:  { name: 'Tin Sparrow', art: '🐦', hp: [16, 20], moves: [['attack', 5], ['attack', 6], ['buff', 1]] },
  mole:     { name: 'Gear Mole', art: '🦔', hp: [24, 30], moves: [['attack', 7], ['block', 8], ['attack', 9]] },
  snail:    { name: 'Brass Snail', art: '🐌', hp: [32, 40], moves: [['block', 12], ['attack', 8], ['attack', 11]] },
  fox:      { name: 'Copper Fox', art: '🦊', hp: [26, 32], moves: [['attack', 6], ['attack', 6], ['weaken', 2], ['attack', 12]] },
  owl:      { name: 'Clock Owl', art: '🦉', hp: [30, 36], moves: [['weaken', 2], ['attack', 10], ['buff', 2]] },
  boar:     { name: 'Iron Boar', art: '🐗', hp: [42, 50], moves: [['attack', 12], ['attack', 8], ['buff', 2], ['attack', 16]] },
  hive:     { name: 'Wasp Hive Engine', art: '🛖', hp: [36, 44], moves: [['summon', 1], ['attack', 7], ['block', 10]] },
  wasp:     { name: 'Clock Wasp', art: '🐝', hp: [12, 15], moves: [['attack', 5], ['attack', 7]] },
  stag:     { name: 'ELITE: Antler Engine', art: '🦌', hp: [68, 78], elite: true, moves: [['attack', 12], ['buff', 2], ['attack', 9], ['attack', 15]] },
  golem:    { name: 'ELITE: Pruning Golem', art: '🤖', hp: [80, 92], elite: true, moves: [['block', 14], ['attack', 13], ['weaken', 3], ['attack', 16]] },
  heart:    { name: 'THE HEART TREE', art: '🌳', hp: [135, 135], boss: true, moves: [['attack', 14], ['summon', 1], ['buff', 2], ['attack', 11], ['block', 18], ['attack', 20]] },
};
export function spawnEnemy(rng, id, floor) {
  const base = ENEMIES[id];
  const scale = 1 + Math.max(0, floor - 1) * 0.03;
  const hp = Math.round(rng.int(base.hp[0], base.hp[1]) * (base.boss ? 1 : scale));
  return {
    uid: Math.random().toString(36).slice(2, 9), id, name: base.name, art: base.art,
    hp, maxHp: hp, block: 0, pollen: 0, strength: 0, weak: 0,
    elite: !!base.elite, boss: !!base.boss, moves: base.moves, moveIdx: rng.int(0, base.moves.length - 1),
    intent: null, flash: 0,
  };
}
export function rollIntent(rng, e) {
  e.moveIdx = (e.moveIdx + 1) % e.moves.length;
  if (rng.chance(0.25)) e.moveIdx = rng.int(0, e.moves.length - 1);
  const [kind, amount] = e.moves[e.moveIdx];
  e.intent = { kind, amount };
  return e.intent;
}
export function intentLabel(e) {
  if (!e.intent) return '';
  const { kind, amount } = e.intent;
  const dmg = Math.max(0, amount + e.strength - e.weak);
  if (kind === 'attack') return `⚔️ Attack ${dmg}`;
  if (kind === 'block') return `🛡️ Block ${amount}`;
  if (kind === 'buff') return `⬆️ Strength +${amount}`;
  if (kind === 'weaken') return `🍂 Weaken ${amount}`;
  if (kind === 'summon') return '⚙️ Summon wasp';
  return kind;
}
export function encounterFor(rng, floor, kind) {
  if (kind === 'boss') return ['heart'];
  if (kind === 'elite') return [rng.pick(['stag', 'golem'])];
  const early = [['sparrow'], ['sparrow', 'sparrow'], ['mole'], ['snail'], ['fox']];
  const mid = [['mole', 'sparrow'], ['owl'], ['fox', 'sparrow'], ['hive'], ['boar'], ['snail', 'mole']];
  const late = [['boar', 'owl'], ['hive', 'fox'], ['boar', 'mole'], ['owl', 'owl'], ['golem']];
  const table = floor <= 4 ? early : floor <= 9 ? mid : late;
  return rng.pick(table).slice();
}
