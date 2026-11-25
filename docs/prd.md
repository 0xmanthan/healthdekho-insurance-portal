# PRD: HealthDekho Insurance Portal

*BMAD phase: Planning. Owner: PM. Inputs: [project-brief.md](project-brief.md) and the requirements PDF.*
*Status: Approved for build, 25 Nov 2026. Updated after QA the same day (A-14, A-15).*

Acceptance criteria (AC) are numbered so QA can tick them off. "Customer" means a signed-in customer;
"staff" means a signed-in operations user.

---

## FR-1 Dashboard, discovery and sign-in

### A. Authentication
- **AC-1.1** Login page takes email and password. Valid credentials lead to the dashboard (customer) or
  the policy search page (staff).
- **AC-1.2** Invalid credentials show "Invalid email or password." The message does not reveal whether
  the email exists.
- **AC-1.3** Passwords are stored as BCrypt hashes. Authentication uses Spring Security.
- **AC-1.4** All dashboard data is for the signed-in customer only. One customer can never read another
  customer's policies, schedules or recommendations through the API.
- **AC-1.5** A signed-out user who opens any page is sent to the login page. An expired session sends
  the user back to login with a short notice.

### B. My policies
- **AC-1.6** The dashboard table shows, for each of the customer's policies: policy number, policy name,
  policy type, term, start date, maturity date, premium frequency, premium amount, sum insured, status.
- **AC-1.7** A customer with no policies sees an empty state that points to the products list.

### C. Available products (discovery)
- **AC-1.8** A second table lists active products the customer does **not** already hold (duplicate rule
  in FR-3). Columns: product code, policy name, type, term, sum insured, premium frequency, premium
  amount, and a Register button.
- **AC-1.9** Inactive products never appear.
- **AC-1.10** Register opens the registration form with the chosen product filled in.

## FR-2 AI recommendations

- **AC-2.1** From the dashboard the customer can open "Get recommendations" and enter any of: date of
  birth, goals and preferences (free text), preferred term in years, insurance type. At least one must
  be filled in. Date of birth defaults to the profile value.
