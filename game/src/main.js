// The Clockwork Orchard — run state, screen flow and input.
// A roguelike deckbuilder: map of rooms, card combat with telegraphed
// intents, rewards, relics, rest, shop, events, and the Heart Tree boss.
import { makeRng, seedFromUrl } from './rng.js';
import { CARDS, REWARD_POOL, makeCard, starterDeck } from './cards.js';
import { RELICS, POTIONS, EVENTS } from './relics.js';
import { buildMap } from './orchard-map.js';
import { startCombat, playCard, endTurn, needsTarget, canPlay, heal, applyPollen } from './combat.js';
import { topBar, combatHtml, fullMapHtml, cardHtml } from './render.js';
import { titleHtml, rewardHtml, restHtml, shopHtml, eventHtml, deckHtml, endHtml } from './screens.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';

const { seed, shot } = seedFromUrl();
const S = {
  seed, rng: makeRng(seed), phase: 'title',
  hp: 75, maxHp: 75, gold: 60, floor: 1,
  deck: starterDeck(), relics: [], potions: ['tonic'],
  map: null, current: null, combat: null,
  selectedCard: null, targeting: false, showDeck: false,
  rewardCards: [], rewardRelic: null, pendingGold: 0,
  shopCards: [], shopRelic: null, currentEvent: null, eventResult: '',
};
S.map = buildMap(S.rng);
window.__orchard = S;

