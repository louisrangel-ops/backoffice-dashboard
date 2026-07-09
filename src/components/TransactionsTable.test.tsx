import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import type { Transaction } from "../api/client";
import TransactionsTable, { isIncoming } from "./TransactionsTable";

const tx = (overrides: Partial<Transaction>): Transaction => ({
  id: 1,
  wallet_id: 1,
  type: "deposit",
  amount: "100.00",
  related_wallet_id: null,
  description: null,
  created_at: "2026-07-01T12:00:00Z",
  ...overrides,
});

describe("TransactionsTable", () => {
  it("shows an empty state without transactions", () => {
    render(<TransactionsTable transactions={[]} />);
    expect(screen.getByText("No transactions yet.")).toBeInTheDocument();
  });

  it("renders rows with type labels and signed amounts", () => {
    render(
      <TransactionsTable
        transactions={[
          tx({ id: 1, type: "deposit", amount: "100.00" }),
          tx({ id: 2, type: "withdrawal", amount: "40.00", description: "ATM" }),
        ]}
      />,
    );

    expect(screen.getByText("Deposit")).toBeInTheDocument();
    expect(screen.getByText("Withdrawal")).toBeInTheDocument();
    expect(screen.getByText("+100.00")).toBeInTheDocument();
    expect(screen.getByText("−40.00")).toBeInTheDocument();
    expect(screen.getByText("ATM")).toBeInTheDocument();
  });
});

describe("isIncoming", () => {
  it("classifies transaction direction", () => {
    expect(isIncoming("deposit")).toBe(true);
    expect(isIncoming("transfer_in")).toBe(true);
    expect(isIncoming("withdrawal")).toBe(false);
    expect(isIncoming("transfer_out")).toBe(false);
  });
});
