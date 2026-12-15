import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app.js";
import { prisma } from "../../src/lib/prisma.js";

describe("POST /api/v1/auth/logout", () => {
    async function signupTestUser() {
        const response = await request(app)
            .post("/api/v1/auth/signup")
            .send({ email: "logout-brewer@mail.com", password: "brewing42" });
        return response.body as {
            accessToken: string;
            user: { id: string };
        };
    }

    it("revokes the refresh token", async () => {
        const { accessToken, user } = await signupTestUser();

        const response = await request(app)
            .post("/api/v1/auth/logout")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(204);

        const dbUser = await prisma.user.findUniqueOrThrow({
            where: { id: user.id },
        });
        expect(dbUser.refreshTokenHash).toBeNull();
    });

    it("rejects a request without an access token", async () => {
        const response = await request(app).post("/api/v1/auth/logout");

        expect(response.status).toBe(401);
    });

    it("rejects a request with an invalid access token", async () => {
        const response = await request(app)
            .post("/api/v1/auth/logout")
            .set("Authorization", "Bearer not-a-real-token");

        expect(response.status).toBe(401);
    });
});
