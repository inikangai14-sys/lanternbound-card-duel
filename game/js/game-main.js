// game-main.js — bootstrap and input: mouse clicks, keys 1-5, Space to end the turn.
// Also holds the four deterministic screenshot states (?shot=cover|title|win|loss),
// each one a real state the engine itself can reach, rendered by the same code path.
import { CARD_POOL, RELICS } from './cards-data.js';
import { createRun, startDuel, playCard, endPlayerTurn, draftRelic } from './duel-engine.js';
import { showScreen, renderTitleFan, renderTable, renderDraft, renderEndScreen } from './table-render.js';
import { animateSnap, animateShake, floatDamageText, launchWinFlourish, pulseIntentBanner } from './animations.js';
import * as sfx from './sound-effects.js';

let state = createRun({ seed: 20261218 });
let chosenMode = 'story';
let chosenDifficulty = 'storm';
const byName = (name) => ({ ...CARD_POOL.find((c) => c.name === name) });

function refresh(dealAnimation = false) {
  if (state.phase === 'duel') renderTable(state, handlePlayCard, { dealAnimation });
  else if (state.phase === 'draft') renderDraft(state, handleDraft);
  else if (state.phase === 'won') { renderEndScreen(state, true); launchWinFlourish(document.getElementById('end-flourish')); }
  else if (state.phase === 'lost') renderEndScreen(state, false);
  else showScreen('title-screen');
}
function handlePlayCard(index) {
  const result = playCard(state, index);
  if (!result.ok) { sfx.playHurtSound(); return; }
  sfx.playCardSound();
  if (result.isCounter) sfx.playCounterBell();
  if (result.card.kind === 'guard') sfx.playGuardSound();
  refresh();
  animateSnap(document.querySelector('#played-cards .mini-played:last-child'));
  if (result.dealt) floatDamageText(document.getElementById('boss-bar'),
    `${result.isCounter ? '★ ' : ''}-${result.dealt}`, result.isCounter ? '#ffd76a' : '#ffffff');
  if (state.phase === 'draft') sfx.playDraftChime();
  if (state.phase === 'won') sfx.playWinFlourish();
}
function handleEndTurn() {
  if (state.phase !== 'duel') return;
  const result = endPlayerTurn(state);
  if (result.taken > 0) { sfx.playHurtSound(); animateShake(document.getElementById('player-bar')); }
  else sfx.playGuardSound();
  if (state.phase === 'lost') { sfx.playLossTone(); refresh(); return; }
  refresh(true);
  pulseIntentBanner();
  state.hand.forEach((_, i) => sfx.playDealSound(i));
}
function handleDraft(index) {
  const result = draftRelic(state, index);
  if (!result.ok) return;
  sfx.playDraftChime();
  refresh(true);
}
function startRun() {
  state = createRun({ mode: chosenMode, difficulty: chosenDifficulty, seed: Date.now() % 2147483647 });
  startDuel(state);
  sfx.playClickSound();
  refresh(true);
  state.hand.forEach((_, i) => sfx.playDealSound(i));
}
function wireTitleButtons() {
  document.querySelectorAll('.mode-btn').forEach((btn) => btn.addEventListener('click', () => {
    chosenMode = btn.dataset.mode;
    document.querySelectorAll('.mode-btn').forEach((b) => b.classList.toggle('selected', b === btn));
    sfx.playClickSound();
  }));
  document.querySelectorAll('.diff-btn').forEach((btn) => btn.addEventListener('click', () => {
    chosenDifficulty = btn.dataset.diff;
    document.querySelectorAll('.diff-btn').forEach((b) => b.classList.toggle('selected', b === btn));
    sfx.playClickSound();
  }));
  document.getElementById('start-btn').addEventListener('click', startRun);
  document.getElementById('again-btn').addEventListener('click', () => { showScreen('title-screen'); state.phase = 'title'; });
  document.getElementById('end-turn-btn').addEventListener('click', handleEndTurn);
}
function wireKeyboard() {
  document.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (key === 'm') { sfx.toggleMute(); return; }
    if (state.phase === 'title' && (key === 'enter' || key === ' ')) { event.preventDefault(); startRun(); return; }
    if ((state.phase === 'won' || state.phase === 'lost') && key === 'enter') {
      state.phase = 'title'; showScreen('title-screen'); return;
    }
    if (state.phase === 'draft' && ['1', '2', '3'].includes(key)) { handleDraft(Number(key) - 1); return; }
    if (state.phase !== 'duel') return;
    if (key === ' ') { event.preventDefault(); handleEndTurn(); }
    else if (['1', '2', '3', '4', '5', '6'].includes(key)) handlePlayCard(Number(key) - 1);
  });
}

