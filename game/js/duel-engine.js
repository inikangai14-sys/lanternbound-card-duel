// duel-engine.js — pure rules for Lanternbound: turns, energy, chain, counters, draft.
// No DOM here; table-render.js draws whatever this state says, game-main.js wires input.
import { SUITS, CARD_POOL, RELICS, WARDENS, DIFFICULTIES, buildPlayerDeck, shuffleDeck, countersIntent } from './cards-data.js';
import { chooseWardenIntent, dealWardenHand } from './opponent-ai.js';

export function seededRandom(seed) {
  let s = seed >>> 0 || 1;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}
export function createRun({ mode = 'story', difficulty = 'storm', seed = Date.now() } = {}) {
  const diff = DIFFICULTIES[difficulty];
  return { mode, difficulty, random: seededRandom(seed), duelIndex: 0, score: 0,
    player: { hp: diff.playerHp, maxHp: diff.playerHp, block: 0 },
    relics: [], deck: [], discard: [], hand: [], played: [], chain: 1, chainSuit: null,
    energy: 3, maxEnergy: 3, turn: 1, counteredThisTurn: false, turnsWithoutCounter: 0,
    wardenWeakened: 0, lastPlayedSuit: null, countersLanded: 0, bestChain: 1, cardsPlayed: 0,
    phase: 'title', log: 'Your move, Keeper.', draftChoices: [], warden: null, intent: null, wardenHand: [] };
}
export function hasRelic(state, id) { return state.relics.some((r) => r.id === id); }

export function startDuel(state) {
  const base = WARDENS[Math.min(state.duelIndex, WARDENS.length - 1)];
  const diff = DIFFICULTIES[state.difficulty];
  const endlessScale = state.mode === 'endless' ? 1 + Math.max(0, state.duelIndex - 2) * 0.22 : 1;
  const hp = Math.round(base.hp * diff.hpScale * endlessScale);
  state.warden = { ...base, hp, maxHp: hp,
    hit: base.hit + diff.hitBonus + (state.mode === 'endless' ? Math.max(0, state.duelIndex - 2) : 0) };
  if (hasRelic(state, 'tide-heart')) healPlayer(state, 4);
  state.deck = buildPlayerDeck(state.random);
  state.discard = []; state.played = []; state.turn = 1;
  state.turnsWithoutCounter = 0; state.wardenWeakened = 0;
  state.phase = 'duel';
  state.log = `${state.warden.name}: “${state.warden.taunt}”`;
  beginPlayerTurn(state, true);
  return state;
}
export function beginPlayerTurn(state, first = false) {
  state.discard.push(...state.hand); state.hand = [];
  state.maxEnergy = 3 + (hasRelic(state, 'ember-core') ? 1 : 0);
  state.energy = state.maxEnergy;
  state.player.block = hasRelic(state, 'stone-anchor') ? 5 : 0;
  state.chain = 1; state.chainSuit = null; state.counteredThisTurn = false;
  state.firstCardFree = hasRelic(state, 'deep-oil');
  state.intent = chooseWardenIntent(state, state.random);
  state.wardenHand = dealWardenHand(state, state.random);
  drawCards(state, hasRelic(state, 'gale-sails') ? 6 : 5);
  if (!first) state.log = `Turn ${state.turn} — ${state.intent.hint}.`;
}
export function drawCards(state, count) {
  for (let i = 0; i < count; i++) {
    if (!state.deck.length) { state.deck = shuffleDeck(state.discard, state.random); state.discard = []; }
    if (state.deck.length) state.hand.push(state.deck.pop());
  }
}
export function effectiveCost(state, card) { return state.firstCardFree ? 0 : card.cost; }
export function canPlayCard(state, card) {
  return state.phase === 'duel' && effectiveCost(state, card) <= state.energy;
}
function healPlayer(state, amount) {
  state.player.hp = Math.min(state.player.maxHp, state.player.hp + amount);
}
function damageWarden(state, amount) {
  state.warden.hp = Math.max(0, state.warden.hp - amount);
  state.score += amount * 10 * (hasRelic(state, 'wardens-key') ? 2 : 1);
}

