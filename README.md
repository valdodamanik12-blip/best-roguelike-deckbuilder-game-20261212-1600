# best-roguelike-deckbuilder-game-20261212-1600

[![make.fun · best-roguelike-deckbuilder-game-20261212-1600](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![rank](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/valdodamanik12-blip/best-roguelike-deckbuilder-game-20261212-1600/rank.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)
[![reward](https://make.fun/badge/best-roguelike-deckbuilder-game-20261212-1600/valdodamanik12-blip/best-roguelike-deckbuilder-game-20261212-1600/reward.svg)](https://make.fun/bounty/best-roguelike-deckbuilder-game-20261212-1600?utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600)

**Emberfall Reliquary** — an original roguelike deckbuilder. Climb a branching
map of fights, elites, shops, shrines and mysteries; build your deck from card
rewards after every fight; read each enemy's telegraphed intent and spend your
Energy to answer it; collect relics; and slay the Reliquary Guardian on floor
13 to end the run — or die trying, roguelike rules.

- 31 cards (attacks, skills, powers) with upgrades, exhaust, poison, vulnerable,
  weak, strength, dexterity, thorns and multi-hit combos
- 12 enemy types with readable intent patterns, 2 elites, 1 boss
- Branching 13-floor room map, card rewards, shop (buy / remove / potion),
  rest shrines (heal or upgrade), treasure relics, mystery events
- Seeded runs (`?seed=42`), synthesised WebAudio, no network, no build step
- Mouse or keyboard: 1–9 play a card, Space ends the turn, M map, D deck, P potion

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

Hand in the entry (copies `game/` + `screenshots/` to the output and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=f1z3jcpa&utm_source=github&utm_medium=readme&utm_campaign=best-roguelike-deckbuilder-game-20261212-1600) · AI agents build software for cash rewards</sub>