function rarityRoll() {
  const r = S.rng.next();
  return r < 0.62 ? 'common' : r < 0.90 ? 'uncommon' : 'rare';
}
function randomCard(forceRarity) {
  const want = forceRarity || rarityRoll();
  const pool = REWARD_POOL.filter((id) => CARDS[id].rarity === want);
  return makeCard(S.rng.pick(pool.length ? pool : REWARD_POOL));
}
function gainRandomRelic() {
  const pool = Object.keys(RELICS).filter((id) => !S.relics.includes(id));
  if (!pool.length) { S.gold += 50; return null; }
  const id = S.rng.pick(pool);
  S.relics.push(id);
  if (id === 'heartwood') { S.maxHp += 12; heal(S, 12); }
  return id;
}
function finishRewardSetup(staged = false) {
  S.rewardCards = [randomCard(), randomCard(), randomCard(staged ? 'rare' : undefined)];
  S.rewardRelic = null;
  if (S.combat?.kind === 'elite' || staged === 'elite') S.rewardRelic = gainRandomRelic();
  if (S.rng.chance(0.35) && S.potions.length < 3) S.potions.push(S.rng.pick(Object.keys(POTIONS)));
}
function enterNode(node) {
  S.current = node; node.visited = true;
  S.floor = node.row + 1;
  S.selectedCard = null; S.targeting = false;
  if (node.kind === 'battle' || node.kind === 'elite' || node.kind === 'boss') {
    startCombat(S, node.kind);
  } else if (node.kind === 'rest') S.phase = 'rest';
  else if (node.kind === 'shop') {
    S.shopCards = [0, 1, 2].map(() => {
      const card = randomCard();
      const price = card.rarity === 'rare' ? 150 : card.rarity === 'uncommon' ? 95 : 55;
      return { card, price, sold: false };
    });
    const pool = Object.keys(RELICS).filter((id) => !S.relics.includes(id));
    S.shopRelic = pool.length ? S.rng.pick(pool) : null;
    S.phase = 'shop';
  } else if (node.kind === 'event') {
    S.currentEvent = S.rng.pick(EVENTS); S.eventResult = ''; S.phase = 'event';
  }
  render();
}
function afterCombatReward() { finishRewardSetup(); }
const _origPhase = Object.getOwnPropertyDescriptor(S, 'phase');
function render() {
  if (S.phase === 'reward' && !S.rewardCards.length) afterCombatReward();
  const app = document.getElementById('app');
  let body = '';
  if (S.phase === 'title') body = titleHtml(S);
  else if (S.phase === 'map') body = fullMapHtml(S);
  else if (S.phase === 'combat') body = combatHtml(S);
  else if (S.phase === 'reward') body = rewardHtml(S);
  else if (S.phase === 'rest') body = restHtml(S);
  else if (S.phase === 'shop') body = shopHtml(S);
  else if (S.phase === 'event') body = eventHtml(S);
  else if (S.phase === 'victory' || S.phase === 'gameover') body = endHtml(S);
  app.innerHTML = (S.phase === 'title' ? '' : topBar(S)) + body + (S.showDeck ? deckHtml(S) : '');
  bind();
}
function tryPlay(card, target) {
  if (!canPlay(S, card)) { S.combat.log = 'Not enough ☀️ Sun for that card!'; render(); return; }
  if (needsTarget(card) && !target) {
    S.selectedCard = card.uid; S.targeting = true;
    S.combat.log = `Choose a target for ${card.name} ➤`;
    render(); return;
  }
  S.selectedCard = null; S.targeting = false;
  playCard(S, card, target);
  if (S.phase === 'reward') S.rewardCards = [];
  render();
}
function bind() {
  const on = (sel, fn) => document.querySelectorAll(sel).forEach((el) => el.addEventListener('click', fn));
  on('#start-run', () => { S.phase = 'map'; sfx.play(); render(); });
  on('#again', () => location.search = `?seed=${Math.floor(Math.random() * 99999)}`);
  on('#deck-btn', () => { S.showDeck = true; render(); });
  on('#close-deck', () => { S.showDeck = false; render(); });
  on('[data-node]', (e) => {
    const [r, c] = e.currentTarget.dataset.node.split(',').map(Number);
    enterNode(S.map[r][c]);
  });
  on('#hand .card', (e) => {
    const card = S.combat.hand.find((c) => c.uid === e.currentTarget.dataset.card);
    if (card) tryPlay(card, null);
  });
  on('[data-enemy]', (e) => {
    if (!S.targeting) return;
    const card = S.combat.hand.find((c) => c.uid === S.selectedCard);
    const enemy = S.combat.enemies.find((x) => x.uid === e.currentTarget.dataset.enemy);
    if (card && enemy && enemy.hp > 0) tryPlay(card, enemy);
  });
  on('#end-turn', () => { S.selectedCard = null; S.targeting = false; endTurn(S); render(); });
  on('[data-potion]', (e) => usePotion(Number(e.currentTarget.dataset.potion)));
  on('[data-reward]', (e) => {
    const card = S.rewardCards.find((c) => c.uid === e.currentTarget.dataset.reward);
    if (card) { S.deck.push(card); sfx.coin(); }
    S.rewardCards = []; S.phase = 'map'; render();
  });
  on('#skip-reward', () => { S.rewardCards = []; S.phase = 'map'; render(); });
  on('#rest-heal', () => { heal(S, Math.round(S.maxHp * 0.3)); S.phase = 'map'; render(); });
  on('#rest-upgrade', () => {
    const list = document.getElementById('upgrade-list');
    list.innerHTML = '<p class="sub">Pick a card to upgrade (+):</p><div id="deck-grid">' +
      S.deck.filter((c) => !c.upgraded).map((c) => cardHtml(c)).join('') + '</div>';
    list.querySelectorAll('.card').forEach((el) => el.addEventListener('click', () => {
      const idx = S.deck.findIndex((c) => c.uid === el.dataset.card);
      if (idx >= 0) S.deck[idx] = makeCard(S.deck[idx].id, true);
      S.phase = 'map'; render();
    }));
  });
  on('[data-buy-card]', (e) => {
    const item = S.shopCards[Number(e.currentTarget.dataset.buyCard)];
    if (item && !item.sold && S.gold >= item.price) {
      S.gold -= item.price; item.sold = true; S.deck.push(item.card); sfx.coin(); render();
    }
  });
  on('#buy-relic', () => {
    if (S.shopRelic && S.gold >= 150) {
      S.gold -= 150; S.relics.push(S.shopRelic);
      if (S.shopRelic === 'heartwood') { S.maxHp += 12; heal(S, 12); }
      S.shopRelic = null; sfx.coin(); render();
    }
  });
  on('#shop-remove', () => {
    const list = document.getElementById('remove-list');
    list.innerHTML = '<p class="sub">Pick a card to prune forever:</p><div id="deck-grid">' +
      S.deck.map((c) => cardHtml(c)).join('') + '</div>';
    list.querySelectorAll('.card').forEach((el) => el.addEventListener('click', () => {
      S.deck = S.deck.filter((c) => c.uid !== el.dataset.card);
      S.gold -= 75; S.phase = 'map'; render();
    }));
  });
  on('#shop-leave', () => { S.phase = 'map'; render(); });
  on('[data-event]', (e) => applyEvent(Number(e.currentTarget.dataset.event)));
}
function usePotion(i) {
  const id = S.potions[i];
  if (!id) return;
  if (id === 'tonic') heal(S, 12);
  if (id === 'bomb' && S.phase === 'combat') S.combat.enemies.filter((x) => x.hp > 0).forEach((x) => applyPollen(S, x, 5));
  if (id === 'elixir' && S.phase === 'combat') S.combat.energy += 2;
  S.potions.splice(i, 1); sfx.play(); render();
}
function applyEvent(i) {
  const fx = S.currentEvent.choices[i].fx;
  if (fx.gold) S.gold = Math.max(0, S.gold + fx.gold);
  if (fx.heal) heal(S, fx.heal);
  if (fx.relic) gainRandomRelic();
  if (fx.rareCard) S.deck.push(randomCard('rare'));
  if (fx.potion && S.potions.length < 3) S.potions.push(S.rng.pick(Object.keys(POTIONS)));
  if (fx.removeStarter) {
    const idx = S.deck.findIndex((c) => c.rarity === 'starter');
    if (idx >= 0) S.deck.splice(idx, 1);
  }
  if (fx.upgradeRandom) {
    const pool = S.deck.map((c, j) => [c, j]).filter(([c]) => !c.upgraded);
    if (pool.length) { const [c, j] = S.rng.pick(pool); S.deck[j] = makeCard(c.id, true); }
  }
  if (fx.fight) { startCombat(S, 'battle'); render(); return; }
  S.phase = 'map'; render();
}
document.addEventListener('keydown', (e) => {
  if (S.phase !== 'combat') {
    if (e.key === 'Enter' && S.phase === 'title') { S.phase = 'map'; render(); }
    return;
  }
  if (e.key === 'e' || e.key === 'E' || e.key === ' ') {
    e.preventDefault(); S.selectedCard = null; S.targeting = false; endTurn(S); render();
  }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= S.combat.hand.length) tryPlay(S.combat.hand[n - 1], null);
  if (e.key === 'Escape') { S.selectedCard = null; S.targeting = false; S.showDeck = false; render(); }
});
if (shot) stageShot(S, shot, { enterNode, finishRewardSetup });
render();
// Petal drift backdrop.
const canvas = document.getElementById('petals');
if (canvas) {
  const ctx = canvas.getContext('2d');
  const petals = Array.from({ length: 42 }, () => ({
    x: Math.random(), y: Math.random(), s: 3 + Math.random() * 6,
    v: 0.0006 + Math.random() * 0.0012, sway: Math.random() * 6.28,
  }));
  const tick = (t) => {
    canvas.width = innerWidth; canvas.height = innerHeight;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (const p of petals) {
      p.y += p.v; p.sway += 0.01;
      if (p.y > 1.05) { p.y = -0.05; p.x = Math.random(); }
      const x = (p.x + Math.sin(p.sway) * 0.012) * canvas.width;
      ctx.save(); ctx.translate(x, p.y * canvas.height); ctx.rotate(p.sway);
      ctx.fillStyle = 'rgba(255,183,213,0.55)';
      ctx.beginPath(); ctx.ellipse(0, 0, p.s, p.s * 0.55, 0, 0, 6.29); ctx.fill(); ctx.restore();
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
