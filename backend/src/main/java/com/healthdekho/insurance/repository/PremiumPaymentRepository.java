package com.healthdekho.insurance.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.healthdekho.insurance.entity.PremiumPayment;

public interface PremiumPaymentRepository extends JpaRepository<PremiumPayment, Long> {

    @Query(value = "select nextval('transaction_ref_seq')", nativeQuery = true)
    long nextTransactionSequence();
}
