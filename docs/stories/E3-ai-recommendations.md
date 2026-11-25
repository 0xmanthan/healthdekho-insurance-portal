# E3 AI insurance recommendations

**Status:** Ready · **Owner:** Dev agent "ai" · **PRD:** FR-2 (AC-2.1 – AC-2.9), NFR-7

## Story
As a customer, I describe my goals and get up to three explained suggestions, only from products I'm
eligible for and don't already hold.

## Tasks
1. `dto/recommendation/*` records: `RecommendationRequest` (with a class-level "at least one field"
   check), `RecommendationResponse`, `RecommendedProductResponse`.
2. `ai/` package:
   - `InsuranceAdvisor`: wraps `ChatClient` (built from the auto-configured `ChatClient.Builder`). Builds
     the prompt (system + user), calls the model, maps structured output to a record such as
     `AdvisorAnswer(List<AdvisorPick> picks)` where `AdvisorPick(productCode, reason, suitability)`.
     Returns the picks plus model metadata (configured model name, actual model id from response
     metadata, prompt text).
   - `RuleBasedRanker`: deterministic fallback. Score type match, goal keywords → type
     (e.g. health/medical/hospital → HEALTH, family/income/protect/loan → TERM,
     save/wealth/child/education → SAVINGS, retire/pension → RETIREMENT), closeness of term to the
     preferred term. Top 3, suitability by score, reason generated from what matched.
   - Prompt version constant / property `app.ai.prompt-version` (rec-v1).
3. `service/RecommendationService`: the 6-step flow in architecture §8, one `@Transactional` method.
   Model failures of any kind (exceptions, empty list, all codes invalid) fall back to the ranker and
   set `source = RULE_BASED` with a notice.
4. `controller/RecommendationController`: `POST /api/recommendations`.

## Files you own
`ai/**`, `dto/recommendation/**`, `service/RecommendationService.java`,
`controller/RecommendationController.java`, matching tests. You may **add** methods to
`AiRecommendationRequestRepository` / `AiRecommendationItemRepository`. Read-only use of
`InsuranceProductRepository` and `CustomerPolicyRepository` (existing methods; if you need a new one,
write the query inline in your own repository instead of editing theirs).

## Tests required
- `RuleBasedRankerTest`.
- `RecommendationServiceTest` (Mockito, `InsuranceAdvisor` mocked): hallucinated codes are dropped;
  duplicates dropped; held/ineligible products never returned even if the model returns them; model
  exception → RULE_BASED; empty candidates → no model call.
- `RecommendationApiTest` (extends `IntegrationTest`, with `@MockitoBean InsuranceAdvisor`): Aarav's
  request never contains HD-TERM-001; request + items persisted; validation (no inputs → 400, future
  DOB → 400); staff → 403.

## Dev notes
_(fill in when done)_

## QA results
_(QA fills in)_
