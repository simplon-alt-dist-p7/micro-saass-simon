import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app.js";

describe("POST /api/v1/auth/login", () => {
    const userEmail = "login-brewer@mail.com";
    const userPassword = "brewing42";

    async function signupTestUser() {
        await request(app)
            .post("/api/v1/auth/signup")
            .send({ email: userEmail, password: userPassword });
    }

    it("logs in with correct credentials", async () => {
        await signupTestUser();

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({ email: userEmail, password: userPassword });

        expect(response.status).toBe(200);
        expect(response.body.accessToken).not.toBeUndefined();
        expect(response.body.refreshToken).not.toBeUndefined();
        expect(response.body.user.email).toEqual(userEmail);
    });

    it("rejects an unknown email", async () => {
        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({ email: "unknown@mail.com", password: userPassword });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("invalid email or password");
    });

    it("rejects a wrong password with the same generic message", async () => {
        await signupTestUser();

        const response = await request(app)
            .post("/api/v1/auth/login")
            .send({ email: userEmail, password: "wrong-password" });

        expect(response.status).toBe(401);
        expect(response.body.message).toBe("invalid email or password");
    });
});
