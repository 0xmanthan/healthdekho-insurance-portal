# E6 React front end

**Status:** Ready · **Owner:** Dev agent "frontend" · **PRD:** FR-1..FR-5 UI parts, NFR-8, NFR-9

## Stories
- **E6.1** App shell: login, auth context, guarded routes, nav by role, Axios client.
- **E6.2** Dashboard: my policies table, available products table with Register.
- **E6.3** Recommendations page: input form, results table with reason, suitability, Register.
- **E6.4** Registration page: pre-filled read-only details, start date, live preview, submit,
  confirmation with policy number.
- **E6.5** Premium payments page: lookup by number, details card, schedule table with checkboxes and
  editable amounts, method, penalty shown before confirming, receipt, payment history.
- **E6.6** Policy search page: three fields, client-side check of the allowed combinations, paged
  results, empty state.

## Contract
Build strictly against architecture §6 (paths, field names, error shape) and §9 (structure, routes).
Dev server proxies `/api` to `http://localhost:8080` (Vite `server.proxy`).

## Look and feel
This is an insurer's customer portal, not a startup landing page.
- Calm and dense enough for tables. Off-white background, dark ink text, one accent (deep teal), status
  colours only for status badges (paid/green, pending/grey, partial/amber, overdue/red).
- System font stack, `font-variant-numeric: tabular-nums` in tables, right-aligned money.
- ₹ amounts with Indian grouping (`Intl.NumberFormat('en-IN', {style:'currency', currency:'INR'})`),
  dates as `20 Nov 2026`.
- No gradients, glassmorphism, emoji, stock illustrations or marketing copy. Plain, specific labels
  ("Pay selected installments", not "Let's go!").
- Works at 1280px and is usable at 400px (tables scroll horizontally inside their container).
- Accessible: labels on every input, visible focus, errors linked with `aria-describedby`, buttons
  disabled while submitting.

## Tech rules
React 18 function components and hooks, Axios, React Router. No UI kit, no CSS framework, no state
library, no form library. Vitest + @testing-library/react for tests.

## Tests required
At least: login error message shown on 401; search form rejects DOB-only before calling the API;
payment selection total and penalty preview; `format.js` money/date helpers.

## Dev notes
_(fill in when done)_

## QA results
_(QA fills in)_
