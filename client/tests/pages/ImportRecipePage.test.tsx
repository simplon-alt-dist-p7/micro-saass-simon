import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as recipesApi from "../../src/api/recipes";
import * as useAuthModule from "../../src/hooks/useAuth";
import { ImportRecipePage } from "../../src/pages/ImportRecipePage";

vi.mock("../../src/hooks/useAuth");
vi.mock("../../src/api/recipes");

function renderImportPage() {
    return render(
        <MemoryRouter initialEntries={["/recipes/import"]}>
            <Routes>
                <Route path="/recipes/import" element={<ImportRecipePage />} />
                <Route
                    path="/recipes/:id"
                    element={<p>Recipe detail page</p>}
                />
            </Routes>
        </MemoryRouter>,
    );
}

describe("ImportRecipePage", () => {
    beforeEach(() => {
        vi.mocked(useAuthModule.useAuth).mockReturnValue({
            user: { id: "1", email: "brewer@mail.com" },
            accessToken: "access-token",
            isLoading: false,
            signup: vi.fn(),
            login: vi.fn(),
            logout: vi.fn(),
        });
    });

    it("shows an error when no file is selected", async () => {
        renderImportPage();

        fireEvent.click(screen.getByRole("button", { name: /importer/i }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Choisis un fichier",
        );
    });

    it("imports the selected file and navigates to the recipe page", async () => {
        const recipe = { id: "recipe-1", name: "Test Recipe" };
        vi.mocked(recipesApi.importRecipe).mockResolvedValue(
            recipe as recipesApi.Recipe,
        );
        renderImportPage();

        const file = new File(["<RECIPES></RECIPES>"], "recipe.xml", {
            type: "text/xml",
        });
        fireEvent.change(screen.getByLabelText("Fichier BeerXML"), {
            target: { files: [file] },
        });
        fireEvent.click(
            screen.getByRole("button", { name: "Importer la recette" }),
        );

        await waitFor(() =>
            expect(screen.getByText("Recipe detail page")).toBeInTheDocument(),
        );
        expect(recipesApi.importRecipe).toHaveBeenCalledWith(
            file,
            "access-token",
        );
    });

    it("shows a generic error when the import fails", async () => {
        vi.mocked(recipesApi.importRecipe).mockRejectedValue(
            new recipesApi.RecipeApiError("the file is not valid XML"),
        );
        renderImportPage();

        const file = new File(["not xml"], "recipe.xml");
        fireEvent.change(screen.getByLabelText("Fichier BeerXML"), {
            target: { files: [file] },
        });
        fireEvent.click(
            screen.getByRole("button", { name: "Importer la recette" }),
        );

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "n'est pas une recette BeerXML valide",
        );
    });
});
