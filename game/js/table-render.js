// table-render.js — draws the whole table from engine state: both hands face-up,
// the intent banner, HP bars, energy pips, chain meter, relics and end screens.
import { SUITS, cardEffectText, countersIntent, suitThatCounters } from './cards-data.js';
import { canPlayCard, effectiveCost } from './duel-engine.js';
import { animateDeal } from './animations.js';

const $ = (id) => document.getElementById(id);
export function showScreen(name) {
  for (const id of ['title-screen', 'table-screen', 'draft-screen', 'end-screen'])
    $(id).classList.toggle('hidden', id !== name);
}
export function buildCardElement(card, { small = false, playable = false, counterReady = false, intentCard = false, onPlay = null } = {}) {
  const suit = SUITS[card.suit];
  const el = document.createElement(playable ? 'button' : 'div');
  el.className = `card${small ? ' small' : ''}${counterReady ? ' counter-ready' : ''}${intentCard ? ' intent-card' : ''}`;
  el.style.setProperty('--suit', suit.color);
  el.innerHTML =
    `<span class="cost" title="Energy cost">${card.cost}</span>` +
    `<span class="shape" aria-hidden="true">${suit.shape}</span>` +
    `<div class="power">${card.power}</div>` +
    `<div class="name">${card.name}</div>` +
    `<span class="suitline">${suit.shape} ${suit.name}</span>` +
    `<div class="effect">${cardEffectText(card)}</div>` +
    `<div class="counter-tag">counters ${SUITS[suit.beats].shape} ${SUITS[suit.beats].name}</div>`;
  if (playable && onPlay) el.addEventListener('click', onPlay);
  return el;
}
export function renderTitleFan(sampleCards) {
  const fan = $('title-fan');
  fan.innerHTML = '';
  sampleCards.forEach((card, i) => {
    const el = buildCardElement(card, { small: true });
    el.style.setProperty('--tilt', `${(i - 1.5) * 5}deg`);
    el.style.width = '138px'; el.style.height = '192px';
    fan.appendChild(el);
  });
  animateDeal([...fan.children]);
}
export function renderTable(state, onPlayCard, { dealAnimation = false } = {}) {
  showScreen('table-screen');
  $('boss-face').textContent = state.warden.face;
  $('boss-name').textContent = state.warden.name;
  $('boss-hp-fill').style.width = `${(state.warden.hp / state.warden.maxHp) * 100}%`;
  $('boss-hp-text').textContent = `HP ${state.warden.hp} / ${state.warden.maxHp}`;
  $('intent-text').textContent = state.intent.label;
  $('intent-hint').textContent = state.intent.hint;
  $('intent-banner').style.borderColor = SUITS[suitThatCounters(state.intent.suit)].color;
  $('wave-label').textContent = state.mode === 'endless'
    ? `DUEL ${state.duelIndex + 1} · ENDLESS` : `DUEL ${state.duelIndex + 1} / 3 · ${state.difficulty.toUpperCase()}`;
  $('score-text').textContent = `SCORE ${state.score}`;
  $('deck-text').textContent = `DECK ${state.deck.length} · DISCARD ${state.discard.length} · TURN ${state.turn}`;
  const opp = $('opponent-hand'); opp.innerHTML = '';
  state.wardenHand.forEach((card) => {
    const el = buildCardElement(card, { small: true, intentCard: !!card.isIntent });
    if (card.isIntent) el.title = 'This is the telegraphed intent';
    opp.appendChild(el);
  });
  if (dealAnimation) animateDeal([...opp.children]);
  $('relic-chips').innerHTML = state.relics.length
    ? state.relics.map((r) => `<div class="relic-chip">${r.icon} ${r.name}</div>`).join('')
    : '<div class="relic-chip">none yet — win a duel</div>';
  const played = $('played-cards'); played.innerHTML = '';
  for (const p of state.played.slice(-3)) {
    const suit = SUITS[p.suit];
    const mini = document.createElement('div');
    mini.className = 'mini-played';
    mini.style.setProperty('--suit', suit.color);
    mini.innerHTML = `<b>${suit.shape} ${p.power}</b><span>${p.name}${p.isCounter ? ' ★COUNTER' : ''}${p.dealt ? ` · ${p.dealt} dmg` : ''}</span>`;
    played.appendChild(mini);
  }
  if (!state.played.length) played.innerHTML = '<div class="mini-played"><span>play a card —<br>same suit chains</span></div>';
  $('battle-log').textContent = state.log;
  $('chain-text').textContent = `×${state.chain}`;
  $('chain-pips').textContent = '●'.repeat(state.chain) + '○'.repeat(Math.max(0, 5 - state.chain));
  $('chain-hint').textContent = state.chainSuit
    ? `keep playing ${SUITS[state.chainSuit].shape} ${SUITS[state.chainSuit].name} to grow it`
    : 'same suit in a row grows the chain';
  $('player-hp-text').textContent = `${state.player.hp} / ${state.player.maxHp}`;
  $('player-hp-fill').style.width = `${(state.player.hp / state.player.maxHp) * 100}%`;
  $('block-text').textContent = state.player.block;
  $('energy-pips').textContent = '⬢'.repeat(state.energy) + '⬡'.repeat(Math.max(0, state.maxEnergy - state.energy));
  const hand = $('player-hand'); hand.innerHTML = '';
  state.hand.forEach((card, i) => {
    const el = buildCardElement(card, { playable: true,
      counterReady: countersIntent(card.suit, state.intent.suit),
      onPlay: () => onPlayCard(i) });
    el.disabled = !canPlayCard(state, card);
    el.title = `Key ${i + 1} · costs ${effectiveCost(state, card)} energy`;
    hand.appendChild(el);
  });
  if (dealAnimation) animateDeal([...hand.children]);
}
export function renderDraft(state, onDraft) {
  showScreen('draft-screen');
  const box = $('draft-choices'); box.innerHTML = '';
  state.draftChoices.forEach((relic, i) => {
    const btn = document.createElement('button');
    btn.className = 'relic-card';
    btn.innerHTML = `<div class="ricon">${relic.icon}</div><h3>${relic.name}</h3><p>${relic.text}</p>` +
      `<div class="rkey">press ${i + 1} or click</div>`;
    btn.addEventListener('click', () => onDraft(i));
    box.appendChild(btn);
  });
  animateDeal([...box.children]);
}
export function renderEndScreen(state, won) {
  showScreen('end-screen');
  const screen = $('end-screen');
  screen.classList.toggle('lost', !won);
  $('end-icon').textContent = won ? '☀' : '☾';
  $('end-title').textContent = won ? 'THE LIGHT HOLDS' : 'THE LANTERN GOES DARK';
  $('end-subtitle').textContent = won
    ? 'All three Wardens scattered. The harbour sleeps safe tonight.'
    : `${state.warden ? state.warden.name : 'The storm'} snuffed your light on duel ${state.duelIndex + 1}. Read the intent, counter the suit, try again.`;
  $('end-stats').innerHTML =
    `<div><b>${state.score}</b><span>FINAL SCORE</span></div>` +
    `<div><b>★ ${state.countersLanded}</b><span>COUNTERS LANDED</span></div>` +
    `<div><b>×${state.bestChain}</b><span>BEST CHAIN</span></div>` +
    `<div><b>${state.relics.length}</b><span>RELICS DRAFTED</span></div>`;
}
