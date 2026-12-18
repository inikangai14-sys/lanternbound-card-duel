// cards-data.js — every suit, card, relic and Warden in Lanternbound, as plain data.
// Suits differ by colour AND shape, and chase each other in one readable cycle:
// Ember triangle beats Gale diamond, Gale beats Stone square, Stone beats Tide circle,
// Tide beats Ember. A counter play is always visible before you commit to it.

export const SUITS = {
  ember: { id: 'ember', name: 'EMBER', shape: '▲', color: '#ff6a2a', beats: 'gale' },
  gale:  { id: 'gale',  name: 'GALE',  shape: '◆', color: '#17c98a', beats: 'stone' },
  stone: { id: 'stone', name: 'STONE', shape: '■', color: '#9b6bff', beats: 'tide' },
  tide:  { id: 'tide',  name: 'TIDE',  shape: '●', color: '#2e9bff', beats: 'ember' },
};
export const SUIT_IDS = Object.keys(SUITS);
export function suitThatCounters(suitId) {
  return SUIT_IDS.find((id) => SUITS[id].beats === suitId);
}
export function countersIntent(cardSuit, intentSuit) {
  return SUITS[cardSuit].beats === intentSuit;
}

// kind: strike = damage, guard = block, mend = heal, draw = draw cards, surge = energy.
// Most cards do two things, so a hand combines in more than one way: a guard card can
// also be the counter that halves the Warden's hit, a cheap strike can start a chain.
export const CARD_POOL = [
  { name: 'Cinder Jab',      suit: 'ember', cost: 1, power: 5,  kind: 'strike', extra: 'Chain starter' },
  { name: 'Flare Uppercut',  suit: 'ember', cost: 2, power: 9,  kind: 'strike', extra: '+2 if Chain ×3+' },
  { name: 'Phoenix Arc',     suit: 'ember', cost: 3, power: 14, kind: 'strike', extra: 'Burns through guard' },
  { name: 'Ember Aegis',     suit: 'ember', cost: 1, power: 6,  kind: 'guard',  extra: 'Block 6, deal 2 back' },
  { name: 'Kindle',          suit: 'ember', cost: 0, power: 2,  kind: 'surge',  extra: '+1 energy, draw 1' },
  { name: 'Gale Slash',      suit: 'gale',  cost: 1, power: 5,  kind: 'strike', extra: 'Chain starter' },
  { name: 'Cyclone Waltz',   suit: 'gale',  cost: 2, power: 8,  kind: 'strike', extra: 'Draw 1 card' },
  { name: 'Skyfall Talon',   suit: 'gale',  cost: 3, power: 13, kind: 'strike', extra: '+3 vs full-HP Warden' },
  { name: 'Zephyr Veil',     suit: 'gale',  cost: 1, power: 7,  kind: 'guard',  extra: 'Wind holds the line' },
  { name: 'Second Wind',     suit: 'gale',  cost: 1, power: 3,  kind: 'draw',   extra: 'Draw 2 cards' },
  { name: 'Stone Fist',      suit: 'stone', cost: 1, power: 6,  kind: 'strike', extra: 'Heavy, honest' },
  { name: 'Quake Slam',      suit: 'stone', cost: 2, power: 10, kind: 'strike', extra: 'Warden −2 next hit' },
  { name: 'Mountain Falls',  suit: 'stone', cost: 3, power: 15, kind: 'strike', extra: 'The big one' },
  { name: 'Bulwark',         suit: 'stone', cost: 2, power: 12, kind: 'guard',  extra: 'A wall, briefly' },
  { name: 'Tide Lash',       suit: 'tide',  cost: 1, power: 5,  kind: 'strike', extra: 'Chain starter' },
  { name: 'Riptide Coil',    suit: 'tide',  cost: 2, power: 8,  kind: 'strike', extra: 'Heal 3' },
  { name: 'Leviathan Rise',  suit: 'tide',  cost: 3, power: 14, kind: 'strike', extra: 'Heal 4' },
  { name: 'Harbour Mist',    suit: 'tide',  cost: 1, power: 6,  kind: 'guard',  extra: 'Block 6, heal 2' },
  { name: 'Lantern Oil',     suit: 'tide',  cost: 1, power: 4,  kind: 'mend',   extra: 'Heal 4, draw 1' },
];
export function cardEffectText(card) {
  const verb = { strike: `Deal ${card.power}`, guard: `Block ${card.power}`,
    mend: `Heal ${card.power}`, draw: 'Draw 2', surge: '+1 energy' }[card.kind];
  return `${verb} · ${card.extra}`;
}
export function buildPlayerDeck(random) {
  const deck = [];
  for (const card of CARD_POOL) { deck.push({ ...card }); if (card.cost <= 1) deck.push({ ...card }); }
  return shuffleDeck(deck, random);
}
export function shuffleDeck(deck, random) {
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

// Drafted 1-of-3 after each won duel; each bends a different rule so runs diverge.
export const RELICS = [
  { id: 'brass-lens',   icon: '◎', name: 'Brass Lens',    text: 'Counter plays deal +3 extra damage.' },
  { id: 'storm-bell',   icon: '♫', name: 'Storm Bell',    text: 'Chain bonus is doubled: +2 damage per chain step.' },
  { id: 'tide-heart',   icon: '♥', name: 'Tide Heart',    text: 'Heal 4 at the start of every duel. +6 max HP now.' },
  { id: 'gale-sails',   icon: '◆', name: 'Gale Sails',    text: 'Draw 6 cards each turn instead of 5.' },
  { id: 'ember-core',   icon: '▲', name: 'Ember Core',    text: '+1 energy every turn.' },
  { id: 'stone-anchor', icon: '⚓', name: 'Stone Anchor',  text: 'Start every turn with 5 Block already up.' },
  { id: 'mirror-lamp',  icon: '☀', name: 'Mirror Lamp',   text: 'Countering also reflects 4 damage back.' },
  { id: 'deep-oil',     icon: '●', name: 'Deep Oil',      text: 'Your first card each turn costs 0.' },
  { id: 'wardens-key',  icon: '⚷', name: "Warden's Key",  text: 'Score ×2, and the Warden hits for −2.' },
];

export const WARDENS = [
  { name: 'WARDEN OF GALES',  face: '♜', hp: 30, hit: 7,  suit: 'gale',  taunt: 'The wind reads your hand first.' },
  { name: 'WARDEN OF TIDES',  face: '♞', hp: 40, hit: 9,  suit: 'tide',  taunt: 'Every harbour light drowns eventually.' },
  { name: 'THE EMBER TYRANT', face: '♚', hp: 52, hit: 11, suit: 'ember', taunt: 'I am the fire the lantern fears.' },
];
export const DIFFICULTIES = {
  calm:    { label: 'CALM',    hpScale: 0.8,  hitBonus: -2, playerHp: 34 },
  storm:   { label: 'STORM',   hpScale: 1,    hitBonus: 0,  playerHp: 30 },
  tempest: { label: 'TEMPEST', hpScale: 1.25, hitBonus: 2,  playerHp: 28 },
};
