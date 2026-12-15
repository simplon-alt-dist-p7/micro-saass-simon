import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { InvalidBeerXmlError, parseBeerXml } from "../../src/lib/beerxml.js";

function readFixture(name: string): string {
    return readFileSync(
        fileURLToPath(new URL(`../fixtures/${name}`, import.meta.url)),
        "utf-8",
    );
}

describe("parseBeerXml", () => {
    it("parses the recipe's scalar fields", () => {
        const recipe = parseBeerXml(readFixture("sample-recipe.xml"));

        expect(recipe.name).toBe("Cascade Pale Ale");
        expect(recipe.style).toBe("American Pale Ale");
        expect(recipe.batchSize).toBe(20);
        expect(recipe.boilTime).toBe(60);
        expect(recipe.og).toBe(1.052);
        expect(recipe.fg).toBe(1.012);
    });

    it("parses all 4 ingredient categories", () => {
        const recipe = parseBeerXml(readFixture("sample-recipe.xml"));

        expect(recipe.ingredients).toEqual(
            expect.arrayContaining([
                {
                    type: "FERMENTABLE",
                    name: "Pale Malt",
                    amount: 4.5,
                    unit: "kg",
                },
                {
                    type: "FERMENTABLE",
                    name: "Crystal 60L",
                    amount: 0.4,
                    unit: "kg",
                },
                { type: "HOP", name: "Cascade", amount: 0.03, unit: "kg" },
                { type: "YEAST", name: "American Ale", amount: 0.1, unit: "l" },
                { type: "MISC", name: "Irish Moss", amount: 0.005, unit: "kg" },
            ]),
        );
        expect(recipe.ingredients).toHaveLength(5);
    });

    it("flattens mash steps, boil and fermentation into a single step list", () => {
        const recipe = parseBeerXml(readFixture("sample-recipe.xml"));

        expect(recipe.steps).toEqual([
            { name: "Empâtage", expectedDurationMinutes: 60 },
            { name: "Ébullition", expectedDurationMinutes: 60 },
            {
                name: "Fermentation primaire",
                expectedDurationMinutes: 14 * 24 * 60,
            },
        ]);
    });

    it("rejects malformed XML", () => {
        expect(() => parseBeerXml("<RECIPES><RECIPE>")).toThrow(
            InvalidBeerXmlError,
        );
    });

    it("rejects well-formed XML that is not a BeerXML recipe", () => {
        expect(() => parseBeerXml(readFixture("not-beerxml.xml"))).toThrow(
            InvalidBeerXmlError,
        );
    });
});
