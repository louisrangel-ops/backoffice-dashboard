import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import WalletCard from "./WalletCard";

const wallet = {
  id: 7,
  currency: "USD",
  balance: "1250.00",
  created_at: "2026-07-01T12:00:00Z",
};

describe("WalletCard", () => {
  it("renders currency and balance", () => {
    render(<WalletCard wallet={wallet} selected={false} onSelect={() => {}} />);
    expect(screen.getByText("USD")).toBeInTheDocument();
    expect(screen.getByText("1250.00")).toBeInTheDocument();
    expect(screen.getByText("Wallet #7")).toBeInTheDocument();
  });

  it("notifies selection with the wallet id", () => {
    const onSelect = vi.fn();
    render(<WalletCard wallet={wallet} selected={false} onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button"));
    expect(onSelect).toHaveBeenCalledWith(7);
  });

  it("marks the selected card as pressed", () => {
    render(<WalletCard wallet={wallet} selected onSelect={() => {}} />);
    expect(screen.getByRole("button")).toHaveAttribute("aria-pressed", "true");
  });
});
