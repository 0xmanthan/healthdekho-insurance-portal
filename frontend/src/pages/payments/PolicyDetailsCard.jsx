import DateText from '../../components/DateText';
import DetailList from '../../components/DetailList';
import Money from '../../components/Money';
import StatusBadge from '../../components/StatusBadge';
import { formatTerm, humanize } from '../../utils/format';

export default function PolicyDetailsCard({ policy }) {
  return (
    <section className="panel" aria-labelledby="policy-heading">
      <div className="panel__header">
        <h2 id="policy-heading">
          {policy.policyNumber} <span className="muted">{policy.policyName}</span>
        </h2>
        <StatusBadge status={policy.status} />
      </div>
      <DetailList
        items={[
          ['Customer name', policy.customerName],
          ['Policy type', humanize(policy.policyType)],
          ['Term', formatTerm(policy.termMonths)],
          ['Start date', <DateText value={policy.startDate} />],
          ['Maturity date', <DateText value={policy.maturityDate} />],
          ['Premium frequency', humanize(policy.premiumFrequency)],
          ['Premium amount', <Money value={policy.premiumAmount} />],
          ['Sum insured', <Money value={policy.sumInsured} />],
          ['Total premium', <Money value={policy.totalPremium} />],
          ['Total paid', <Money value={policy.totalPaid} />],
          ['Outstanding', <Money value={policy.outstandingAmount} />],
          ['Installments paid', `${policy.paidInstallments} of ${policy.totalInstallments}`],
        ]}
      />
    </section>
  );
}
