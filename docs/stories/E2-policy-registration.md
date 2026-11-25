# E2 Dashboard, product discovery and policy registration

**Status:** Ready · **Owner:** Dev agent "policy" · **PRD:** FR-1 (AC-1.4, 1.6–1.10), FR-3 (AC-3.1–3.14), AC-2.10

## Stories
- **E2.1** As a customer, I see my policies and the products I can still buy.
- **E2.2** As a customer, I register a product through a pre-filled form and get a policy number and
  premium schedule.

## Tasks
1. `domain/PolicySchedule` (pure): maturity date, installment count, total premium, list of
   `(installmentNo, dueDate, graceEndDate, amount)`. Formulas in architecture §5.
2. `dto/policy/*` records: `PolicySummaryResponse`, `ProductResponse`, `RegistrationPreviewResponse`
   (with nested `CustomerDetails`), `RegisterPolicyRequest`, `RegistrationResultResponse`.
3. `service/ProductService` (available products, single product) and
   `service/PolicyRegistrationService` (dashboard list, preview, register).
   - register is one `@Transactional` method: lock-free duplicate pre-check
     (`existsByCustomerIdAndProductId`) **and** catch `DataIntegrityViolationException` on flush for the
     race → `ConflictException("DUPLICATE_POLICY", ...)`.
   - Policy number `HDP-%d-%04d` (start year, `nextPolicyNumberSequence()`).
   - If `recommendationItemId` is given: it must belong to this customer and this product, else 422
     `INVALID_RECOMMENDATION_ITEM`; mark it selected.
4. Controllers: `CustomerPolicyController` (`/api/customers/me/policies`), `ProductController`
   (`/api/products/...`), `PolicyRegistrationController` (`GET /api/policies/registration-preview`,
   `POST /api/policies`).
5. Use `Optional` for lookups, streams for mapping, records for DTOs.

## Files you own
`domain/PolicySchedule.java`, `dto/policy/**`, `service/ProductService.java`,
`service/PolicyRegistrationService.java`, `controller/CustomerPolicyController.java`,
`controller/ProductController.java`, `controller/PolicyRegistrationController.java`,
and the matching tests. You may **add** methods to `CustomerPolicyRepository` and
`InsuranceProductRepository`.

## Do not touch
Anything under payments/search (`PolicyDetail*`, `Installment*`, `Payment*`, `PolicySearch*`) or `ai/`.

## Tests required
- `PolicyScheduleTest`: spec samples (240 monthly from 2026-11-20 → maturity 2046-11-19, total
  300000.00, 240 rows, last due 2046-10-20; 12-month yearly → 1 row; quarterly 120 → 40 rows), month-end
  start date (31 Jan) does not drift.
- `PolicyRegistrationApiTest` (extends `IntegrationTest`): dashboard lists Aarav's policy; available
  products exclude held and inactive; preview numbers; successful registration returns 201 + number +
  schedule saved; duplicate → 409; age out of band → 422 (Rohan is 26 and HD-RET-001 needs 30–55); start date in past → 422; staff → 403; recommendation item
  of another customer → 422.

## Dev notes
_(fill in when done)_

## QA results
_(QA fills in)_
