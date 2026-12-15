import { prisma } from "../lib/prisma.js";

export type BrewSessionSnapshot = {
    recipeId: string;
    currentUserId: string;
    batchSize: number;
    boilTime: number;
    og: number;
    fg: number;
};

export async function createBrewSession(snapshot: BrewSessionSnapshot) {
    return await prisma.brewSession.create({ data: snapshot });
}

export async function findActiveBrewSessionByUserId(userId: string) {
    return await prisma.brewSession.findFirst({
        where: { currentUserId: userId, endedAt: null },
    });
}
