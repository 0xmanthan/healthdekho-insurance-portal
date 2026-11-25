package com.healthdekho.insurance.dto.payment;

import java.math.BigDecimal;
import java.time.LocalDate;

import com.healthdekho.insurance.domain.PolicyStatus;
import com.healthdekho.insurance.domain.PolicyType;
import com.healthdekho.insurance.domain.PremiumFrequency;

public record PolicyDetailResponse(
        String policyNumber,
        String customerName,
        LocalDate customerDateOfBirth,
        String productCode,
        String policyName,
        PolicyType policyType,
        int termMonths,
        LocalDate startDate,
        LocalDate maturityDate,
        PremiumFrequency premiumFrequency,
        BigDecimal premiumAmount,
        BigDecimal sumInsured,
        BigDecimal totalPremium,
        BigDecimal totalPaid,
        BigDecimal outstandingAmount,
        int paidInstallments,
        int totalInstallments,
        PolicyStatus status) {
}
