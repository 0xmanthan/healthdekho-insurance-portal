# E7 Backend alignment with requirements v2

**Status:** Ready · **Owner:** Dev agent "backend-v2" · **Source:** PDF v2 · **PRD:** FR-1 E, AC-4A.*, AC-4C.10, AC-5B.*, AC-5C.3, NFR-10, A-6, A-16, A-17
**Why:** [change-analysis-v2.md](../change-analysis-v2.md) D-3, D-5 … D-10.

## Tasks
1. **Schema (`schema.sql`)**, PDF §5.2 names:
   - `premium_installment.installment_no` → `installment_number`, `grace_end_date` → `grace_period_end_date`
     (rename the unique constraint/indexes to match). Replace the two paid-amount CHECKs with one that reads like
     the spec: `paid_amount between 0 and scheduled_amount + penalty_amount`.
   - `customer_policy.total_premium` → `total_premium_payable`; add `fully_paid_on date` (nullable);
     status CHECK becomes `('ACTIVE', 'MATURED')`; add CHECK `fully_paid_on is null or fully_paid_on >= start_date`.
   - `ai_recommendation_request.preferred_term_years` → `preferred_term varchar(20)` (text like "20 years").
2. **Seed split**
   - `data.sql` = exactly PDF §5.5: customers 1001–1003, products 201–203, policies 3001–3002 (3002 **ACTIVE**,
     `fully_paid_on = 2026-11-20`), all their installments (3001: 240 rows, 4001–4003 as in the sample), payments
     5001–5003, recommendation requests 6001–6002 (`preferred_term` '20 years', '1 year'), items 7001–7003.
   - `demo-data.sql` = our extras, with a header comment saying they are not part of the PDF sample: staff
     user 9001, products 204–208, policy 3003 (Meera, HD-SAV-001, start 2026-06-15, #2 overdue) with its 40
     installments and payment 5004. Keep every statement idempotent and sequences only moving forward.
   - `spring.sql.init.data-locations: classpath:data.sql,classpath:demo-data.sql` in `application-dev.yml`
     and `src/test/resources/application-test.yml`. Prod stays schema-only.
3. **Entities and domain**
   - Rename Java fields to match (`installmentNumber`, `gracePeriodEndDate`, `totalPremiumPayable`,
     `preferredTerm` as String). `PolicyStatus` = `ACTIVE, MATURED`. `CustomerPolicy.markFullyPaid(LocalDate)`
     sets `fullyPaidOn`; `effectiveStatus(LocalDate today)` returns MATURED after the maturity date.
   - New `domain/PremiumPaymentStatus` (`PENDING, PARTIALLY_PAID, OVERDUE, FULLY_PAID`) and a pure derivation
     from installment statuses (architecture §5). Use a switch expression or pattern-matching switch.
4. **DTOs and services** exactly as architecture §6 v2: `PolicySummary`, `RegistrationPreview`, `PolicyDetail`,
   `Installment`, `PaymentReceipt`, `PaymentHistoryEntry`, `PolicySearchResult`. Totals per architecture §5
   (`payable = contract + penalties`, `remaining = payable − paid`). Payment service marks `fully_paid_on`
   instead of changing status.
5. **FR-5 search totals:** one grouped query for the whole page returning per policy what is needed for
   paid / penalties / outstanding / premium payment status ("overdue" = outstanding > 0 and grace end before
   today, so stale stored statuses don't matter). Build with `Collectors.groupingBy` or `toMap`. No per-row queries.
6. **FR-1 E audit:** check every FR-1 E item in the FR-1 code (dashboard, available products, recommendations,
   registration entry). `instanceof` pattern matching only where it is genuinely the right tool (for example,
   classifying the model failure in `RecommendationService` for logging). Record a short table in Dev notes:
   expectation → file:line, for FR-1 E, FR-3 C, FR-4 D, FR-5 D.
7. **Recommendation API** keeps `preferredTermYears` (int) in JSON; the service stores `preferred_term` text.

## Files
Backend only (`backend/**`) plus this story file. Update all affected tests; add tests listed below.

## Tests required (in addition to keeping the suite green)
- Seed: 3002 comes back `status ACTIVE`, `premiumPaymentStatus FULLY_PAID`, `fullyPaidOn 2026-11-20`.
- Premium payment status derivation unit test (each case, mixed statuses, empty schedule not possible).
- Paying the last installment sets `fullyPaidOn` and FULLY_PAID; paying any other leaves it null.
- FR-4 A totals reconcile on Meera's 3003 after the late payment (payable 300750.00, paid 15750.00, remaining 285000.00).
- FR-5 result has exactly the v2 fields; Aarav PARTIALLY_PAID, Meera 3003 OVERDUE, 3002 FULLY_PAID.
- `effectiveStatus` returns MATURED after maturity.

## Dev notes
_(fill in when done)_

## QA results
_(QA fills in)_
