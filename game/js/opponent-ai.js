// opponent-ai.js — the Warden thinks in the open: it picks an intent you can read.
// It favours its home suit, punishes a player who never counters by charging a bigger
// hit, and telegraphs a guard turn when hurt — so every intent invites a counter-play.
import { SUITS, SUIT_IDS } from './cards-data.js';

export function chooseWardenIntent(state, random) {
  const warden = state.warden;
  const hurt = warden.hp <= warden.maxHp * 0.35;
  if (hurt && random() < 0.3) {
    return { suit: warden.suit, power: 0, kind: 'guard',
      label: `${SUITS[warden.suit].shape} ${SUITS[warden.suit].name} · GUARDING`,
      hint: 'It guards — strike hard, counters still bite' };
  }
  // Home suit half the time; otherwise drift toward the suit the player just played,
  // which the player can bait, then counter next turn. Readable, never random noise.
  let suit = warden.suit;
  const roll = random();
  if (roll > 0.5 && state.lastPlayedSuit) suit = state.lastPlayedSuit;
  else if (roll > 0.82) suit = SUIT_IDS[Math.floor(random() * SUIT_IDS.length)];
  const charge = state.turnsWithoutCounter >= 2 ? 3 : 0;
  const weaken = state.wardenWeakened > 0 ? 2 : 0;
  const power = Math.max(3, warden.hit + charge - weaken + Math.floor(random() * 3) - 1);
  const counter = SUIT_IDS.find((id) => SUITS[id].beats === suit);
  return { suit, power, kind: 'strike',
    label: `${SUITS[suit].shape} ${SUITS[suit].name} · STRIKE ${power}${charge ? ' (CHARGED!)' : ''}`,
    hint: `Play ${SUITS[counter].shape} ${SUITS[counter].name} to counter — half blocked, +4 dmg` };
}

export function dealWardenHand(state, random) {
  // The Warden's face-up hand mirrors its intent: one card IS the telegraphed strike,
  // the rest hint at what may come next, so the table can be read at a glance.
  const names = { ember: ['Cinder Maelstrom', 'Tyrant Brand'], gale: ['Howling Cut', 'Storm Shear'],
    stone: ['Granite Verdict', 'Falling Cliff'], tide: ['Drowning Bell', ' undertow Grip'.trim()] };
  const hand = [{ name: names[state.intent.suit][0], suit: state.intent.suit,
    cost: 2, power: state.intent.power || 8, kind: 'strike', extra: '← the intent', isIntent: true }];
  for (let i = 0; i < 3; i++) {
    const suit = SUIT_IDS[Math.floor(random() * SUIT_IDS.length)];
    hand.push({ name: names[suit][i % 2], suit, cost: 1 + Math.floor(random() * 3),
      power: 5 + Math.floor(random() * 8), kind: 'strike', extra: 'may come next' });
  }
  return hand;
}
