import type { IngredientType } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export type BrewSessionSnapshot = {
    recipeId: string;
    currentUserId: string;
    batchSize: number;
    boilTime: number;
    og: number;
    fg: number;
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

export async function createBrewSession(snapshot: BrewSessionSnapshot) {
    const { ingredients, steps, ...scalars } = snapshot;
    return await prisma.brewSession.create({
        data: {
            ...scalars,
            ingredients: { create: ingredients },
            steps: { create: steps },
        },
        include: { ingredients: true, steps: true },
    });
}

export async function findActiveBrewSessionByUserId(userId: string) {
    return await prisma.brewSession.findFirst({
        where: { currentUserId: userId, endedAt: null },
    });
}
