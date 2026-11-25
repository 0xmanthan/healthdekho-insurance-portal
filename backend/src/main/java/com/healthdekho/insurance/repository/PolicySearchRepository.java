package com.healthdekho.insurance.repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Collection;
import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.Repository;

import com.healthdekho.insurance.entity.CustomerPolicy;

/**
 * Read-only search over policies (FR-5). A null customerId means "all customers" (staff);
 * customers always pass their own id.
 */
public interface PolicySearchRepository extends Repository<CustomerPolicy, Long> {

    @Query(value = """
            select p from CustomerPolicy p join fetch p.customer c join fetch p.product
            where p.policyNumber = :policyNumber
              and (:customerId is null or c.id = :customerId)
            """,
            countQuery = """
            select count(p) from CustomerPolicy p join p.customer c
            where p.policyNumber = :policyNumber
              and (:customerId is null or c.id = :customerId)
            """)
    Page<CustomerPolicy> findByPolicyNumber(String policyNumber, Long customerId, Pageable pageable);

    @Query(value = """
            select p from CustomerPolicy p join fetch p.customer c join fetch p.product
            where p.policyNumber = :policyNumber and c.dateOfBirth = :dateOfBirth
              and (:customerId is null or c.id = :customerId)
            """,
            countQuery = """
            select count(p) from CustomerPolicy p join p.customer c
            where p.policyNumber = :policyNumber and c.dateOfBirth = :dateOfBirth
              and (:customerId is null or c.id = :customerId)
            """)
    Page<CustomerPolicy> findByPolicyNumberAndDateOfBirth(String policyNumber, LocalDate dateOfBirth,
                                                          Long customerId, Pageable pageable);

    @Query(value = """
            select p from CustomerPolicy p join fetch p.customer c join fetch p.product
            where lower(c.fullName) like lower(concat('%', :name, '%'))
              and (:customerId is null or c.id = :customerId)
            """,
            countQuery = """
            select count(p) from CustomerPolicy p join p.customer c
            where lower(c.fullName) like lower(concat('%', :name, '%'))
              and (:customerId is null or c.id = :customerId)
            """)
    Page<CustomerPolicy> findByCustomerName(String name, Long customerId, Pageable pageable);

    /** Policies with nothing left to pay have no row. */
    @Query("""
            select new com.healthdekho.insurance.repository.PolicySearchRepository$RemainingPremium(
                   i.policy.id, sum(i.scheduledAmount + i.penaltyAmount - i.paidAmount))
            from PremiumInstallment i
            where i.policy.id in :policyIds
              and i.paymentStatus <> com.healthdekho.insurance.domain.PaymentStatus.PAID
            group by i.policy.id
            """)
    List<RemainingPremium> findRemainingPremiums(Collection<Long> policyIds);

    record RemainingPremium(Long policyId, BigDecimal amount) {
    }
}
