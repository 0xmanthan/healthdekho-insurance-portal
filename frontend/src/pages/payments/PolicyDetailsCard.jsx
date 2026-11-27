import DateText from '../../components/DateText';
import DetailList from '../../components/DetailList';
import LatePenaltyNote from '../../components/LatePenaltyNote';
import Money from '../../components/Money';
import StatusBadge from '../../components/StatusBadge';
import { formatDate, formatTerm, humanize } from '../../utils/format';

export default function PolicyDetailsCard({ policy }) {
  return (
    <section className="panel" aria-labelledby="policy-heading">
      <div className="panel__header">
        <h2 id="policy-heading">
          {policy.policyNumber} <span className="muted">{policy.policyName}</span>
        </h2>
        <div className="panel__status">
          <StatusBadge status={policy.premiumPaymentStatus} />
          {policy.fullyPaidOn && <span className="muted">Fully paid on {formatDate(policy.fullyPaidOn)}</span>}
        </div>
      </div>
      <DetailList
        items={[
          ['Policy Identifier', policy.policyNumber],
          ['Customer Name', policy.customerName],
          ['Policy Name', policy.policyName],
          ['Policy Term', formatTerm(policy.termMonths)],
          ['Policy Start Date', <DateText value={policy.startDate} />],
          ['Policy Maturity Date', <DateText value={policy.maturityDate} />],
          [
            'Total Premium Payable',
            <>
              <Money value={policy.totalPremiumPayable} />
              <LatePenaltyNote amount={policy.latePenalties} />
            </>,
          ],
          ['Total Premium Paid', <Money value={policy.totalPremiumPaid} />],
          ['Total Remaining Premium Amount', <Money value={policy.remainingPremium} />],
        ]}
      />
      <DetailList
        className="details--secondary"
        items={[
          ['Policy Type', humanize(policy.policyType)],
          ['Premium Frequency', humanize(policy.premiumFrequency)],
          ['Premium Amount', <Money value={policy.premiumAmount} />],
          ['Sum Insured', <Money value={policy.sumInsured} />],
          ['Installments Paid', `${policy.paidInstallments} of ${policy.totalInstallments}`],
          ['Policy Status', <StatusBadge status={policy.status} />],
        ]}
      />
    </section>
  );
}
