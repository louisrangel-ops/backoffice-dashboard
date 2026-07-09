const API_URL: string = import.meta.env.VITE_API_URL ?? "http://localhost:8000";

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

export interface User {
  id: number;
  email: string;
  full_name: string;
}

export interface Wallet {
  id: number;
  currency: string;
  balance: string;
  created_at: string;
}

export type TransactionType =
  | "deposit"
  | "withdrawal"
  | "transfer_in"
  | "transfer_out";

export interface Transaction {
  id: number;
  wallet_id: number;
  type: TransactionType;
  amount: string;
  related_wallet_id: number | null;
  description: string | null;
  created_at: string;
}

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${API_URL}${path}`, init);
  if (!response.ok) {
    let detail = `HTTP ${response.status}`;
    try {
      const body = await response.json();
      if (typeof body.detail === "string") detail = body.detail;
    } catch {
      // keep the generic message
    }
    throw new ApiError(response.status, detail);
  }
  return response.json() as Promise<T>;
}

function authed(token: string): HeadersInit {
  return { Authorization: `Bearer ${token}` };
}

function authedJson(token: string): HeadersInit {
  return { ...authed(token), "Content-Type": "application/json" };
}

export function register(
  email: string,
  fullName: string,
  password: string,
): Promise<User> {
  return request("/api/v1/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, full_name: fullName, password }),
  });
}

export async function login(email: string, password: string): Promise<string> {
  // The backend uses OAuth2PasswordRequestForm: form-encoded, username field.
  const body = new URLSearchParams({ username: email, password });
  const data = await request<{ access_token: string }>("/api/v1/auth/login", {
    method: "POST",
    body,
  });
  return data.access_token;
}

export const api = {
  me: (token: string) =>
    request<User>("/api/v1/users/me", { headers: authed(token) }),

  wallets: (token: string) =>
    request<Wallet[]>("/api/v1/wallets", { headers: authed(token) }),

  createWallet: (token: string, currency: string) =>
    request<Wallet>("/api/v1/wallets", {
      method: "POST",
      headers: authedJson(token),
      body: JSON.stringify({ currency }),
    }),

  transactions: (token: string, walletId: number, limit = 50, offset = 0) =>
    request<Transaction[]>(
      `/api/v1/wallets/${walletId}/transactions?limit=${limit}&offset=${offset}`,
      { headers: authed(token) },
    ),

  deposit: (token: string, walletId: number, amount: string, description?: string) =>
    request<Transaction>(`/api/v1/wallets/${walletId}/deposit`, {
      method: "POST",
      headers: authedJson(token),
      body: JSON.stringify({ amount, description: description || null }),
    }),

  withdraw: (token: string, walletId: number, amount: string, description?: string) =>
    request<Transaction>(`/api/v1/wallets/${walletId}/withdraw`, {
      method: "POST",
      headers: authedJson(token),
      body: JSON.stringify({ amount, description: description || null }),
    }),

  transfer: (
    token: string,
    walletId: number,
    destinationWalletId: number,
    amount: string,
    description?: string,
  ) =>
    request<Transaction>(`/api/v1/wallets/${walletId}/transfer`, {
      method: "POST",
      headers: authedJson(token),
      body: JSON.stringify({
        destination_wallet_id: destinationWalletId,
        amount,
        description: description || null,
      }),
    }),
};
