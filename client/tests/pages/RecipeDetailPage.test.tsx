import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it } from "vitest";
import type { Recipe } from "../../src/api/recipes";
import { RecipeDetailPage } from "../../src/pages/RecipeDetailPage";

const recipe: Recipe = {
    id: "recipe-1",
    name: "Cascade Pale Ale",
    style: "American Pale Ale",
    batchSize: 20,
    boilTime: 60,
    og: 1.052,
    fg: 1.012,
    ingredients: [
        { id: "i1", type: "HOP", name: "Cascade", amount: 0.03, unit: "kg" },
    ],
    steps: [{ position: 0, name: "Empâtage", expectedDurationMinutes: 60 }],
};

function renderDetailPage(state?: { recipe: Recipe }) {
    return render(
        <MemoryRouter
            initialEntries={[{ pathname: "/recipes/recipe-1", state }]}
        >
            <Routes>
                <Route path="/recipes/:id" element={<RecipeDetailPage />} />
            </Routes>
        </MemoryRouter>,
    );
}

describe("RecipeDetailPage", () => {
    it("displays the recipe passed via navigation state", () => {
        renderDetailPage({ recipe });

        expect(screen.getByText("Cascade Pale Ale")).toBeInTheDocument();
        expect(screen.getByText("American Pale Ale")).toBeInTheDocument();
        expect(screen.getByText("Cascade")).toBeInTheDocument();
        expect(screen.getByText("Empâtage")).toBeInTheDocument();
    });

    it("shows a fallback message when there is no recipe in the navigation state", () => {
        renderDetailPage();

        expect(screen.getByText(/recette introuvable/i)).toBeInTheDocument();
    });
});
