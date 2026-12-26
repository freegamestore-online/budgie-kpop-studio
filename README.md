# K-pop-World

A free K-pop company game for FreeGameStore, playable at https://budgie-kpop-studio.freegamestore.online (it was first called Budgie K-pop Studio)

You are the producer. Name your company, hold auditions, and run a private survival show to find out who works well together. Form groups of 2 to 12, name them and their fans, make their songs, dances, outfits, logos, albums and light sticks, and release. The public scores every release out of 100. A good one brings fans and money. Under 45, that group goes bankrupt and its members are trainees again. You can run up to six groups at once.

Every trainee, group, company and song is invented. The fans are robots inside the game. Letters to them, and messages typed to trainees, never leave the device.

## Where things are

- `web/src/game/data.ts`: names, genres, concepts, plans, coaches, song templates.
- `web/src/game/engine.ts`: all the rules. No drawing and no React, so it can be tested on its own.
- `web/src/game/talk.ts`: what trainees answer, and the filter for typed messages.
- `web/src/art/`: the 3D people (`gl.ts`, `cast.ts`, `people.ts`), and the rooms, logos, goods and stage drawn on canvas.
- `web/src/audio/synth.ts`: the songs, played with Web Audio. `sing.ts` holds the audition voices.
- `web/src/ui/`: the screens.
- `web/scripts/make-icons.mjs`: draws the app icon before every build.
- `web/scripts/make-cast.mjs`: before every build, fetches the free sample characters, checks them, and packs them into `web/public/cast/`.

## Credits

The 3D people are built from VRoid's own sample characters, released under CC0.

## Checks

`pnpm typecheck`, `pnpm test` and `pnpm build`. The build also runs the styling guard.
