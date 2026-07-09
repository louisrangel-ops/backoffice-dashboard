import type { Wallet } from "../api/client";

interface Props {
  wallet: Wallet;
  selected: boolean;
  onSelect: (id: number) => void;
}

export default function WalletCard({ wallet, selected, onSelect }: Props) {
  return (
    <button
      type="button"
      className={selected ? "wallet-card selected" : "wallet-card"}
      onClick={() => onSelect(wallet.id)}
      aria-pressed={selected}
    >
      <span className="wallet-currency">{wallet.currency}</span>
      <span className="wallet-balance">{wallet.balance}</span>
      <span className="wallet-id">Wallet #{wallet.id}</span>
    </button>
  );
}
