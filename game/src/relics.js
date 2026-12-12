// Relics: passive tools that bend a run's plan. Potions: one-shot drinks.
export const RELICS = {
  watering: { name: 'Brass Watering Can', art: '🫖', text: 'Heal 2 HP after every fight.' },
  gloves:   { name: 'Thorn Gloves', art: '🧤', text: 'Start each fight with 2 Thorn.' },
  lens:     { name: 'Sun Lens', art: '🔍', text: 'Start each fight with 1 extra Sun.' },
  satchel:  { name: 'Seed Satchel', art: '🎒', text: 'Draw 1 extra card on turn 1.' },
  bell:     { name: 'Orchard Bell', art: '🔔', text: 'Elites and the boss start with 4 Pollen.' },
  boots:    { name: 'Mud Boots', art: '🥾', text: 'Gain 6 Block at the start of each fight.' },
  ledger:   { name: 'Harvest Ledger', art: '📒', text: 'Gain 25% more gold.' },
  heartwood:{ name: 'Heartwood Charm', art: '🪵', text: '+12 Max HP, heal 12.' },
  prism:    { name: 'Dew Prism', art: '💎', text: 'Pollen bursts deal +6 damage.' },
  shears:   { name: 'Golden Shears', art: '✂️', text: 'Your first Attack each fight deals +6.' },
};
export const POTIONS = {
  tonic:  { name: 'Sap Tonic', art: '🧪', text: 'Heal 12 HP.' },
  bomb:   { name: 'Pollen Bomb', art: '💣', text: 'Apply 5 Pollen to ALL enemies.' },
  elixir: { name: 'Sun Elixir', art: '⚗️', text: 'Gain 2 Sun this turn.' },
};
export const EVENTS = [
  { title: 'The Singing Well', art: '⛲', text: 'A well hums an old planting song. Something glints below.',
    choices: [
      { label: 'Drink deep — heal 14', fx: { heal: 14 } },
      { label: 'Toss 40 gold — gain a random relic', fx: { gold: -40, relic: true } },
      { label: 'Walk on', fx: {} },
    ] },
  { title: 'A Forgotten Greenhouse', art: '🏡', text: 'Seed packets line the shelves, labels faded by sun.',
    choices: [
      { label: 'Take a rare seed — gain a rare card', fx: { rareCard: true } },
      { label: 'Rest in the shade — heal 8, gain 30 gold', fx: { heal: 8, gold: 30 } },
    ] },
  { title: 'The Pruning Shrine', art: '⛩️', text: 'Offer a branch of your deck to the old gardener statue.',
    choices: [
      { label: 'Prune — remove a random starter card', fx: { removeStarter: true } },
      { label: 'Pray — upgrade a random card', fx: { upgradeRandom: true } },
    ] },
  { title: 'Beehive Toll', art: '🍯', text: 'A toll-keeper bee blocks the row. "Honey or trouble."',
    choices: [
      { label: 'Pay 35 gold — pass, gain a potion', fx: { gold: -35, potion: true } },
      { label: 'Refuse — fight the hive!', fx: { fight: 'hive' } },
    ] },
];
