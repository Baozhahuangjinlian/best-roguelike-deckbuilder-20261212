// Card pool: seeds and tools. Keywords — Bloom: grows stronger next turn.
// Pollen: stacks on an enemy, bursts for damage at 5. Thorn: attackers take
// damage back. Prune: exhaust a card for a bonus. Sun: energy.
export const CARDS = {
  snip:      { name: 'Pruning Snip', cost: 1, type: 'Attack', rarity: 'starter', art: '✂️', text: 'Deal 6 damage.', dmg: 6, up: { dmg: 9 } },
  bark:      { name: 'Bark Shield', cost: 1, type: 'Skill', rarity: 'starter', art: '🪵', text: 'Gain 5 Block.', block: 5, up: { block: 8 } },
  sprout:    { name: 'Sprout Jab', cost: 0, type: 'Attack', rarity: 'common', art: '🌱', text: 'Deal 3 damage. Draw 1 card.', dmg: 3, draw: 1, up: { dmg: 5 } },
  pollen:    { name: 'Pollen Puff', cost: 1, type: 'Skill', rarity: 'common', art: '🌼', text: 'Apply 3 Pollen. At 5 Pollen it bursts for 12.', pollen: 3, up: { pollen: 4 } },
  thorncoat: { name: 'Thorn Coat', cost: 1, type: 'Skill', rarity: 'common', art: '🌵', text: 'Gain 6 Block and 2 Thorn.', block: 6, thorn: 2, up: { block: 9, thorn: 3 } },
  suntea:    { name: 'Sun Tea', cost: 0, type: 'Skill', rarity: 'common', art: '🍵', text: 'Gain 1 Sun. Exhaust.', energy: 1, exhaust: true, up: { energy: 2 } },
  hedge:     { name: 'Hedge Wall', cost: 2, type: 'Skill', rarity: 'common', art: '🌿', text: 'Gain 12 Block.', block: 12, up: { block: 16 } },
  graft:     { name: 'Wild Graft', cost: 1, type: 'Attack', rarity: 'common', art: '🍎', text: 'Deal 4 damage twice.', dmg: 4, hits: 2, up: { dmg: 6 } },
  rain:      { name: 'Spring Rain', cost: 1, type: 'Skill', rarity: 'common', art: '🌧️', text: 'Heal 4. Draw 1 card.', heal: 4, draw: 1, up: { heal: 7 } },
  bees:      { name: 'Bee Swarm', cost: 2, type: 'Attack', rarity: 'uncommon', art: '🐝', text: 'Deal 5 damage to ALL enemies. Apply 2 Pollen to all.', dmg: 5, all: true, pollenAll: 2, up: { dmg: 8 } },
  bloomblade:{ name: 'Bloom Blade', cost: 1, type: 'Attack', rarity: 'uncommon', art: '🌸', text: 'Deal 7 damage. Bloom: +4 damage each turn it waits in hand.', dmg: 7, bloom: 4, up: { dmg: 10 } },
  roots:     { name: 'Root Snare', cost: 1, type: 'Skill', rarity: 'uncommon', art: '🪢', text: 'Enemy loses 3 Strength this turn. Gain 4 Block.', weaken: 3, block: 4, up: { weaken: 5, block: 6 } },
  compost:   { name: 'Compost Heap', cost: 1, type: 'Skill', rarity: 'uncommon', art: '🍂', text: 'Prune: exhaust a random card in hand, draw 2, gain 1 Sun.', prune: true, draw: 2, energy: 1, up: { draw: 3 } },
  scarecrow: { name: 'Scarecrow', cost: 2, type: 'Power', rarity: 'uncommon', art: '🎃', text: 'Power: gain 2 Thorn. Enemies deal 1 less damage.', thorn: 2, power: 'scarecrow', up: { thorn: 4 } },
  photosynthesis:{ name: 'Photosynthesis', cost: 1, type: 'Power', rarity: 'uncommon', art: '☀️', text: 'Power: at the start of your turn, gain 1 Sun.', power: 'photo', up: { cost: 0 } },
  trellis:   { name: 'Iron Trellis', cost: 2, type: 'Skill', rarity: 'uncommon', art: '🪜', text: 'Gain 10 Block. Block is kept next turn.', block: 10, keepBlock: true, up: { block: 15 } },
  wasps:     { name: 'Wasp Nest', cost: 1, type: 'Attack', rarity: 'uncommon', art: '🪺', text: 'Deal 3 damage 3 times to a random enemy.', dmg: 3, hits: 3, random: true, up: { dmg: 4 } },
  fertilizer:{ name: 'Moon Fertilizer', cost: 0, type: 'Skill', rarity: 'uncommon', art: '🌙', text: 'Your next Attack this turn deals double. Exhaust.', doubleNext: true, exhaust: true, up: { exhaust: false } },
  chainsaw:  { name: 'Orchard Chainsaw', cost: 3, type: 'Attack', rarity: 'rare', art: '🪚', text: 'Deal 22 damage. Apply 3 Pollen.', dmg: 22, pollen: 3, up: { dmg: 30 } },
  worldtree: { name: 'World-Tree Seed', cost: 3, type: 'Power', rarity: 'rare', art: '🌳', text: 'Power: at the start of your turn heal 3 and draw 1.', power: 'worldtree', up: { cost: 2 } },
  harvest:   { name: 'Great Harvest', cost: 2, type: 'Attack', rarity: 'rare', art: '🌾', text: 'Deal 8 damage to ALL. Heal 1 per enemy hit.', dmg: 8, all: true, lifesteal: 1, up: { dmg: 12 } },
  beekeeper: { name: 'Beekeeper Veil', cost: 1, type: 'Skill', rarity: 'rare', art: '🍯', text: 'Gain 8 Block. Apply 4 Pollen to a random enemy.', block: 8, pollenRandom: 4, up: { block: 12, pollenRandom: 6 } },
  graftking: { name: 'Grafting Crown', cost: 2, type: 'Power', rarity: 'rare', art: '👑', text: 'Power: your Attacks deal +2 damage.', power: 'crown', up: { cost: 1 } },
  storm:     { name: 'Petal Storm', cost: 2, type: 'Attack', rarity: 'rare', art: '🌪️', text: 'Deal 6 damage to ALL twice.', dmg: 6, hits: 2, all: true, up: { dmg: 9 } },
  seedvault: { name: 'Seed Vault', cost: 1, type: 'Skill', rarity: 'rare', art: '🏺', text: 'Draw 3 cards. Gain 1 Sun next turn.', draw: 3, energyNext: 1, up: { draw: 4 } },
};
export const REWARD_POOL = Object.keys(CARDS).filter((id) => CARDS[id].rarity !== 'starter');
export function makeCard(id, upgraded = false) {
  const base = CARDS[id];
  const c = { uid: Math.random().toString(36).slice(2, 9), id, upgraded, bloomBonus: 0, ...base };
  if (upgraded && base.up) Object.assign(c, base.up);
  if (upgraded) c.name = base.name + '+';
  return c;
}
export function starterDeck() {
  return ['snip','snip','snip','snip','snip','bark','bark','bark','bark','pollen']
    .map((id) => makeCard(id));
}
export function cardText(c) {
  let t = c.text;
  if (c.bloomBonus) t += ` Bloomed +${c.bloomBonus}!`;
  return t;
}