export function playCard(state, handIndex) {
  const card = state.hand[handIndex];
  if (!card || !canPlayCard(state, card)) return { ok: false, reason: 'not enough energy' };
  state.hand.splice(handIndex, 1);
  state.energy -= effectiveCost(state, card);
  state.firstCardFree = false;
  state.cardsPlayed++;
  // Chain: same suit as the previous play grows the multiplier; a new suit restarts it.
  if (state.chainSuit === card.suit) state.chain = Math.min(5, state.chain + 1);
  else { state.chain = 1; state.chainSuit = card.suit; }
  state.bestChain = Math.max(state.bestChain, state.chain);
  const chainBonus = (state.chain - 1) * (hasRelic(state, 'storm-bell') ? 2 : 1);
  const isCounter = countersIntent(card.suit, state.intent.suit);
  let dealt = 0;
  if (card.kind === 'strike') {
    dealt = card.power + chainBonus;
    if (card.name === 'Flare Uppercut' && state.chain >= 3) dealt += 2;
    if (card.name === 'Skyfall Talon' && state.warden.hp === state.warden.maxHp) dealt += 3;
    if (card.name === 'Cyclone Waltz') drawCards(state, 1);
    if (card.name === 'Quake Slam') state.wardenWeakened = 1;
    if (card.name === 'Riptide Coil') healPlayer(state, 3);
    if (card.name === 'Leviathan Rise') healPlayer(state, 4);
  } else if (card.kind === 'guard') {
    state.player.block += card.power;
    if (card.name === 'Ember Aegis') dealt += 2;
    if (card.name === 'Harbour Mist') healPlayer(state, 2);
  } else if (card.kind === 'mend') { healPlayer(state, card.power); drawCards(state, 1); }
  else if (card.kind === 'draw') drawCards(state, 2);
  else if (card.kind === 'surge') { state.energy += 1; drawCards(state, 1); }
  if (isCounter) {
    state.counteredThisTurn = true; state.countersLanded++;
    dealt += 4 + (hasRelic(state, 'brass-lens') ? 3 : 0) + (hasRelic(state, 'mirror-lamp') ? 4 : 0);
  }
  if (dealt > 0) damageWarden(state, dealt);
  state.lastPlayedSuit = card.suit;
  state.played.push({ ...card, dealt, isCounter, chain: state.chain });
  state.discard.push(card);
  state.log = isCounter
    ? `★ COUNTER! ${card.name} breaks the ${SUITS[state.intent.suit].name} intent${dealt ? ` for ${dealt}` : ''} · Chain ×${state.chain}`
    : `${card.name}${dealt ? ` hits for ${dealt}` : ''} · Chain ×${state.chain}`;
  if (state.warden.hp <= 0) return { ok: true, card, dealt, isCounter, duelWon: winDuel(state) };
  return { ok: true, card, dealt, isCounter };
}

export function endPlayerTurn(state) {
  if (state.phase !== 'duel') return { ok: false };
  let taken = 0;
  if (state.intent.kind === 'strike') {
    let hit = state.intent.power - (hasRelic(state, 'wardens-key') ? 2 : 0);
    if (state.counteredThisTurn) hit = Math.ceil(hit / 2);
    taken = Math.max(0, hit - state.player.block);
    state.player.hp = Math.max(0, state.player.hp - taken);
    state.log = state.counteredThisTurn
      ? `Countered! The ${SUITS[state.intent.suit].name} strike lands soft — you take ${taken}.`
      : `The ${SUITS[state.intent.suit].name} strike lands — you take ${taken}. Counter it next time!`;
  } else state.log = 'The Warden guarded. No strike this turn.';
  state.turnsWithoutCounter = state.counteredThisTurn ? 0 : state.turnsWithoutCounter + 1;
  if (state.wardenWeakened > 0) state.wardenWeakened--;
  if (state.player.hp <= 0) { state.phase = 'lost'; return { ok: true, taken, lost: true }; }
  state.turn++;
  beginPlayerTurn(state);
  return { ok: true, taken };
}

export function winDuel(state) {
  state.score += 250 + state.player.hp * 5;
  const lastStoryDuel = state.mode === 'story' && state.duelIndex >= WARDENS.length - 1;
  if (lastStoryDuel) { state.phase = 'won'; return 'run-won'; }
  state.phase = 'draft';
  const pool = RELICS.filter((r) => !state.relics.some((owned) => owned.id === r.id));
  state.draftChoices = shuffleDeck([...pool], state.random).slice(0, 3);
  return 'draft';
}
export function draftRelic(state, choiceIndex) {
  const relic = state.draftChoices[choiceIndex];
  if (!relic || state.phase !== 'draft') return { ok: false };
  state.relics.push(relic);
  if (relic.id === 'tide-heart') { state.player.maxHp += 6; healPlayer(state, 6); }
  state.duelIndex++;
  startDuel(state);
  state.log = `${relic.icon} ${relic.name} drafted! ${state.warden.name} rises…`;
  return { ok: true, relic };
}
export { CARD_POOL };
