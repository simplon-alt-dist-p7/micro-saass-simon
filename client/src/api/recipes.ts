const API_BASE_URL =
    import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1";

export type IngredientType = "FERMENTABLE" | "HOP" | "YEAST" | "MISC";

export type RecipeIngredient = {
    id: string;
    type: IngredientType;
    name: string;
    amount: number;
    unit: string;
};

export type RecipeStep = {
    position: number;
    name: string;
    expectedDurationMinutes: number;
};

export type Recipe = {
    id: string;
    name: string;
    style: string;
    batchSize: number;
    boilTime: number;
    og: number;
    fg: number;
    ingredients: RecipeIngredient[];
    steps: RecipeStep[];
};

export class RecipeApiError extends Error {}

export async function importRecipe(
    file: File,
    accessToken: string,
): Promise<Recipe> {
    const body = new FormData();
    body.append("file", file);

    const response = await fetch(`${API_BASE_URL}/recipes`, {
        method: "POST",
        headers: { Authorization: `Bearer ${accessToken}` },
        body,
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new RecipeApiError(errorBody?.message ?? "unexpected error");
    }

    return response.json();
}
