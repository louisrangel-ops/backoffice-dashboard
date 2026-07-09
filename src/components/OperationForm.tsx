import { useState, type FormEvent } from "react";

import { api, type Wallet } from "../api/client";
import { useAuth } from "../auth/AuthContext";

type Operation = "deposit" | "withdraw" | "transfer";

interface Props {
  wallet: Wallet;
  wallets: Wallet[];
  onDone: () => Promise<void> | void;
}

export default function OperationForm({ wallet, wallets, onDone }: Props) {
  const { token } = useAuth();
  const [operation, setOperation] = useState<Operation>("deposit");
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [destination, setDestination] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const otherWallets = wallets.filter((w) => w.id !== wallet.id);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setError(null);
    setBusy(true);
    try {
      if (operation === "deposit") {
        await api.deposit(token, wallet.id, amount, description);
      } else if (operation === "withdraw") {
        await api.withdraw(token, wallet.id, amount, description);
      } else {
        await api.transfer(token, wallet.id, Number(destination), amount, description);
      }
      setAmount("");
      setDescription("");
      await onDone();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h3>
        New operation — {wallet.currency} wallet #{wallet.id}
      </h3>
      <div className="form-row">
        <label>
          Operation
          <select
            value={operation}
            onChange={(e) => setOperation(e.target.value as Operation)}
          >
            <option value="deposit">Deposit</option>
            <option value="withdraw">Withdraw</option>
            <option value="transfer">Transfer</option>
          </select>
        </label>
        <label>
          Amount
          <input
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="100.00"
            inputMode="decimal"
            pattern="\d+(\.\d{1,2})?"
            required
          />
        </label>
        {operation === "transfer" && (
          <label>
            Destination wallet
            <select
              value={destination}
              onChange={(e) => setDestination(e.target.value)}
              required
            >
              <option value="" disabled>
                Select...
              </option>
              {otherWallets.map((w) => (
                <option key={w.id} value={w.id}>
                  #{w.id} — {w.currency}
                </option>
              ))}
            </select>
          </label>
        )}
        <label className="grow">
          Description
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="optional"
            maxLength={255}
          />
        </label>
        <button type="submit" className="primary" disabled={busy}>
          {busy ? "Sending..." : "Submit"}
        </button>
      </div>
      {error && <p className="error">{error}</p>}
    </form>
  );
}
