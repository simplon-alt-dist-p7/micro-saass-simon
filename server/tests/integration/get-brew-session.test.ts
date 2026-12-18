import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app.js";
import { signAccessToken } from "../../src/lib/token.js";
import { createTestBrewSession } from "../helpers/brew-session.factory.js";
import { createTestRecipe } from "../helpers/recipe.factory.js";
import { createTestUser } from "../helpers/user.factory.js";

describe("GET /api/v1/brew-sessions/active", () => {
    it("returns the active brew session for the current user", async () => {
        const testUser = await createTestUser();
        const testRecipe = await createTestRecipe({ name: "Active Ale" });
        await createTestBrewSession(testUser.id, testRecipe.id);
        const accessToken = await signAccessToken(testUser.id);

        const response = await request(app)
            .get("/api/v1/brew-sessions/active")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.currentUserId).toBe(testUser.id);
        expect(response.body.recipe).toMatchObject({
            name: "Active Ale",
            style: "American IPA",
        });
    });

    it("rejects when the user has no active brew session", async () => {
        const testUser = await createTestUser();
        const accessToken = await signAccessToken(testUser.id);

        const response = await request(app)
            .get("/api/v1/brew-sessions/active")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("no active brewing session");
    });

    it("rejects a request without an access token", async () => {
        const response = await request(app).get("/api/v1/brew-sessions/active");

        expect(response.status).toBe(401);
    });
});

describe("GET /api/v1/brew-sessions/:id", () => {
    it("returns the brew session when it belongs to the current user", async () => {
        const testUser = await createTestUser();
        const testRecipe = await createTestRecipe({ name: "Owned Ale" });
        const testBrewSession = await createTestBrewSession(
            testUser.id,
            testRecipe.id,
        );
        const accessToken = await signAccessToken(testUser.id);

        const response = await request(app)
            .get(`/api/v1/brew-sessions/${testBrewSession.id}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(200);
        expect(response.body.id).toBe(testBrewSession.id);
        expect(response.body.recipe).toMatchObject({
            name: "Owned Ale",
            style: "American IPA",
        });
    });

    it("rejects when the brew session does not exist", async () => {
        const testUser = await createTestUser();
        const accessToken = await signAccessToken(testUser.id);

        const response = await request(app)
            .get("/api/v1/brew-sessions/00000000-0000-0000-0000-000000000000")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("brewing session not found");
    });

    it("rejects when the brew session belongs to another user, without revealing it exists", async () => {
        const owner = await createTestUser();
        const otherUser = await createTestUser();
        const testRecipe = await createTestRecipe();
        const testBrewSession = await createTestBrewSession(
            owner.id,
            testRecipe.id,
        );
        const accessToken = await signAccessToken(otherUser.id);

        const response = await request(app)
            .get(`/api/v1/brew-sessions/${testBrewSession.id}`)
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("brewing session not found");
    });

    it("rejects a malformed id the same way as a missing one", async () => {
        const testUser = await createTestUser();
        const accessToken = await signAccessToken(testUser.id);

        const response = await request(app)
            .get("/api/v1/brew-sessions/not-a-uuid")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("brewing session not found");
    });

    it("rejects a request without an access token", async () => {
        const response = await request(app).get(
            "/api/v1/brew-sessions/00000000-0000-0000-0000-000000000000",
        );

        expect(response.status).toBe(401);
    });
});
