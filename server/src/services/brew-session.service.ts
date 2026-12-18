import {
    createBrewSession,
    findActiveBrewSessionByUserId,
    findBrewSessionById,
} from "../repositories/brew-session.repository.js";
import { findRecipeById } from "../repositories/recipe.repository.js";

export class RecipeNotFoundError extends Error {}

export async function addBrewSession(recipeId: string, userId: string) {
    const activeSession = await findActiveBrewSessionByUserId(userId);
    if (activeSession) return undefined;

    const recipe = await findRecipeById(recipeId);
    if (!recipe) {
        throw new RecipeNotFoundError();
    }

    return await createBrewSession({
        recipeId: recipe.id,
        currentUserId: userId,
        batchSize: recipe.batchSize,
        boilTime: recipe.boilTime,
        og: recipe.og,
        fg: recipe.fg,
        ingredients: recipe.ingredients.map(({ type, name, amount, unit }) => ({
            type,
            name,
            amount,
            unit,
        })),
        steps: recipe.steps.map(
            ({ position, name, expectedDurationMinutes }) => ({
                position,
                name,
                expectedDurationMinutes,
            }),
        ),
    });
}

export async function getActiveBrewSession(userId: string) {
    return await findActiveBrewSessionByUserId(userId);
}

export async function getBrewSessionById(id: string, userId: string) {
    const session = await findBrewSessionById(id);
    if (!session || session.currentUserId !== userId) {
        return undefined;
    }
    return session;
}
