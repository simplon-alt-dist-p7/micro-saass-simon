import { XMLParser, XMLValidator } from "fast-xml-parser";

export class InvalidBeerXmlError extends Error {}

export type IngredientType = "FERMENTABLE" | "HOP" | "YEAST" | "MISC";

export type ParsedIngredient = {
    type: IngredientType;
    name: string;
    amount: number;
    unit: string;
};

export type ParsedStep = {
    name: string;
    expectedDurationMinutes: number;
};

export type ParsedRecipe = {
    name: string;
    style: string;
    batchSize: number;
    boilTime: number;
    og: number;
    fg: number;
    ingredients: ParsedIngredient[];
    steps: ParsedStep[];
};

// The XML->JS shape is inherently dynamic (any tag can hold text, a nested
// object, or be missing); typed accessors below narrow it field by field
// instead of trusting `any` throughout the parsing.
type XmlNode = Record<string, unknown>;

const ARRAY_PATHS = new Set([
    "RECIPES.RECIPE",
    "RECIPES.RECIPE.FERMENTABLES.FERMENTABLE",
    "RECIPES.RECIPE.HOPS.HOP",
    "RECIPES.RECIPE.YEASTS.YEAST",
    "RECIPES.RECIPE.MISCS.MISC",
    "RECIPES.RECIPE.MASH.MASH_STEPS.MASH_STEP",
]);

const parser = new XMLParser({
    ignoreAttributes: true,
    isArray: (_tagName, jPath) =>
        typeof jPath === "string" && ARRAY_PATHS.has(jPath),
});

function asNode(value: unknown): XmlNode {
    return typeof value === "object" && value !== null
        ? (value as XmlNode)
        : {};
}

function asNodeArray(value: unknown): XmlNode[] {
    return Array.isArray(value) ? value.map(asNode) : [];
}

function asString(value: unknown, fallback = ""): string {
    return value === undefined || value === null ? fallback : String(value);
}

function asNumber(value: unknown, fallback = 0): number {
    const num = Number(value);
    return Number.isFinite(num) ? num : fallback;
}

function isWeightAmount(item: XmlNode): boolean {
    return asString(item.AMOUNT_IS_WEIGHT).toUpperCase() === "TRUE";
}

function weightOrVolumeUnit(item: XmlNode): string {
    return isWeightAmount(item) ? "kg" : "l";
}

function parseIngredientGroup(
    recipe: XmlNode,
    groupKey: string,
    itemKey: string,
    type: IngredientType,
    unit: (item: XmlNode) => string,
): ParsedIngredient[] {
    const group = asNode(recipe[groupKey]);
    return asNodeArray(group[itemKey]).map((item) => ({
        type,
        name: asString(item.NAME),
        amount: asNumber(item.AMOUNT),
        unit: unit(item),
    }));
}

function parseSteps(recipe: XmlNode): ParsedStep[] {
    const mash = asNode(recipe.MASH);
    const mashSteps = asNode(mash.MASH_STEPS);
    const steps: ParsedStep[] = asNodeArray(mashSteps.MASH_STEP).map(
        (step) => ({
            name: asString(step.NAME),
            expectedDurationMinutes: Math.round(asNumber(step.STEP_TIME)),
        }),
    );

    const boilTime = asNumber(recipe.BOIL_TIME);
    if (boilTime > 0) {
        steps.push({
            name: "Ébullition",
            expectedDurationMinutes: Math.round(boilTime),
        });
    }

    const primaryAgeDays = asNumber(recipe.PRIMARY_AGE);
    if (primaryAgeDays > 0) {
        steps.push({
            name: "Fermentation primaire",
            expectedDurationMinutes: Math.round(primaryAgeDays * 24 * 60),
        });
    }

    const secondaryAgeDays = asNumber(recipe.SECONDARY_AGE);
    if (secondaryAgeDays > 0) {
        steps.push({
            name: "Fermentation secondaire",
            expectedDurationMinutes: Math.round(secondaryAgeDays * 24 * 60),
        });
    }

    return steps;
}

export function parseBeerXml(xml: string): ParsedRecipe {
    const validation = XMLValidator.validate(xml);
    if (validation !== true) {
        throw new InvalidBeerXmlError("the file is not valid XML");
    }

    const parsed = asNode(parser.parse(xml));
    const recipes = asNodeArray(asNode(parsed.RECIPES).RECIPE);
    const recipe = recipes[0];

    if (!recipe?.NAME) {
        throw new InvalidBeerXmlError("the file is not a valid BeerXML recipe");
    }

    const style = asNode(recipe.STYLE);

    return {
        name: asString(recipe.NAME),
        style: asString(style.NAME, asString(recipe.TYPE, "Unknown")),
        batchSize: asNumber(recipe.BATCH_SIZE),
        boilTime: Math.round(asNumber(recipe.BOIL_TIME)),
        og: asNumber(recipe.OG ?? recipe.EST_OG),
        fg: asNumber(recipe.FG ?? recipe.EST_FG),
        ingredients: [
            ...parseIngredientGroup(
                recipe,
                "FERMENTABLES",
                "FERMENTABLE",
                "FERMENTABLE",
                () => "kg",
            ),
            ...parseIngredientGroup(recipe, "HOPS", "HOP", "HOP", () => "kg"),
            ...parseIngredientGroup(
                recipe,
                "YEASTS",
                "YEAST",
                "YEAST",
                weightOrVolumeUnit,
            ),
            ...parseIngredientGroup(
                recipe,
                "MISCS",
                "MISC",
                "MISC",
                weightOrVolumeUnit,
            ),
        ],
        steps: parseSteps(recipe),
    };
}
