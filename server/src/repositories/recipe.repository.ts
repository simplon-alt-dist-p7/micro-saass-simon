import type { IngredientType } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export async function findRecipeById(id: string) {
    return await prisma.recipe.findUnique({
        where: { id },
        include: { ingredients: true, steps: true },
    });
}

export type NewRecipe = {
    name: string;
    style: string;
    batchSize: number;
    boilTime: number;
    og: number;
    fg: number;
    importedByUserId: string;
    ingredients: {
        type: IngredientType;
        name: string;
        amount: number;
        unit: string;
    }[];
    steps: {
        position: number;
        name: string;
        expectedDurationMinutes: number;
    }[];
};

export async function createRecipe(recipe: NewRecipe) {
    return await prisma.recipe.create({
        data: {
            ...recipe,
            ingredients: { create: recipe.ingredients },
            steps: { create: recipe.steps },
        },
        include: { ingredients: true, steps: true },
    });
}
