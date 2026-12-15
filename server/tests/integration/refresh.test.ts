import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";

describe("POST /api/v1/auth/refresh", () => {
    async function signupTestUser() {
        const response = await request(app)
            .post("/api/v1/auth/signup")
            .send({ email: "refresh-brewer@mail.com", password: "brewing42" });
        return response.body as { refreshToken: string; user: { id: string } };
    }

    it("rotates the tokens with a valid refresh token", async () => {
        const { refreshToken } = await signupTestUser();

        const response = await request(app)
            .post("/api/v1/auth/refresh")
            .send({ refreshToken });

        expect(response.status).toBe(200);
        expect(response.body.accessToken).not.toBeUndefined();
        expect(response.body.refreshToken).not.toBeUndefined();
        expect(response.body.refreshToken).not.toBe(refreshToken);
    });

    it("rejects a refresh token already rotated away", async () => {
        const { refreshToken } = await signupTestUser();
        await request(app).post("/api/v1/auth/refresh").send({ refreshToken });

        const response = await request(app)
            .post("/api/v1/auth/refresh")
            .send({ refreshToken });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("invalid refresh token");
    });

    it("rejects an unknown refresh token", async () => {
        const response = await request(app)
            .post("/api/v1/auth/refresh")
            .send({ refreshToken: "not-a-real-token" });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("invalid refresh token");
    });

    it("rejects an expired refresh token", async () => {
        const { refreshToken, user } = await signupTestUser();
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshTokenExpiresAt: new Date(Date.now() - 1000) },
        });

        const response = await request(app)
            .post("/api/v1/auth/refresh")
            .send({ refreshToken });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("invalid refresh token");
    });
});