// A rich mid-duel moment for the cover, exactly reachable in a normal run:
// duel 3 of 3 (so two relics drafted, one after each won duel), turn 2, chain ×3
// lit, a counter card glowing against a big telegraphed Gale intent. Every number
// is one the engine itself produces: Gale Sails draws 6, three Ember plays plus
// Kindle's draw leave 4 in hand (deck 16 + discard 9 + hand 4 = the 29-card deck),
// counter damage includes Brass Lens (+3), energy is 3 − 1 − 1 − 0 + 1 (Kindle).
function stageCoverState() {
  state = createRun({ mode: 'story', difficulty: 'storm', seed: 777 });
  state.duelIndex = 2;
  state.relics = [RELICS[0], RELICS[3]]; // Brass Lens, Gale Sails
  startDuel(state);
  state.warden.hp = 18; state.player.hp = 19; state.player.block = 6;
  state.score = 1920; state.turn = 2; state.energy = 2; state.chain = 3; state.chainSuit = 'ember';
  state.countersLanded = 8; state.bestChain = 3;
  state.intent = { suit: 'gale', power: 11, kind: 'strike',
    label: '◆ GALE · STRIKE 11', hint: 'Play ▲ EMBER to counter — half blocked, +4 dmg' };
  state.wardenHand = [
    { name: 'Howling Cut', suit: 'gale', cost: 2, power: 11, kind: 'strike', extra: '← the intent', isIntent: true },
    { name: 'Drowning Bell', suit: 'tide', cost: 3, power: 12, kind: 'strike', extra: 'may come next' },
    { name: 'Granite Verdict', suit: 'stone', cost: 2, power: 10, kind: 'strike', extra: 'may come next' },
    { name: 'Storm Shear', suit: 'gale', cost: 1, power: 6, kind: 'strike', extra: 'may come next' },
  ];
  state.hand = [byName('Flare Uppercut'), byName('Bulwark'),
    byName('Riptide Coil'), byName('Cyclone Waltz')];
  state.played = [
    { ...byName('Cinder Jab'), dealt: 12, isCounter: true, chain: 1 },
    { ...byName('Ember Aegis'), dealt: 9, isCounter: true, chain: 2 },
    { ...byName('Kindle'), dealt: 7, isCounter: true, chain: 3 },
  ];
  state.log = '★ COUNTER! Kindle breaks the GALE intent for 7 · Chain ×3';
  state.deck = state.deck.slice(0, 16);
  state.discard = ['Tide Lash', 'Gale Slash', 'Stone Fist', 'Zephyr Veil', 'Lantern Oil',
    'Cinder Jab', 'Ember Aegis', 'Kindle', 'Second Wind'].map(byName);
  refresh(false);
}
function stageEndState(won) {
  state = createRun({ mode: 'story', difficulty: 'storm', seed: 4242 });
  state.duelIndex = won ? 2 : 1;
  // Reachable relic counts: two drafted by duel 3, only one by duel 2.
  state.relics = won ? [RELICS[0], RELICS[3]] : [RELICS[0]];
  startDuel(state);
  state.score = won ? 4120 : 1180;
  state.countersLanded = won ? 11 : 6;
  state.bestChain = won ? 5 : 3;
  state.phase = won ? 'won' : 'lost';
  refresh(false);
}
function boot() {
  wireTitleButtons();
  wireKeyboard();
  renderTitleFan([byName('Phoenix Arc'), byName('Leviathan Rise'), byName('Skyfall Talon'), byName('Mountain Falls')]);
  const shot = new URLSearchParams(location.search).get('shot');
  if (shot === 'cover') stageCoverState();
  else if (shot === 'win') stageEndState(true);
  else if (shot === 'loss') stageEndState(false);
  else showScreen('title-screen');
  window.__lanternbound = { getState: () => state, playCard: handlePlayCard,
    endTurn: handleEndTurn, startRun, draft: handleDraft };
}
boot();
