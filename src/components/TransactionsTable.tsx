import type { Transaction, TransactionType } from "../api/client";

const TYPE_LABEL: Record<TransactionType, string> = {
  deposit: "Deposit",
  withdrawal: "Withdrawal",
  transfer_in: "Transfer in",
  transfer_out: "Transfer out",
};

const INCOMING: TransactionType[] = ["deposit", "transfer_in"];

export function isIncoming(type: TransactionType): boolean {
  return INCOMING.includes(type);
}

export default function TransactionsTable({
  transactions,
}: {
  transactions: Transaction[];
}) {
  if (transactions.length === 0) {
    return <p className="muted">No transactions yet.</p>;
  }
  return (
    <table className="tx-table">
      <thead>
        <tr>
          <th>Date</th>
          <th>Type</th>
          <th>Description</th>
          <th className="amount-col">Amount</th>
        </tr>
      </thead>
      <tbody>
        {transactions.map((tx) => (
          <tr key={tx.id}>
            <td>{new Date(tx.created_at).toLocaleString()}</td>
            <td>
              <span className={isIncoming(tx.type) ? "badge in" : "badge out"}>
                {TYPE_LABEL[tx.type]}
              </span>
            </td>
            <td className="muted">{tx.description ?? "—"}</td>
            <td className={isIncoming(tx.type) ? "amount-col in" : "amount-col out"}>
              {isIncoming(tx.type) ? "+" : "−"}
              {tx.amount}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
