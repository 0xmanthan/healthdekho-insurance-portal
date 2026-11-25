-- Seed data, applied by Spring Boot SQL init (dev profile). Safe to re-run: inserts skip existing
-- rows and sequences are only ever moved forward.
-- Sample data from section 5.5 of the requirements, plus a few extra products and one
-- overdue policy so that discovery, recommendations and the late-payment penalty can be demoed.
-- Demo passwords: customers = Demo@1234, operations desk = Ops@1234

insert into customer (customer_id, email, password_hash, full_name, date_of_birth, phone, status) values
 (1001, 'aarav.sharma@example.com', '{bcrypt}$2a$10$zsYhy39HhGD5neLohwsSpOEExi4hAmONz0sstpKa5lO.QxxzhCR2m', 'Aarav Sharma', '1990-04-15', '9876501001', 'ACTIVE'),
 (1002, 'meera.iyer@example.com',   '{bcrypt}$2a$10$zsYhy39HhGD5neLohwsSpOEExi4hAmONz0sstpKa5lO.QxxzhCR2m', 'Meera Iyer',   '1985-09-22', '9876501002', 'ACTIVE'),
 (1003, 'rohan.verma@example.com',  '{bcrypt}$2a$10$zsYhy39HhGD5neLohwsSpOEExi4hAmONz0sstpKa5lO.QxxzhCR2m', 'Rohan Verma',  '2000-01-10', '9876501003', 'ACTIVE')
on conflict do nothing;
select setval(pg_get_serial_sequence('customer', 'customer_id'), greatest((select max(customer_id) from customer), 1003));

insert into staff_user (staff_id, email, password_hash, full_name) values
 (9001, 'ops.desk@example.com', '{bcrypt}$2a$10$yOclj2AZu5aE00CQFJ0mquXuXlLfxrhkO8J11d5cM0qXBLYaRh2au', 'Operations Desk')
on conflict do nothing;
select setval(pg_get_serial_sequence('staff_user', 'staff_id'), greatest((select max(staff_id) from staff_user), 9001));

insert into insurance_product (product_id, product_code, policy_name, policy_type, description, term_months,
                               premium_frequency, premium_amount, sum_insured, min_entry_age, max_entry_age, active) values
 (201, 'HD-TERM-001',   'HealthDekho Secure Term',     'TERM',      'Pure life cover that replaces family income if the policyholder dies during the term. No maturity payout.',
       240, 'MONTHLY',     1250.00,  5000000.00, 18, 60, true),
 (202, 'HD-HEALTH-001', 'HealthDekho Family Health',   'HEALTH',    'Annual floater health cover for self, spouse, children and parents. Cashless hospitalisation.',
        12, 'YEARLY',     18000.00,  1000000.00, 18, 65, true),
 (203, 'HD-SAV-001',    'HealthDekho Smart Savings',   'SAVINGS',   'Ten-year savings plan with guaranteed maturity benefit and life cover during the term.',
       120, 'QUARTERLY',   7500.00,  1500000.00, 21, 55, true),
 (204, 'HD-CRIT-001',   'HealthDekho Critical Care',   'HEALTH',    'Lump-sum payout on diagnosis of any of 32 listed critical illnesses, including cancer and heart attack.',
        60, 'YEARLY',      9500.00,  2500000.00, 25, 60, true),
 (205, 'HD-CHILD-001',  'HealthDekho Child Future',    'SAVINGS',   'Fifteen-year plan that builds a corpus for a child''s higher education. Premiums are waived if the parent dies.',
       180, 'HALF_YEARLY', 12000.00, 1200000.00, 21, 50, true),
 (206, 'HD-RET-001',    'HealthDekho Golden Years',    'RETIREMENT','Twenty-year pension accumulation plan that converts into a monthly annuity after maturity.',
       240, 'MONTHLY',     3000.00,  1800000.00, 30, 55, true),
 (207, 'HD-TERM-002',   'HealthDekho Term Lite',       'TERM',      'Ten-year term cover at a lower premium, suited to covering a loan or a short-term liability.',
       120, 'YEARLY',      6800.00,  2500000.00, 18, 50, true),
 (208, 'HD-HEALTH-000', 'HealthDekho Basic Health',    'HEALTH',    'Withdrawn individual health plan. Kept for existing records only.',
        12, 'YEARLY',      7000.00,   300000.00, 18, 60, false)
on conflict do nothing;
select setval(pg_get_serial_sequence('insurance_product', 'product_id'), greatest((select max(product_id) from insurance_product), 208));

insert into customer_policy (policy_id, policy_number, customer_id, product_id, start_date, maturity_date,
                             premium_frequency, premium_amount, sum_insured, total_premium, status) values
 (3001, 'HDP-2026-0001', 1001, 201, '2026-11-20', '2046-11-19', 'MONTHLY',   1250.00, 5000000.00, 300000.00, 'ACTIVE'),
 -- single yearly installment already paid, so the policy is fully paid (spec sample says ACTIVE, see PRD A-6)
 (3002, 'HDP-2026-0002', 1002, 202, '2026-11-20', '2027-11-19', 'YEARLY',   18000.00, 1000000.00,  18000.00, 'FULLY_PAID'),
 -- demo policy: second quarterly installment is past its grace period
 (3003, 'HDP-2026-0003', 1002, 203, '2026-06-15', '2036-06-14', 'QUARTERLY', 7500.00, 1500000.00, 300000.00, 'ACTIVE')
