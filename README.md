# MOONPAWN

![make.fun bounty](https://make.fun/badge/best-card-game-20261218-0000.svg)
![rank](https://make.fun/badge/best-card-game-20261218-0000/warcomander/moonpawn-burn-redeem-interest/rank.svg)
![reward](https://make.fun/badge/best-card-game-20261218-0000/warcomander/moonpawn-burn-redeem-interest/reward.svg)

Entry for the [make.fun best card game bounty](https://make.fun/bounty/best-card-game-20261218-0000).

**Burn a card for moonlight, redeem it with interest — or the captain
collects it.**

Every card you burn is a loan. Pawn a beast for moonlight now and it
waits in your pawn ledger; redeem it later at cost + interest, rising
+1 every turn; leave it unpaid and the captain collects it into her
own face-up hand. Deploy-or-pawn is never a dead hand, only a priced
one, and the forecast is exact before you commit.

- 240 card forms: 60 designs (15 original neon myth-beasts in 4 suits,
  colour and shape) in 4 grades, Cub / Adult / Elder / Mythic
- Pawn ledger with rising interest and a collect clock per captain
- 3 lanes (Moonlit, Ledger, Eclipse) resolving left to right;
  keywords Surge, Anchor, Salvage, Broadside; suit counters +2 ATK
- 20 captains with readable traits and NEXT / THEN intent declared
  from a face-up hand, from VESPERA THE PAWNBROKER to THE MOONPAWN
  HIMSELF on moon 36
- 36 moons on a voyage map; hull carries between duels
- Draft 1 of 3 after every moon: a rare beast, hull repair +6, or
  one of 54 relics (18 families x 3 tiers, all wired)
- 30 night rules (10 moons x 3 phases) repricing pawns, interest
  and lanes
- Deck, discard, relic collection, glossary and pause screens

Play: open `game/index.html` in desktop Chrome, or `node serve.ts`
and visit http://localhost:8080. Mouse: click a card, then a priced
YOUR CALL button or a lane. Keyboard: 1-7 select, Q/W/E deploy,
S pawn, R redeem, H hold, Space end turn, D deck, X discard,
L relics, G glossary, P pause, M mute. No network requests; sound
is procedural WebAudio.

Hand in with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
Logic tests: `node tests/moonpawn-logic.test.mjs`.

MIT licensed. Original names, art and sounds; no commercial game copied.

Smoke test (18 Dec 2026): cold offline open of game/index.html, console 0 errors, zero external network; win run to VICTORY, lose run to DEFEAT, spam pawn/redeem/deploy/end-turn 30x with no softlock; restart resets run state and seed to moon 1 without refresh.
