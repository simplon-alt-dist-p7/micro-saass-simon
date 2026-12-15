import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma.js";

export async function createUser(user: Prisma.UserCreateInput) {
    return await prisma.user.create({
        data: user,
    });
}

export async function findUserByEmail(email: string) {
    return await prisma.user.findUnique({ where: { email } });
}

export async function findUserByRefreshTokenHash(refreshTokenHash: string) {
    return await prisma.user.findFirst({ where: { refreshTokenHash } });
}

export async function updateUserRefreshToken(
    userId: string,
    refreshTokenHash: string,
    refreshTokenExpiresAt: Date,
) {
    return await prisma.user.update({
        where: { id: userId },
        data: { refreshTokenHash, refreshTokenExpiresAt },
    });
}

export async function revokeUserRefreshToken(userId: string) {
    return await prisma.user.update({
        where: { id: userId },
        data: { refreshTokenHash: null, refreshTokenExpiresAt: null },
    });
}
