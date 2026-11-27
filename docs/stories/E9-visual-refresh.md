# E9 Visual refresh of the web app

**Status:** Done · **Owner:** Dev agent "frontend" · **PRD:** NFR-8, NFR-9 (no functional change)
**Why:** product-owner feedback after the v2 demo: the screens worked but looked dated.

## Scope
Look and feel only. Every label, field, rule and API call from E6 and E8 stays as it is, so the PDF field names
and the existing tests keep holding.

## Design decisions
- **Palette:** deep spruce (`#123b34`) for the brand, navigation and primary buttons; a sage-tinted page
  (`#f1f4f1`) with white working surfaces; marigold (`#e9a23b`) only where something shows progress or
  "you are here" (active nav item, the premium meter, the logo's pulse line). Status colours stay the four
  badge tones from E6.
- **Type:** Bricolage Grotesque for headings and policy numbers, Hanken Grotesk for everything else. Both are
  bundled through `@fontsource-variable`, so the app needs no font CDN.
- **Shell:** a fixed spruce navigation rail on the left with the account at the bottom; under 60rem it turns
  into a top bar with horizontally scrolling links.
- **Sign-in:** two halves: brand and a one-line promise on the left, form on the right. In development builds
  the demo accounts fill the form when picked (they never sign in by themselves).
- **Dashboard:** greets the customer by first name and says how many policies they hold. The recommendations
  prompt is the one dark block on the page.
- **Policy details (FR-4 A):** a spruce header with the policy number, name, premium payment status and a meter
  showing how much of Total Premium Payable has been paid. The required fields follow in the same order as E8.

## Tasks
1. Replace `styles/app.css` with the new token set and components (panels, tables, badges with a status dot,
   inputs with a focus ring, alerts tinted by tone).
2. `AppLayout` → navigation rail with icons; `Wordmark` component used in the rail and on sign-in.
3. Sign-in, dashboard header, policy details header and premium meter as above.
4. Respect `prefers-reduced-motion`; keep visible keyboard focus on every control.

## QA
- `npm test`: all front-end tests pass unchanged.
- Checked in the browser as Meera (dashboard, payments for HDP-2026-0003, recommendations) and on sign-in.
