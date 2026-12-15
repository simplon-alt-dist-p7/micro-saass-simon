import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { importRecipe, RecipeApiError } from "../../src/api/recipes";

describe("recipes api client", () => {
    const fetchMock = vi.fn();

    beforeEach(() => {
        vi.stubGlobal("fetch", fetchMock);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
        fetchMock.mockReset();
    });

    it("posts the file as multipart form data with the access token", async () => {
        const recipe = { id: "1", name: "Test Recipe" };
        fetchMock.mockResolvedValueOnce({
            ok: true,
            status: 201,
            json: () => Promise.resolve(recipe),
        });
        const file = new File(["<RECIPES></RECIPES>"], "recipe.xml", {
            type: "text/xml",
        });

        const result = await importRecipe(file, "access-token");

        expect(result).toEqual(recipe);
        const [url, options] = fetchMock.mock.calls[0];
        expect(url).toContain("/recipes");
        expect(options.headers.Authorization).toBe("Bearer access-token");
        expect(options.body).toBeInstanceOf(FormData);
    });

    it("throws RecipeApiError with the server message on failure", async () => {
        fetchMock.mockResolvedValueOnce({
            ok: false,
            status: 400,
            json: () =>
                Promise.resolve({ message: "the file is not valid XML" }),
        });
        const file = new File(["not xml"], "recipe.xml");

        await expect(importRecipe(file, "access-token")).rejects.toThrow(
            RecipeApiError,
        );
    });
});
