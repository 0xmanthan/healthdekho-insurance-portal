# E5 Customer policy search

**Status:** Ready · **Owner:** Dev agent "payments" (same agent as E4) · **PRD:** FR-5 (AC-5.1 – AC-5.7)

## Story
As staff (or a customer, for their own policies), I search by policy number, by customer name, or by
policy number plus date of birth, and get a paged table with the remaining premium.

## Tasks
1. `dto/search/*` records: `PolicySearchCriteria` (or plain params), `PolicySearchResult`.
2. `repository/PolicySearchRepository extends Repository<CustomerPolicy, Long>` (a second repository
   for the same entity, so E2's repository file isn't touched): paged JPQL queries for the three modes,
   each with an optional customer-id restriction, `join fetch`/entity graph for customer + product, and
   a count query. Plus a query returning `(policyId, sum(outstanding))` for unpaid installments of a
   set of policy ids.
3. `service/PolicySearchService`: validate the combination (AC-5.2) → `BusinessRuleException`
   mapped to **400** with code `INVALID_SEARCH_CRITERIA` (add a small `InvalidSearchCriteriaException`
   subclass using the protected status constructor). Run the query, build remaining premium with
   `Collectors.groupingBy` / `toMap`, map with streams to records, return `PageResponse`.
   Size default 10, max 50. Sort by policy number.
4. Controller `PolicySearchController`: `GET /api/policies/search` (literal path, see architecture §6).

## Files you own
`dto/search/**`, `repository/PolicySearchRepository.java`, `service/PolicySearchService.java`,
`controller/PolicySearchController.java`, `exception/InvalidSearchCriteriaException.java`, tests.

## Tests required
- `PolicySearchServiceTest` for the combination rules.
- `PolicySearchApiTest`: staff by name "meera" → 2 policies; by number; number + correct DOB → 1;
  number + wrong DOB → empty with 200; DOB alone → 400; customer Aarav searching "meera" → empty;
  remaining premium for HDP-2026-0001 = 300000 − 1750 = 298250.00; pagination fields present.

## Dev notes
_(fill in when done)_

## QA results
_(QA fills in)_
