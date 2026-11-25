package com.healthdekho.insurance.repository;

import java.math.BigDecimal;

/** Projection: unpaid premium left on one policy, penalties included. */
public record RemainingPremium(Long policyId, BigDecimal amount) {
}
