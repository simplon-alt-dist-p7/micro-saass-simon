import { prisma } from "../lib/prisma.js";

export async function findRecipeById(id: string) {
    return await prisma.recipe.findUnique({ where: { id } });
}
