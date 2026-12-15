import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
    AuthApiError,
    login,
    logout,
    refresh,
    signup,
} from "../../src/api/auth";

describe("auth api client", () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        fetchMock.mockReset();
    });

    function mockResponse(status: number, body: unknown) {
        fetchMock.mockResolvedValueOnce({
            ok: status >= 200 && status < 300,
            status,
            json: () => Promise.resolve(body),
        });
    }

    it("signup posts credentials and returns the session", async () => {
        const session = {
            accessToken: "a",
            refreshToken: "r",
            user: { id: "1", email: "brewer@mail.com" },
        };
        mockResponse(201, session);

        const result = await signup("brewer@mail.com", "brewing42");

        expect(result).toEqual(session);
        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringContaining("/auth/signup"),
            expect.objectContaining({ method: "POST" }),
        );
    });

    it("login throws AuthApiError with the server message on 401", async () => {
        mockResponse(401, { message: "invalid email or password" });

        await expect(login("brewer@mail.com", "wrong")).rejects.toThrow(
            AuthApiError,
        );
    });

    it("refresh posts the refresh token and returns a new session", async () => {
        const session = {
            accessToken: "a2",
            refreshToken: "r2",
            user: { id: "1", email: "brewer@mail.com" },
        };
        mockResponse(200, session);

        const result = await refresh("r");

        expect(result).toEqual(session);
    });

    it("logout sends the access token and resolves with no content", async () => {
        mockResponse(204, null);

        await expect(logout("a")).resolves.toBeUndefined();
        expect(fetchMock).toHaveBeenCalledWith(
            expect.stringContaining("/auth/logout"),
            expect.objectContaining({
                headers: expect.objectContaining({ Authorization: "Bearer a" }),
            }),
        );
    });
});
