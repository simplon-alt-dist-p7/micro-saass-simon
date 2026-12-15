import { prisma } from "../../src/lib/prisma.js";

export async function createTestBrewSession(userId: string, recipeId: string) {
    const testBrewSession = await prisma.brewSession.create({
        data: {
            currentUserId: userId,
            recipeId,
            batchSize: 20,
            boilTime: 60,
            og: 1.05,
            fg: 1.01,
        },
    });
    return testBrewSession;
}
