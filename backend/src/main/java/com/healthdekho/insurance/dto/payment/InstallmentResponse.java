package com.healthdekho.insurance.dto.payment;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.YearMonth;

import com.healthdekho.insurance.domain.PaymentStatus;

/** penaltyIfPaidToday lets the UI show the late penalty before the user confirms a payment. */
public record InstallmentResponse(
        Long installmentId,
        int installmentNo,
        YearMonth premiumPeriod,
        LocalDate dueDate,
        LocalDate graceEndDate,
        BigDecimal scheduledAmount,
        BigDecimal penaltyAmount,
        BigDecimal paidAmount,
        BigDecimal outstandingAmount,
        PaymentStatus status,
        boolean payable,
        BigDecimal penaltyIfPaidToday) {
}
