import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as brewSessionsApi from "../../src/api/brewSessions";
import * as useAuthModule from "../../src/hooks/useAuth";
import { BrewSessionPage } from "../../src/pages/BrewSessionPage";

vi.mock("../../src/api/brewSessions", async (importOriginal) => ({
    ...(await importOriginal<typeof brewSessionsApi>()),
    getBrewSessionById: vi.fn(),
}));
vi.mock("../../src/hooks/useAuth");

const testSession: brewSessionsApi.BrewSession = {
    id: "session-1",
    recipeId: "recipe-1",
    recipe: { name: "Dublin Dry Stout", style: "Dry Stout" },
    currentUserId: "user-1",
    startedAt: "2026-08-10T10:00:00.000Z",
    endedAt: null,
    batchSize: 20,
    boilTime: 75,
    og: 1.044,
    fg: 1.01,
    ingredients: [],
    steps: [],
};

function renderPage() {
    return render(
        <MemoryRouter initialEntries={["/brew-sessions/session-1"]}>
            <Routes>
                <Route
                    path="/brew-sessions/:id"
                    element={<BrewSessionPage />}
                />
            </Routes>
        </MemoryRouter>,
    );
}

describe("BrewSessionPage", () => {
    beforeEach(() => {
        vi.mocked(useAuthModule.useAuth).mockReturnValue({
            user: { id: "user-1", email: "brewer@mail.com" },
            accessToken: "access-token",
            isLoading: false,
            signup: vi.fn(),
            login: vi.fn(),
            logout: vi.fn(),
        });
    });

    it("shows a loading state then the brew session once loaded", async () => {
        vi.mocked(brewSessionsApi.getBrewSessionById).mockResolvedValue(
            testSession,
        );

        renderPage();

        expect(screen.getByText("Chargement du brassin…")).toBeInTheDocument();
        expect(await screen.findByText("Dublin Dry Stout")).toBeInTheDocument();
        expect(screen.getByText("Dry Stout")).toBeInTheDocument();
        expect(
            screen.getByText("démarré le 10 août 2026", { exact: false }),
        ).toBeInTheDocument();
    });

    it("shows a not-found state when the session does not exist", async () => {
        vi.mocked(brewSessionsApi.getBrewSessionById).mockRejectedValue(
            new Error("brewing session not found"),
        );

        renderPage();

        expect(
            await screen.findByText("Brassin introuvable."),
        ).toBeInTheDocument();
    });

    it("shows the same not-found state on a network error", async () => {
        vi.mocked(brewSessionsApi.getBrewSessionById).mockRejectedValue(
            new TypeError("Failed to fetch"),
        );

        renderPage();

        expect(
            await screen.findByText("Brassin introuvable."),
        ).toBeInTheDocument();
    });
});