- **AC-2.2** Age is calculated on the server with `java.time` (completed years on today's date).
- **AC-2.3** Candidates = active products, minus products the customer already holds, minus products
  whose entry-age band excludes the customer, filtered by type if a type was chosen. This filtering is
  deterministic Java code and happens before the model is called.
- **AC-2.4** The model (Spring AI, `ChatClient`) ranks up to 3 candidates and writes a reason and a
  suitability (HIGH / MEDIUM / LOW) for each.
- **AC-2.5** Any product code in the model's answer that is not in the candidate list is dropped.
  Duplicates are dropped. The response never contains a product that isn't in the database.
- **AC-2.6** Results table: product code, policy name, type, term, sum insured, premium frequency,
  premium amount, recommendation reason, suitability, Register button (opens FR-3 pre-filled).
- **AC-2.7** Every request and its items are saved (`ai_recommendation_request`, `ai_recommendation_item`)
  with model name, model version, prompt version, prompt text and calculated age.
- **AC-2.8** If the model is unreachable, not configured, or returns nothing usable, the system falls back
  to a rule-based ranking. The response and the saved request are marked `RULE_BASED` and the UI says so.
  The customer is never shown an error just because the AI is down.
- **AC-2.9** If there are no candidates, no model call is made and the UI explains why.
- **AC-2.10** If the customer registers from a recommendation, that item is marked
  `selected_for_registration = true`.

## FR-3 Policy registration

### A. Form
- **AC-3.1** Shown read-only and filled from the profile: customer name, date of birth, contact (email,
  phone).
- **AC-3.2** Shown read-only and filled from the product: policy type, policy name, term, premium
  frequency, premium amount, sum insured.
- **AC-3.3** Start date defaults to today and can be changed (see rules).
- **AC-3.4** Maturity date, number of installments and total premium payable are calculated by the
  server (preview endpoint) and refresh when the start date changes.

### B. Rules
- **AC-3.5** All mandatory fields are validated in the browser and again on the server.
- **AC-3.6** Date of birth cannot be in the future (also a database CHECK).
- **AC-3.7** Age at the start date must be within the product's min and max entry age, inclusive.
- **AC-3.8** Start date: not before today and not more than 90 days ahead. Maturity date must be after
  start date.
- **AC-3.9** Premium, sum insured and term must be positive (database CHECKs + server validation).
- **AC-3.10** One policy per customer per product (`UNIQUE(customer_id, product_id)`). A second attempt
  is rejected with a clear message (HTTP 409), including the race where two requests arrive at once.
- **AC-3.11** Policy number format `HDP-<start year>-<4-digit sequence>`, unique, from a database
  sequence.
- **AC-3.12** `maturity = start + term months − 1 day`, `installments = term ÷ months per installment`,
  `total premium = premium × installments`. (Matches spec sample: 20 Nov 2026 + 240 months →
  19 Nov 2046; ₹1,250 × 240 = ₹3,00,000.)
- **AC-3.13** The full installment schedule is generated and saved with the policy in one transaction.
- **AC-3.14** On success the UI shows the new policy number and a confirmation. On failure it shows the
  server's message; validation errors appear next to the field.

## FR-4 Premium payments

### A. Policy lookup
- **AC-4.1** Enter a policy number and see: policy number, customer name, policy name, term, start date,
  maturity date, premium frequency, premium amount, sum insured, total premium, total paid, outstanding,
  installments paid / total, status.
- **AC-4.2** A customer can only open their own policies (others return "not found"). Staff can open any.

### B. Schedule
- **AC-4.3** Table of all installments: number, premium period (month), premium amount, due date, grace
  period end date, penalty, paid, outstanding, status (PAID / PENDING / PARTIALLY_PAID / OVERDUE), and a
  checkbox for payable rows.
- **AC-4.4** Grace period end = due date + 1 month.
- **AC-4.5** Status is derived the same way everywhere: fully paid → PAID; else today after grace end →
  OVERDUE; else something paid → PARTIALLY_PAID; else PENDING.
- **AC-4.6** A row is payable when it is not PAID and its due date is no more than one month ahead.
  (Prevents paying 20 years of premiums by accident; the window can be widened later.)

### C. Paying
- **AC-4.7** The user ticks one or more payable rows, sees each row's amount pre-filled with its
  outstanding amount, may lower it (partial payment), picks a payment method, and pays.
- **AC-4.8** Paying after the grace end adds a one-time penalty of 10% of the installment's outstanding
  amount at that moment. The penalty is added to the installment, recorded on the payment row, and
  shown before the user confirms.
- **AC-4.9** Each paid row produces one immutable `premium_payment` row with a unique transaction
  reference `TXN-HD-<6 digits>`, payment date = today, amount, penalty, method.
- **AC-4.10** Rejected: amount ≤ 0, amount above outstanding (penalty included), a PAID installment, a
  non-payable row, the same installment twice in one request, an installment from another policy.
- **AC-4.11** Two simultaneous payments on the same installment cannot both succeed (optimistic lock).
- **AC-4.12** All rows in one payment request succeed or fail together (one transaction).
- **AC-4.13** After payment, installment statuses and the policy's outstanding amount update. When every
  installment is PAID, the policy status becomes FULLY_PAID; not before.
- **AC-4.14** The user sees a receipt (transaction references, amounts, penalties) and can view the
  policy's full payment history.

## FR-5 Policy search

- **AC-5.1** Search form fields: customer name, policy number, date of birth.
- **AC-5.2** Supported combinations: policy number alone; customer name alone (partial,
  case-insensitive, at least 2 characters); policy number + date of birth. Anything else (empty form,
  DOB alone, name + DOB, name + number) is rejected with a message that lists the valid combinations.
- **AC-5.3** Results table: policy number, customer name, date of birth, policy name, policy type, start
  date, maturity date, premium amount, premium frequency, status, remaining premium.
- **AC-5.4** Remaining premium = sum of outstanding amounts across the policy's unpaid installments.
- **AC-5.5** "No policies match these details." is shown when nothing is found.
- **AC-5.6** Results are paginated (default 10 per page, max 50).
- **AC-5.7** Staff search all policies. Customers only ever get their own policies back.

---

## Non-functional requirements

| Id | Requirement |
|---|---|
| NFR-1 | Layered backend: controller → service → repository, entities never leave the service layer, DTOs are Java records. |
| NFR-2 | Money is `BigDecimal` with scale 2, `HALF_UP`. Stored as `NUMERIC(19,2)`. |
| NFR-3 | Dates are `LocalDate`, premium periods `YearMonth`. "Today" comes from an injected `Clock` (Asia/Kolkata). |
| NFR-4 | Writes that span rows (registration, payment) run in one `@Transactional` service method. |
| NFR-5 | Errors are returned as RFC 9457 problem+json with a human message, plus `code` for business errors and `errors` for field errors. |
| NFR-6 | Config per environment: `dev` (local defaults, seed data), `test`, `prod` (no defaults, no seed). Secrets come from environment variables. |
| NFR-7 | AI never decides eligibility, prices or totals. AI output is validated before use and saved for audit. |
| NFR-8 | UI shows a loading state for every request, a success message after every write, and readable errors. |
| NFR-9 | Amounts shown in Indian format (₹1,25,000.00); dates as 20 Nov 2026. |

---

## Gaps in the source PDF and the decisions taken

The PDF was assembled from screenshots and says itself that some parts are missing. Decisions:

| # | Gap or conflict | Decision |
|---|---|---|
| A-1 | FR-4 policy-search field list cut off after "Policy Start Date" | Added maturity date, frequency, premium, sum insured, total premium, total paid, outstanding, installments paid/total, status (AC-4.1). |
| A-2 | FR-5 results table missing middle rows | Added maturity date, premium amount, frequency, status (AC-5.3). |
| A-3 | `customer_policy` and `premium_installment` columns cut off in §5.2 | Taken from the §5.5 sample tables. Installment also has `penalty_amount` and a `version` column for locking. |
| A-4 | Who uses FR-4/FR-5 search ("users") is not defined | Added a `staff_user` table and STAFF role. Customers keep access, limited to their own data. |
| A-5 | "Defined duplicate-registration business rule" is not spelled out | Used the §5.2 constraint: one policy per customer per product, ever. |
| A-6 | Sample policy 3002 has its only installment paid but status ACTIVE | Seeded as FULLY_PAID, because the spec's own rule says a policy is fully paid when all installments are paid. |
| A-7 | Sample payment 5002 is dated 20 Dec 2026, after today | Kept as given in the spec; it doesn't affect any rule. |
| A-8 | Penalty base for partial payments not defined | 10% of the outstanding amount when the first late payment is made, applied once per installment. |
| A-9 | Which installments are "eligible" to pay | Not PAID and due within one month from today (AC-4.6). |
| A-10 | Start date can be changed? | Yes, today to today + 90 days. |
| A-11 | AI provider not specified | Any OpenAI-compatible endpoint through Spring AI's OpenAI starter, set by environment variables. Rule-based fallback when unavailable. |
| A-12 | Only 3 sample products, too few to show discovery and ranking | Added 4 active products and 1 inactive product, plus one older policy (HDP-2026-0003) with an overdue installment to demonstrate the penalty. |
| A-13 | Product description not in schema | Added a nullable `description` column so the model has something to reason over. |
| A-14 | The recommendation form accepts a date of birth, but registration checks the profile date of birth | The typed date sets the age shown and sent to the model; a product is only suggested if both that age and the profile age are inside its entry band, so every suggestion can actually be registered. |
| A-15 | Audit fields for rule-based recommendations (AC-2.7) | No prompt or model is used, so `prompt_text` and `model_version` are null; `model_name = rule-based`, `prompt_version = rules-v1`. |
