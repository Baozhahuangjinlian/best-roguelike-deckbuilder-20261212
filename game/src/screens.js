// Non-combat screens: title, card reward, rest, shop, event, deck, endings.
import { cardHtml, esc } from './render.js';
import { RELICS, POTIONS } from './relics.js';

export function titleHtml(S) {
  return `<main id="title">
    <div class="title-art">🌳⚙️🌸</div>
    <h1>THE CLOCKWORK<br>ORCHARD</h1>
    <p class="tagline">A roguelike deckbuilder. You are the Gardener-Knight: build a deck of
    seeds and tools, read the clockwork beasts' <b>intents</b>, spend your <b>☀️ Sun</b>,
    and prune your way through 15 rows to the <b>Heart Tree</b>.</p>
    <div class="howto">
      <span>🃏 <b>Deck & hand</b> — draw 5, play with Sun</span>
      <span>⚔️ <b>Intents</b> — enemies show their next move</span>
      <span>🌼 <b>Pollen</b> bursts at 5 · 🌵 <b>Thorn</b> bites back · 🌸 <b>Bloom</b> grows in hand</span>
      <span>🗺️ <b>Map</b> — battle, elite, rest, shop, event… then the boss</span>
    </div>
    <button id="start-run" class="big-btn">🌱 Start the run</button>
    <p class="sub">Mouse: click a card, click a target. Keys 1–9 play cards, E ends turn. Seed ${S.seed}.</p>
  </main>`;
}
export function rewardHtml(S) {
  const cards = S.rewardCards.map((c) => `<div class="reward-card" data-reward="${c.uid}">${cardHtml(c, { big: true })}</div>`).join('');
  return `<main id="reward"><h1>🏆 The row is quiet. +${S.pendingGold} 🪙</h1>
    <p class="sub">${S.rewardRelic ? `Elite spoils: <b>${RELICS[S.rewardRelic].art} ${esc(RELICS[S.rewardRelic].name)}</b> — ${esc(RELICS[S.rewardRelic].text)}<br>` : ''}
    Choose <b>1 card</b> to graft into your deck (${S.deck.length} cards), or skip.</p>
    <div id="reward-cards">${cards}</div>
    <button id="skip-reward" class="big-btn secondary">Skip — keep the deck lean</button></main>`;
}
export function restHtml(S) {
  return `<main id="rest"><h1>🔥 A quiet clearing</h1>
    <p class="sub">Birdsong, real birds. Choose one:</p>
    <div class="choice-row">
      <button class="choice" id="rest-heal">🍎<b>Rest</b><span>Heal 30% (${Math.round(S.maxHp * 0.3)} HP)</span></button>
      <button class="choice" id="rest-upgrade">🔨<b>Sharpen</b><span>Upgrade a card in your deck</span></button>
    </div><div id="upgrade-list"></div></main>`;
}
export function shopHtml(S) {
  const cards = S.shopCards.map((item, i) =>
    `<div class="shop-item">${cardHtml(item.card, { playable: S.gold >= item.price })}
     <button class="buy" data-buy-card="${i}" ${S.gold >= item.price && !item.sold ? '' : 'disabled'}>${item.sold ? 'SOLD' : `🪙 ${item.price}`}</button></div>`).join('');
  const relic = S.shopRelic ? `<div class="shop-item relic-item"><div class="shop-art">${RELICS[S.shopRelic].art}</div>
    <b>${esc(RELICS[S.shopRelic].name)}</b><span>${esc(RELICS[S.shopRelic].text)}</span>
    <button class="buy" id="buy-relic" ${S.gold >= 150 ? '' : 'disabled'}>🪙 150</button></div>` : '';
  return `<main id="shop"><h1>🛒 The Travelling Seed Cart</h1>
    <p class="sub">You have 🪙 ${S.gold}. Cards, a relic, or pay 🪙 75 to prune a card from your deck.</p>
    <div id="shop-cards">${cards}${relic}</div>
    <div class="choice-row">
      <button class="choice small" id="shop-remove" ${S.gold >= 75 ? '' : 'disabled'}>✂️<b>Prune a card</b><span>🪙 75 — remove one card</span></button>
      <button class="choice small" id="shop-leave">🚪<b>Leave</b><span>Back to the map</span></button>
    </div><div id="remove-list"></div></main>`;
}
export function eventHtml(S) {
  const ev = S.currentEvent;
  const choices = ev.choices.map((ch, i) =>
    `<button class="choice wide" data-event="${i}">${esc(ch.label)}</button>`).join('');
  return `<main id="event"><div class="title-art">${ev.art}</div><h1>${esc(ev.title)}</h1>
    <p class="tagline">${esc(ev.text)}</p><div class="choice-col">${choices}</div>
    <p class="sub" id="event-result">${esc(S.eventResult || '')}</p></main>`;
}
export function deckHtml(S) {
  const cards = S.deck.map((c) => cardHtml(c, { playable: true })).join('');
  return `<div id="deck-overlay"><h1>🃏 Your deck (${S.deck.length} cards)</h1>
    <div id="deck-grid">${cards}</div>
    <button id="close-deck" class="big-btn">Close</button></div>`;
}
export function endHtml(S) {
  const won = S.phase === 'victory';
  return `<main id="ending"><div class="title-art">${won ? '🌸🌳🌸' : '⚙️🍂⚙️'}</div>
    <h1>${won ? 'THE ORCHARD BLOOMS AGAIN!' : 'THE GARDENER FALLS…'}</h1>
    <p class="tagline">${won
      ? 'The Heart Tree winds down into a gentle sleep, and real petals — not brass ones — drift over the rows.'
      : `The clockwork rows close over you at row ${S.floor}. The seeds you planted remain.`}</p>
    <div class="howto">
      <span>🗺️ Rows reached: <b>${S.floor}/15</b></span>
      <span>🃏 Final deck: <b>${S.deck.length} cards</b></span>
      <span>✨ Relics: <b>${S.relics.length}</b></span>
      <span>🪙 Gold: <b>${S.gold}</b></span>
    </div>
    <button id="again" class="big-btn">🌱 New run (new seed)</button></main>`;
}
export function potionLabel(id) { return `${POTIONS[id].art} ${POTIONS[id].name}`; }
