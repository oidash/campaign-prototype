# Campaign prototype

Clickable prototype of a mail merge campaign screen. Contacts, AI texts and numbers are examples, nothing is sent or charged. React, Tailwind v4, Vite.

The site is in `docs`: the prototype opens at the first address and the plans at `/pricing/`. It is one prototype, so everything inside is reachable from both.

`npm install`, then `npm run site` builds `docs` again. `npm run build` gives one `dist/index.html`.

- `src/components/uistacks`: free UI Stacks components, unchanged, MIT (see LICENSE there). https://github.com/nazmijavier/uistacks
- `src/components/beui`: the alert and the animated sidebar from beUI, MIT (see LICENSE there), with the colors of this theme. https://beui.dev. `src/components/notify.tsx` uses it for messages over the page and inside it.
- `src/components/metal.tsx`: the metal icons and the metal plate (MetalBadge from the package, with an icon). Package `metal-fx` by Jakub Antalik, MIT (its shader comes from Paper Shaders, Apache-2.0). https://libraries.dev/metal
- `src/assets/profile.jpg`: example photo from Unsplash.
- `src/components/ui`: shadcn/ui parts for what UI Stacks has only in Pro (dialog, select, sidebar, cards, toasts), styled with the UI Stacks tokens. `button.tsx` and `badge.tsx` are thin adapters to UI Stacks.
- `src/lib/features.ts`: texts of the windows for paid features. To add a video, set `media` there. The window is `src/components/feature-dialog.tsx`.
- `src/components/assistant.tsx`: the AI block. It looks like Ghost Complete from reactbits.dev. `RowsDialog` is the full list of personal texts. What AI can do with a written text: `ENHANCE` in `src/lib/store.ts`. Tips over the email: `tip()` there and `src/components/tips.tsx`.
- `src/styles/globals.css`: theme. The accent is set in one block near "Accent: #a8c7fa".
- `src/components/toolbar.tsx`: text tools. `send-bar.tsx`: Send with schedule and autopilot. `src/lib/files.ts`: attachment rules.
- `src/components/limit-meter.tsx`: the daily limit, Context Meter from reactbits.dev. Version 1 has it next to Save, Version 2 at the top right (`W.limit`).
- `src/components/mention-deck.tsx`, `src/components/limit-meter.tsx`, `src/components/warm-tooltip.tsx`, `src/styles/site.css`: from React Bits by David Haz, MIT + Commons Clause. https://github.com/DavidHDev/react-bits
- `src/assets/geist-latin-wght-normal.woff2`: Geist, SIL Open Font License (`src/assets/OFL.txt`).
