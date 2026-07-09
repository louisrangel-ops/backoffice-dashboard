import { act, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { AuthProvider, useAuth } from "./AuthContext";

function Probe() {
  const { token, user, signIn, signOut } = useAuth();
  return (
    <div>
      <span data-testid="token">{token ?? "none"}</span>
      <span data-testid="user">{user?.email ?? "none"}</span>
      <button onClick={() => signIn("luis@example.com", "secret123")}>go</button>
      <button onClick={signOut}>out</button>
    </div>
  );
}

afterEach(() => {
  vi.unstubAllGlobals();
  localStorage.clear();
});

describe("AuthContext", () => {
  it("stores the token and loads the user on sign in", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockImplementation((url: string) => {
        if (String(url).includes("/auth/login")) {
          return Promise.resolve({
            ok: true,
            status: 200,
            json: () => Promise.resolve({ access_token: "tok-abc" }),
          });
        }
        return Promise.resolve({
          ok: true,
          status: 200,
          json: () =>
            Promise.resolve({ id: 1, email: "luis@example.com", full_name: "Luis" }),
        });
      }),
    );

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );

    await act(async () => {
      screen.getByText("go").click();
    });

    expect(screen.getByTestId("token")).toHaveTextContent("tok-abc");
    expect(screen.getByTestId("user")).toHaveTextContent("luis@example.com");
    expect(localStorage.getItem("backoffice.token")).toBe("tok-abc");
  });

  it("clears everything on sign out", async () => {
    localStorage.setItem("backoffice.token", "stale");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: true,
        status: 200,
        json: () =>
          Promise.resolve({ id: 1, email: "luis@example.com", full_name: "Luis" }),
      }),
    );

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );

    await act(async () => {
      screen.getByText("out").click();
    });

    expect(screen.getByTestId("token")).toHaveTextContent("none");
    expect(localStorage.getItem("backoffice.token")).toBeNull();
  });

  it("signs out automatically when the token is rejected", async () => {
    localStorage.setItem("backoffice.token", "expired");
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({
        ok: false,
        status: 401,
        json: () => Promise.resolve({ detail: "Could not validate credentials" }),
      }),
    );

    render(
      <AuthProvider>
        <Probe />
      </AuthProvider>,
    );

    await act(async () => {
      await Promise.resolve();
    });

    expect(screen.getByTestId("token")).toHaveTextContent("none");
    expect(localStorage.getItem("backoffice.token")).toBeNull();
  });
});
