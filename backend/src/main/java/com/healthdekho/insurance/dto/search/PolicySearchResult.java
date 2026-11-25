package com.healthdekho.insurance.dto.search;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.healthdekho.insurance.domain.PolicyStatus;
import com.healthdekho.insurance.domain.PolicyType;
import com.healthdekho.insurance.domain.PremiumFrequency;

public record PolicySearchResult(
        String policyNumber,
        String customerName,
        LocalDate dateOfBirth,
        String policyName,
        PolicyType policyType,
        LocalDate startDate,
        LocalDate maturityDate,
        BigDecimal premiumAmount,
        PremiumFrequency premiumFrequency,
        PolicyStatus status,
        BigDecimal remainingPremium) {
}
