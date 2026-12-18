import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as brewSessionsApi from "../../src/api/brewSessions";
import type { Recipe } from "../../src/api/recipes";
import * as useAuthModule from "../../src/hooks/useAuth";
import { RecipeDetailPage } from "../../src/pages/RecipeDetailPage";

vi.mock("../../src/api/brewSessions", async (importOriginal) => ({
    ...(await importOriginal<typeof brewSessionsApi>()),
    startBrewSession: vi.fn(),
    getActiveBrewSession: vi.fn(),
}));
vi.mock("../../src/hooks/useAuth");

const testRecipe: Recipe = {
    id: "recipe-1",
    name: "Cascade Pale Ale",
    style: "American Pale Ale",
    batchSize: 20,
    boilTime: 60,
    og: 1.052,
    fg: 1.012,
    ingredients: [],
    steps: [],
};

const testSession: brewSessionsApi.BrewSession = {
    id: "session-1",
    recipeId: "recipe-1",
    recipe: { name: testRecipe.name, style: testRecipe.style },
    currentUserId: "user-1",
    startedAt: "2026-08-10T10:00:00.000Z",
    endedAt: null,
    batchSize: 20,
    boilTime: 60,
    og: 1.052,
    fg: 1.012,
    ingredients: [],
    steps: [],
};

function renderPage() {
    return render(
        <MemoryRouter
            initialEntries={[
                {
                    pathname: "/recipes/recipe-1",
                    state: { recipe: testRecipe },
                },
            ]}
        >
            <Routes>
                <Route path="/recipes/:id" element={<RecipeDetailPage />} />
                <Route
                    path="/brew-sessions/:id"
                    element={<p>Brew session page</p>}
                />
            </Routes>
        </MemoryRouter>,
    );
}

describe("RecipeDetailPage — start a brew session", () => {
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

    it("navigates to the brew session page on success", async () => {
        vi.mocked(brewSessionsApi.startBrewSession).mockResolvedValue(
            testSession,
        );

        renderPage();
        fireEvent.click(
            screen.getByRole("button", { name: "Démarrer ce brassin" }),
        );

        await waitFor(() =>
            expect(screen.getByText("Brew session page")).toBeInTheDocument(),
        );
    });

    it("shows a message and a link to the active session on conflict", async () => {
        vi.mocked(brewSessionsApi.startBrewSession).mockRejectedValue(
            new brewSessionsApi.BrewSessionApiError(
                409,
                "brewing session already in progress for this user",
            ),
        );
        vi.mocked(brewSessionsApi.getActiveBrewSession).mockResolvedValue({
            ...testSession,
            id: "active-session",
        });

        renderPage();
        fireEvent.click(
            screen.getByRole("button", { name: "Démarrer ce brassin" }),
        );

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Tu as déjà un brassin en cours.",
        );
        expect(
            screen.getByRole("link", { name: "Voir le brassin en cours" }),
        ).toHaveAttribute("href", "/brew-sessions/active-session");
    });

    it("shows a generic error message on other failures", async () => {
        vi.mocked(brewSessionsApi.startBrewSession).mockRejectedValue(
            new brewSessionsApi.BrewSessionApiError(404, "recipe not found"),
        );

        renderPage();
        fireEvent.click(
            screen.getByRole("button", { name: "Démarrer ce brassin" }),
        );

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Impossible de démarrer ce brassin pour le moment.",
        );
    });

    it("disables the button while the request is in flight", async () => {
        let resolveRequest: (session: brewSessionsApi.BrewSession) => void =
            () => {};
        vi.mocked(brewSessionsApi.startBrewSession).mockReturnValue(
            new Promise<brewSessionsApi.BrewSession>((resolve) => {
                resolveRequest = resolve;
            }),
        );

        renderPage();
        const button = screen.getByRole("button", {
            name: "Démarrer ce brassin",
        });
        fireEvent.click(button);

        expect(button).toBeDisabled();
        resolveRequest(testSession);
    });
});
