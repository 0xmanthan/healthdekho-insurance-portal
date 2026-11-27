# E8 Front-end alignment with requirements v2

**Status:** Ready · **Owner:** Dev agent "frontend-v2" · **Source:** PDF v2 · **PRD:** AC-1B.*, AC-1D.6, AC-3A.4, AC-4A.*, AC-4B.1, AC-5B.*, NFR-9
**Why:** [change-analysis-v2.md](../change-analysis-v2.md) D-5, D-6, D-7, D-8.

## Tasks
1. Follow the renamed JSON fields in architecture §6 v2 everywhere (`installmentNumber`, `gracePeriodEndDate`,
   `totalPremiumPayable`, `totalPremiumPaid`, `remainingPremium`, `latePenalties`, `premiumPaymentStatus`,
   `fullyPaidOn`, `status` ACTIVE/MATURED).
2. **Payments page, policy details (FR-4 A):** show exactly these labels, in this order: Policy Identifier,
   Customer Name, Policy Name, Policy Term, Policy Start Date, Policy Maturity Date, Total Premium Payable,
   Total Premium Paid, Total Remaining Premium Amount. Under Total Premium Payable, when `latePenalties > 0`,
   a small note "includes ₹750.00 late penalties". Show the premium payment status as a badge next to the title
   and "Fully paid on 20 Nov 2026" when set. Other existing fields may stay in a secondary row only if they
   don't crowd the required ones.
3. **Schedule table (FR-4 B):** column headings use the PDF names: Installment Number, Premium Amount, Due Date,
   Grace Period End Date, Payment Status, Payment Selection. The extra columns we show (period, penalty, paid,
   outstanding, amount to pay) may stay, after the required ones or where they read naturally.
4. **Search results (FR-5 B):** exactly these columns in this order: Policy Identifier, Customer Name, Date of
   Birth, Policy Name, Policy Type, Policy Start Date, Policy Maturity Date, Total Premium Payable, Premium Payment
   Status (badge), Total Premium Paid, Remaining Premium. Remove premium amount, frequency and policy status.
5. **Dashboard (FR-1 B):** column headings use PDF names (Policy Identifier … Policy Status). Status badge for
   ACTIVE / MATURED.
6. **Registration (FR-3 A):** label "Total Premium Payable"; reads `totalPremiumPayable`.
7. **Receipt:** premium payment status and remaining premium.
8. Badge styles for premium payment statuses (FULLY_PAID green, OVERDUE red, PARTIALLY_PAID amber, PENDING grey)
   reusing the existing badge tokens.

## Files
`frontend/**` and this story file only. Update tests for renamed fields; add a test that the search table
renders the v2 columns in order and one that the policy details card shows the three FR-4 A totals with the
penalty note.

## Dev notes
_(fill in when done)_

## QA results
_(QA fills in)_