on conflict do nothing;
select setval(pg_get_serial_sequence('customer_policy', 'policy_id'), greatest((select max(policy_id) from customer_policy), 3003));
select setval('policy_number_seq', greatest((select last_value from policy_number_seq), 3));

insert into premium_installment (installment_id, policy_id, installment_no, due_date, grace_end_date,
                                 scheduled_amount, paid_amount, payment_status) values
 (4001, 3001, 1, '2026-11-20', '2026-12-20',  1250.00,  1250.00, 'PAID'),
 (4002, 3001, 2, '2026-12-20', '2027-01-20',  1250.00,   500.00, 'PARTIALLY_PAID'),
 (4003, 3001, 3, '2027-01-20', '2027-02-20',  1250.00,     0.00, 'PENDING'),
 (4004, 3002, 1, '2026-11-20', '2026-12-20', 18000.00, 18000.00, 'PAID')
on conflict do nothing;
select setval(pg_get_serial_sequence('premium_installment', 'installment_id'), greatest((select max(installment_id) from premium_installment), 4100));

-- rest of policy 3001's 240 monthly installments
insert into premium_installment (policy_id, installment_no, due_date, grace_end_date, scheduled_amount, paid_amount, payment_status)
select 3001, n,
       (date '2026-11-20' + (n - 1) * interval '1 month')::date,
       (date '2026-11-20' + n * interval '1 month')::date,
       1250.00, 0.00, 'PENDING'
from generate_series(4, 240) as n
on conflict do nothing;

-- policy 3003: 40 quarterly installments
insert into premium_installment (policy_id, installment_no, due_date, grace_end_date, scheduled_amount, paid_amount, payment_status)
select 3003, n,
       (date '2026-06-15' + (n - 1) * interval '3 month')::date,
       (date '2026-06-15' + ((n - 1) * interval '3 month') + interval '1 month')::date,
       7500.00,
       case when n = 1 then 7500.00 else 0.00 end,
       case when n = 1 then 'PAID' when n = 2 then 'OVERDUE' else 'PENDING' end
from generate_series(1, 40) as n
on conflict do nothing;

insert into premium_payment (payment_id, installment_id, transaction_reference, payment_date, amount_paid, penalty_amount, payment_method) values
 (5001, 4001, 'TXN-HD-000001', '2026-11-20',  1250.00, 0.00, 'UPI'),
 (5002, 4002, 'TXN-HD-000002', '2026-12-20',   500.00, 0.00, 'NET_BANKING'),
 (5003, 4004, 'TXN-HD-000003', '2026-11-20', 18000.00, 0.00, 'CARD')
on conflict do nothing;
insert into premium_payment (payment_id, installment_id, transaction_reference, payment_date, amount_paid, penalty_amount, payment_method)
select 5004, installment_id, 'TXN-HD-000004', '2026-06-15', 7500.00, 0.00, 'UPI'
from premium_installment where policy_id = 3003 and installment_no = 1
on conflict do nothing;
select setval(pg_get_serial_sequence('premium_payment', 'payment_id'), greatest((select max(payment_id) from premium_payment), 5004));
select setval('transaction_ref_seq', greatest((select last_value from transaction_ref_seq), 4));

insert into ai_recommendation_request (recommendation_request_id, customer_id, insurance_goals, preferred_term_years,
                                       preferred_policy_type, calculated_age, generation_source, model_name,
                                       model_version, prompt_version, requested_at) values
 (6001, 1001, 'Family income protection',               20, 'TERM',   36, 'MODEL', 'configured-chat-model', 'deployment-v1', 'rec-v1', '2026-11-20 10:15:00+05:30'),
 (6002, 1003, 'Health coverage for self and parents',    1, 'HEALTH', 26, 'MODEL', 'configured-chat-model', 'deployment-v1', 'rec-v1', '2026-11-20 10:30:00+05:30')
on conflict do nothing;
select setval(pg_get_serial_sequence('ai_recommendation_request', 'recommendation_request_id'), greatest((select max(recommendation_request_id) from ai_recommendation_request), 6002));

insert into ai_recommendation_item (recommendation_item_id, recommendation_request_id, product_id, rank_order,
                                    recommendation_reason, suitability, selected_for_registration) values
 (7001, 6001, 201, 1, 'Long-term protection aligned with income-replacement goal', 'HIGH',   true),
 (7002, 6001, 203, 2, 'Savings option supports a secondary wealth goal',           'MEDIUM', false),
 (7003, 6002, 202, 1, 'Annual family health cover matches stated preference',      'HIGH',   false)
on conflict do nothing;
select setval(pg_get_serial_sequence('ai_recommendation_item', 'recommendation_item_id'), greatest((select max(recommendation_item_id) from ai_recommendation_item), 7003));
