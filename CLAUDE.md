# Budgie K-pop Studio

A free game on FreeGameStore, at `budgie-kpop-studio.freegamestore.online`. The README says how to play it and where things are.

- Dev: `pnpm install && pnpm dev`
- Build: `pnpm build`
- A push to `main` deploys. For platform conventions read https://freegamestore.online/skills.md before changing anything.

## House rules

- No real artist, idol, group, company or song names anywhere, and no look-alikes. Check a new name before you add it.
- Outfits stay stage-ready and suitable for all ages.
- Fans are always robots. Letters stay on the device.
- The rules live in `game/engine.ts` and change a copy of the state. Screens call them through `act`.
- Every screen fits 320x568 and 568x320 without scrolling the page. Touch targets are at least 44 px.
- Sound only plays when the store's sound button is on.

## Styling

- Tailwind 4 on tokens (ADR-001): `bg-panel`, `bg-paper`, `text-ink`, `text-muted`, `border-line`, `text-accent`, `text-danger`, plus `bg-btn`, `text-btnink` and `bg-tint`.
- The `side:` variant is the side by side layout, for phones on their side and wide windows.
- `index.css` holds tokens, `@source`, `@theme inline` and base rules only. No feature classes.
- No inline `style={{}}` unless the value is computed at runtime; comment it `dynamic`.
- `--bg` stays only for the brand-tokens check. Don't use `--surface`, `--border`, `--glass`, `--dock`, `--error`.
