# Budgie K-pop Studio

A free K-pop company game for FreeGameStore, playable at https://budgie-kpop-studio.freegamestore.online

You are the producer. Name your company, hold auditions, and run a private survival show to find out who works well together. Form groups of 2 to 12, name them and their fans, make their songs, dances, outfits, logos, albums and light sticks, and release. The public scores every release out of 100. A good one brings fans and money. Under 45, that group goes bankrupt and its members are trainees again. You can run up to six groups at once.

Every trainee, group, company and song is invented. The fans are robots inside the game. Letters to them never leave the device.

## Where things are

- `web/src/game/data.ts`: names, genres, concepts, plans, coaches, song templates.
- `web/src/game/engine.ts`: all the rules. No drawing and no React, so it can be tested on its own.
- `web/src/art/`: the characters, clothes, logos, goods and stage, drawn on canvas with no image files.
- `web/src/audio/synth.ts`: the songs, played with Web Audio.
- `web/src/ui/`: the screens.
- `web/scripts/make-icons.mjs`: draws the app icon before every build.

## Checks

`pnpm typecheck`, `pnpm test` and `pnpm build`. The build also runs the styling guard.
