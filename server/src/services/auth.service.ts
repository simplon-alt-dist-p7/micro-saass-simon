import { hash, verify } from "argon2";
import {
    generateRefreshToken,
    hashRefreshToken,
    REFRESH_TOKEN_TTL_MS,
    signAccessToken,
} from "../lib/token.js";

import {
    createUser,
    findUserByEmail,
    findUserByRefreshTokenHash,
    revokeUserRefreshToken,
    updateUserRefreshToken,
} from "../repositories/user.repository.js";

export class InvalidCredentialsError extends Error {}
export class InvalidRefreshTokenError extends Error {}

// Hashed once at module load so a login with an unknown email still pays the
// cost of a password verification, instead of returning early and leaking
// which branch was taken through response timing.
const dummyPasswordHash = hash("no-such-user-password");

function createRefreshToken() {
    const refreshToken = generateRefreshToken();
    const refreshTokenHash = hashRefreshToken(refreshToken);
    const refreshTokenExpiresAt = new Date(Date.now() + REFRESH_TOKEN_TTL_MS);

    return { refreshToken, refreshTokenHash, refreshTokenExpiresAt };
}

export async function signup(email: string, password: string) {
    const passwordHash = await hash(password);
    const { refreshToken, refreshTokenHash, refreshTokenExpiresAt } =
        createRefreshToken();

    const user = await createUser({
        email,
        passwordHash,
        refreshTokenHash,
        refreshTokenExpiresAt,
    });

    const accessToken = await signAccessToken(user.id);

    return {
        accessToken,
        refreshToken,
        user: { id: user.id, email: user.email },
    };
}

export async function refresh(refreshToken: string) {
    const user = await findUserByRefreshTokenHash(
        hashRefreshToken(refreshToken),
    );

    if (
        !user?.refreshTokenExpiresAt ||
        user.refreshTokenExpiresAt < new Date()
    ) {
        throw new InvalidRefreshTokenError();
    }

    const {
        refreshToken: newRefreshToken,
        refreshTokenHash,
        refreshTokenExpiresAt,
    } = createRefreshToken();
    await updateUserRefreshToken(
        user.id,
        refreshTokenHash,
        refreshTokenExpiresAt,
    );

    const accessToken = await signAccessToken(user.id);

    return {
        accessToken,
        refreshToken: newRefreshToken,
        user: { id: user.id, email: user.email },
    };
}

export async function logout(userId: string) {
    await revokeUserRefreshToken(userId);
}

export async function login(email: string, password: string) {
    const user = await findUserByEmail(email);
    const passwordHash = user?.passwordHash ?? (await dummyPasswordHash);
    const isValidPassword = await verify(passwordHash, password);

    if (!user || !isValidPassword) {
        throw new InvalidCredentialsError();
    }

    const { refreshToken, refreshTokenHash, refreshTokenExpiresAt } =
        createRefreshToken();
    await updateUserRefreshToken(
        user.id,
        refreshTokenHash,
        refreshTokenExpiresAt,
    );

    const accessToken = await signAccessToken(user.id);

    return {
        accessToken,
        refreshToken,
        user: { id: user.id, email: user.email },
    };
}
