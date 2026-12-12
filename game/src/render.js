// Rendering: DOM cards and beasts, big and legible at a glance. The combat
// screen always shows deck, hand, Sun energy, enemy intents and the orchard
// map strip together — the whole game in one frame.
import { cardText } from './cards.js';
import { intentLabel } from './enemies.js';
import { RELICS, POTIONS } from './relics.js';
import { NODE_ART, NODE_NAME, reachableFrom } from './orchard-map.js';

export const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
export function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div><span>${hp} / ${max}</span></div>`;
}
export function cardHtml(c, opts = {}) {
  const playable = opts.playable !== false;
  const rarity = c.rarity || 'common';
  return `<div class="card rarity-${rarity} ${playable ? 'playable' : 'unplayable'} ${opts.selected ? 'selected' : ''} ${opts.big ? 'big' : ''}"
    data-card="${c.uid}" title="${esc(c.name)}">
    <div class="card-cost" title="Sun cost">${c.cost}</div>
    <div class="card-name">${esc(c.name)}</div>
    <div class="card-art">${c.art}</div>
    <div class="card-type">${c.type} · ${rarity}</div>
    <div class="card-text">${esc(cardText(c))}</div>
  </div>`;
}
export function topBar(S) {
  const relics = S.relics.map((id) => `<span class="relic" title="${esc(RELICS[id].name)}: ${esc(RELICS[id].text)}">${RELICS[id].art}</span>`).join('');
  const potions = S.potions.map((id, i) =>
    `<button class="potion" data-potion="${i}" title="${esc(POTIONS[id].name)}: ${esc(POTIONS[id].text)}">${POTIONS[id].art}</button>`).join('');
  return `<header id="topbar">
    <div class="brand">🌳 THE CLOCKWORK ORCHARD</div>
    <div class="stat" title="Health">❤️ ${S.hp}/${S.maxHp}</div>
    <div class="stat" title="Gold">🪙 ${S.gold}</div>
    <div class="stat" title="Orchard row">🗺️ Row ${S.floor}/15</div>
    <button class="stat btn" id="deck-btn" title="View your deck">🃏 Deck ${S.deck.length}</button>
    <div class="relics">${relics}</div><div class="potions">${potions}</div>
  </header>`;
}
export function mapStrip(S) {
  // Vertical mini-map: the road ahead, boss at the top, you are here.
  const rows = S.map.slice().reverse().map((row) => {
    const cells = row.map((n) => {
      if (n.kind === 'none') return '<span class="mini none"></span>';
      const here = S.current === n;
      const reach = reachableFrom(S.map, S.current).includes(n);
      return `<span class="mini ${n.kind} ${here ? 'here' : ''} ${n.visited ? 'visited' : ''} ${reach ? 'reach' : ''}"
        title="Row ${n.row + 1}: ${NODE_NAME[n.kind]}">${here ? '🧑‍🌾' : NODE_ART[n.kind]}</span>`;
    }).join('');
    return `<div class="mini-row">${cells}</div>`;
  }).join('');
  return `<aside id="mapstrip"><div class="mapstrip-title">🗺️ ORCHARD MAP</div>
    <div class="mapstrip-boss">🌳 HEART TREE</div>${rows}
    <div class="mapstrip-foot">🌱 gate → boss</div></aside>`;
}
export function enemyHtml(S, e) {
  const C = S.combat;
  const dead = e.hp <= 0;
  const floaters = C.floaters.filter((f) => f.target === e.uid && Date.now() - f.born < 1600)
    .map((f) => `<div class="floater ${f.cls}">${esc(f.text)}</div>`).join('');
  const status = [
    e.block ? `<span class="chip block">🛡️ ${e.block}</span>` : '',
    e.pollen ? `<span class="chip pollen">🌼 Pollen ${e.pollen}/5</span>` : '',
    e.strength ? `<span class="chip str">💪 +${e.strength}</span>` : '',
    e.weak ? `<span class="chip weak">🍂 -${e.weak}</span>` : '',
  ].join('');
  return `<div class="enemy ${e.boss ? 'boss' : ''} ${e.elite ? 'elite' : ''} ${dead ? 'dead' : ''} ${S.targeting ? 'targetable' : ''}"
      data-enemy="${e.uid}">
    ${dead ? '' : `<div class="intent intent-${e.intent?.kind}" title="What it will do next turn">${esc(intentLabel(e))}</div>`}
    <div class="enemy-art">${dead ? '⚙️' : e.art}<span class="gear">⚙️</span></div>
    <div class="enemy-name">${esc(e.name)}</div>
    ${hpBar(Math.max(0, e.hp), e.maxHp, 'enemy-hp')}
    <div class="chips">${status}</div>${floaters}
  </div>`;
}
export function combatHtml(S) {
  const C = S.combat;
  const enemies = C.enemies.map((e) => enemyHtml(S, e)).join('');
  const hand = C.hand.map((c, i) => {
    const rot = (i - (C.hand.length - 1) / 2) * 3;
    return `<div class="hand-slot" style="transform:rotate(${rot}deg) translateY(${Math.abs(rot) * 1.6}px)">
      ${cardHtml(c, { playable: C.energy >= c.cost, selected: S.selectedCard === c.uid })}</div>`;
  }).join('');
  const playerFloaters = C.floaters.filter((f) => f.target === 'player' && Date.now() - f.born < 1600)
    .map((f) => `<div class="floater ${f.cls}">${esc(f.text)}</div>`).join('');
  const powers = C.powers.map((p) => `<span class="chip power">✨ ${p}</span>`).join('');
  return `<main id="combat">
    ${mapStrip(S)}
    <section id="arena"><div class="orchard-bg">🌳🌸🌳🍎🌳🌸🌳</div>
      <div id="enemies">${enemies}</div>
      <div id="player-row">
        <div id="player">
          <div class="player-art">🧑‍🌾</div>
          <div class="enemy-name">The Gardener-Knight</div>
          ${hpBar(S.hp, S.maxHp)}
          <div class="chips">
            ${C.block ? `<span class="chip block">🛡️ Block ${C.block}</span>` : ''}
            ${C.thorn ? `<span class="chip thorn">🌵 Thorn ${C.thorn}</span>` : ''}
            ${C.doubleNext ? '<span class="chip power">🌙 Next attack ×2</span>' : ''}${powers}
          </div>${playerFloaters}
        </div>
        <div id="combat-log">${esc(C.log || '')}<div class="turn-label">Turn ${C.turn} · ${C.kind === 'boss' ? 'BOSS FIGHT' : C.kind === 'elite' ? 'ELITE FIGHT' : 'Battle'} — click a card, then a target. Keys 1-9 play, E ends turn.</div></div>
      </div>
      <div id="hand-row">
        <div id="piles">
          <div class="pile" title="Draw pile">🃏<b>${C.drawPile.length}</b><small>draw</small></div>
          <div class="pile" title="Discard pile">♻️<b>${C.discard.length}</b><small>discard</small></div>
          <div class="pile" title="Exhausted (gone this fight)">🍂<b>${C.exhausted.length}</b><small>exhaust</small></div>
        </div>
        <div id="energy" title="Sun energy: refills every turn"><div class="sun">☀️</div><b>${C.energy}/${C.maxEnergy}</b><small>SUN</small></div>
        <div id="hand">${hand || '<div class="empty-hand">No cards — end your turn</div>'}</div>
        <button id="end-turn">END<br>TURN ➤</button>
      </div>
    </section>
  </main>`;
}
export function fullMapHtml(S) {
  const reach = reachableFrom(S.map, S.current);
  const rows = S.map.slice().reverse().map((row) => {
    const cells = row.map((n) => {
      if (n.kind === 'none') return '<span class="node none"></span>';
      const can = reach.includes(n);
      return `<button class="node ${n.kind} ${can ? 'reach' : ''} ${n.visited ? 'visited' : ''} ${S.current === n ? 'here' : ''}"
        data-node="${n.row},${n.col}" ${can ? '' : 'disabled'} title="Row ${n.row + 1}: ${NODE_NAME[n.kind]}">
        <span class="node-art">${S.current === n ? '🧑‍🌾' : NODE_ART[n.kind]}</span>
        <small>${NODE_NAME[n.kind]}</small></button>`;
    }).join('');
    return `<div class="map-row"><span class="row-num">${row[0].row + 1}</span>${cells}</div>`;
  }).join('');
  return `<main id="mapscreen"><h1>🗺️ Choose your row through the orchard</h1>
    <p class="sub">15 rows to the <b>🌳 Heart Tree</b>. ⚔️ battle · 👹 elite (relic!) · 🔥 rest · 🛒 shop · ❓ event. The glowing rooms are reachable.</p>
    <div id="fullmap">${rows}</div></main>`;
}
