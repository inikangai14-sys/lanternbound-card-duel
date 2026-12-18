# Lanternbound — counter the storm, chain the light

![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/inikangai14-sys/lanternbound-card-duel/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/inikangai14-sys/lanternbound-card-duel/reward.svg)

An original offline card duel built for the [make.fun best card game bounty](https://make.fun/c/best-card-game-20261218-0000).
You are the harbour Keeper; three Storm Wardens want your lantern dark.

## How it plays

- **Read the intent.** The banner and the Warden's face-up hand telegraph its next
  strike — suit and power — before it lands.
- **Counter the suit.** ▲ Ember ▸ ◆ Gale ▸ ■ Stone ▸ ● Tide ▸ ▲ Ember. Suits differ
  by colour *and* shape. A counter play deals +4 and halves the incoming hit.
- **Chain the light.** Playing the same suit in a row grows a Chain multiplier;
  breaking suit restarts it, so every hand is a sequencing decision.
- **Draft relics.** Win a duel, choose 1 of 3 relics (Brass Lens, Storm Bell,
  Gale Sails…) that bend the rules for every duel after.
- Story (3 Wardens) or Endless Storm, three difficulties, energy, block, deck and
  discard — mouse or keys `1`–`5`, `Space` ends the turn, `M` mutes.

Cards slide, flip and snap; the deal has weight; counters ring a harbour bell;
the win lands with a confetti flourish. All sound is procedural WebAudio.

## Run it

Static files, no build step, no network: serve `game/` with any static server
and open `index.html`, e.g. `python3 -m http.server --directory game`.

Source is split one job per file under `game/js/` (`cards-data.js`,
`duel-engine.js`, `opponent-ai.js`, `table-render.js`, `sound-effects.js`,
`animations.js`, `game-main.js`). `main.ts` hands the entry in: it copies
`game/` and `screenshots/` to `/output` and writes `dossier.json` with the
vendored make.fun library.

MIT licensed.
