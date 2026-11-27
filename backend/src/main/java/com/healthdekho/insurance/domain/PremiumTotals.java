package com.healthdekho.insurance.domain;

import java.math.BigDecimal;

/**
 * Premium totals of one policy as FR-4 A and FR-5 B show them. Late penalties are part of what is
 * payable, so the three figures always reconcile: remaining = payable − paid (PRD A-17).
 */
public record PremiumTotals(BigDecimal totalPremiumPayable, BigDecimal latePenalties, BigDecimal totalPremiumPaid,
                            BigDecimal remainingPremium) {

    public static PremiumTotals of(BigDecimal contractPremium, BigDecimal latePenalties, BigDecimal paid) {
        BigDecimal payable = contractPremium.add(latePenalties);
        return new PremiumTotals(Money.normalize(payable), Money.normalize(latePenalties), Money.normalize(paid),
                Money.normalize(payable.subtract(paid)));
    }
}
