import { useCallback, useEffect, useState, type FormEvent } from "react";

import { api, type Transaction, type Wallet } from "../api/client";
import { useAuth } from "../auth/AuthContext";
import ActivityChart from "../components/ActivityChart";
import OperationForm from "../components/OperationForm";
import TransactionsTable from "../components/TransactionsTable";
import WalletCard from "../components/WalletCard";

export default function DashboardPage() {
  const { token, user, signOut } = useAuth();
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [newCurrency, setNewCurrency] = useState("");
  const [error, setError] = useState<string | null>(null);

  const loadWallets = useCallback(async () => {
    if (!token) return;
    const data = await api.wallets(token);
    setWallets(data);
    setSelectedId((current) =>
      current !== null && data.some((w) => w.id === current)
        ? current
        : (data[0]?.id ?? null),
    );
  }, [token]);

  const loadTransactions = useCallback(async () => {
    if (!token || selectedId === null) {
      setTransactions([]);
      return;
    }
    setTransactions(await api.transactions(token, selectedId));
  }, [token, selectedId]);

  useEffect(() => {
    loadWallets().catch((err) => setError(String(err.message ?? err)));
  }, [loadWallets]);

  useEffect(() => {
    loadTransactions().catch((err) => setError(String(err.message ?? err)));
  }, [loadTransactions]);

  const refresh = useCallback(async () => {
    setError(null);
    await Promise.all([loadWallets(), loadTransactions()]);
  }, [loadWallets, loadTransactions]);

  async function handleCreateWallet(event: FormEvent) {
    event.preventDefault();
    if (!token) return;
    setError(null);
    try {
      const wallet = await api.createWallet(token, newCurrency.toUpperCase());
      setNewCurrency("");
      await loadWallets();
      setSelectedId(wallet.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unexpected error");
    }
  }

  const selectedWallet = wallets.find((w) => w.id === selectedId) ?? null;

  return (
    <div className="dashboard">
      <header className="topbar">
        <h1>Wallet BackOffice</h1>
        <div className="topbar-right">
          <span className="muted">{user?.email}</span>
          <button type="button" onClick={signOut}>
            Sign out
          </button>
        </div>
      </header>

      <main>
        {error && <p className="error banner">{error}</p>}

        <section className="wallets-row">
          {wallets.map((wallet) => (
            <WalletCard
              key={wallet.id}
              wallet={wallet}
              selected={wallet.id === selectedId}
              onSelect={setSelectedId}
            />
          ))}
          <form className="wallet-card new-wallet" onSubmit={handleCreateWallet}>
            <label htmlFor="new-currency">New wallet</label>
            <input
              id="new-currency"
              value={newCurrency}
              onChange={(e) => setNewCurrency(e.target.value)}
              placeholder="USD"
              maxLength={3}
              pattern="[A-Za-z]{3}"
              required
            />
            <button type="submit">Create</button>
          </form>
        </section>

        {selectedWallet && (
          <>
            <OperationForm
              wallet={selectedWallet}
              wallets={wallets}
              onDone={refresh}
            />
            <section className="card">
              <h3>Activity — {selectedWallet.currency} wallet</h3>
              <ActivityChart transactions={transactions} />
              <TransactionsTable transactions={transactions} />
            </section>
          </>
        )}

        {wallets.length === 0 && (
          <p className="muted empty">
            Create your first wallet to start operating.
          </p>
        )}
      </main>
    </div>
  );
}
