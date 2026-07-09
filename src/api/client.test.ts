import { afterEach, describe, expect, it, vi } from "vitest";

import { ApiError, api, login } from "./client";

function mockFetch(status: number, body: unknown) {
  const fn = vi.fn().mockResolvedValue({
    ok: status >= 200 && status < 300,
    status,
    json: () => Promise.resolve(body),
  });
  vi.stubGlobal("fetch", fn);
  return fn;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("login", () => {
  it("sends form-encoded credentials with the username field", async () => {
    const fetchMock = mockFetch(200, { access_token: "tok-123" });

    const token = await login("luis@example.com", "secret123");

    expect(token).toBe("tok-123");
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("/api/v1/auth/login");
    expect(init.body).toBeInstanceOf(URLSearchParams);
    expect(init.body.get("username")).toBe("luis@example.com");
  });

  it("throws ApiError with the backend detail message", async () => {
    mockFetch(401, { detail: "Incorrect email or password" });

    await expect(login("luis@example.com", "wrong")).rejects.toThrowError(
      new ApiError(401, "Incorrect email or password"),
    );
  });
});

describe("authenticated requests", () => {
  it("attaches the bearer token", async () => {
    const fetchMock = mockFetch(200, []);

    await api.wallets("tok-123");

    const [, init] = fetchMock.mock.calls[0];
    expect(init.headers.Authorization).toBe("Bearer tok-123");
  });

  it("sends transfer payload with destination wallet", async () => {
    const fetchMock = mockFetch(200, {});

    await api.transfer("tok-123", 1, 2, "30.00", "rent");

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain("/api/v1/wallets/1/transfer");
    expect(JSON.parse(init.body)).toEqual({
      destination_wallet_id: 2,
      amount: "30.00",
      description: "rent",
    });
  });
});
