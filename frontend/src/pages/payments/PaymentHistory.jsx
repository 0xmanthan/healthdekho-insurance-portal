import DataTable from '../../components/DataTable';
import DateText from '../../components/DateText';
import Money from '../../components/Money';
import { formatPeriod, humanize } from '../../utils/format';

const COLUMNS = [
  { key: 'transactionReference', header: 'Transaction reference' },
  { key: 'paymentDate', header: 'Payment date', render: (p) => <DateText value={p.paymentDate} /> },
  { key: 'installmentNo', header: 'Installment', numeric: true },
  { key: 'premiumPeriod', header: 'Period', render: (p) => formatPeriod(p.premiumPeriod) },
  { key: 'paymentMethod', header: 'Method', render: (p) => humanize(p.paymentMethod) },
  { key: 'penaltyAmount', header: 'Penalty', numeric: true, render: (p) => <Money value={p.penaltyAmount} /> },
  { key: 'amountPaid', header: 'Amount paid', numeric: true, render: (p) => <Money value={p.amountPaid} /> },
];

export default function PaymentHistory({ payments }) {
  return (
    <section className="panel" aria-labelledby="history-heading">
      <h2 id="history-heading">Payment history</h2>
      <DataTable
        caption="Payment history"
        columns={COLUMNS}
        rows={payments}
        rowKey={(p) => p.transactionReference}
        emptyMessage="No payments have been recorded for this policy yet."
      />
    </section>
  );
}
