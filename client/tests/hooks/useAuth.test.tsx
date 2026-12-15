import { act, renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import * as authApi from "../../src/api/auth";
import { AuthProvider, useAuth } from "../../src/hooks/useAuth";

vi.mock("../../src/api/auth");

const session = {
    accessToken: "access-1",
    refreshToken: "refresh-1",
    user: { id: "user-1", email: "brewer@mail.com" },
};

function wrapper({ children }: { children: ReactNode }) {
    return <AuthProvider>{children}</AuthProvider>;
}

describe("useAuth", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    afterEach(() => {
        vi.resetAllMocks();
    });

    it("starts with no user once there is no stored refresh token", async () => {
        const { result } = renderHook(() => useAuth(), { wrapper });

        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.user).toBeNull();
    });

    it("restores the session from a stored refresh token", async () => {
        localStorage.setItem("beerme.refreshToken", "refresh-1");
        vi.mocked(authApi.refresh).mockResolvedValue(session);

        const { result } = renderHook(() => useAuth(), { wrapper });

        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.user).toEqual(session.user);
    });

    it("drops an invalid stored refresh token", async () => {
        localStorage.setItem("beerme.refreshToken", "stale-token");
        vi.mocked(authApi.refresh).mockRejectedValue(
            new authApi.AuthApiError("invalid refresh token"),
        );

        const { result } = renderHook(() => useAuth(), { wrapper });

        await waitFor(() => expect(result.current.isLoading).toBe(false));
        expect(result.current.user).toBeNull();
        expect(localStorage.getItem("beerme.refreshToken")).toBeNull();
    });

    it("logs in and stores the refresh token", async () => {
        vi.mocked(authApi.login).mockResolvedValue(session);
        const { result } = renderHook(() => useAuth(), { wrapper });
        await waitFor(() => expect(result.current.isLoading).toBe(false));

        await act(() => result.current.login("brewer@mail.com", "brewing42"));

        expect(result.current.user).toEqual(session.user);
        expect(localStorage.getItem("beerme.refreshToken")).toBe("refresh-1");
    });

    it("logs out and clears the stored refresh token", async () => {
        vi.mocked(authApi.login).mockResolvedValue(session);
        vi.mocked(authApi.logout).mockResolvedValue(undefined);
        const { result } = renderHook(() => useAuth(), { wrapper });
        await waitFor(() => expect(result.current.isLoading).toBe(false));
        await act(() => result.current.login("brewer@mail.com", "brewing42"));

        await act(() => result.current.logout());

        expect(result.current.user).toBeNull();
        expect(localStorage.getItem("beerme.refreshToken")).toBeNull();
    });
});
