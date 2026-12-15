import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app.js";
import { signAccessToken } from "../../src/lib/token.js";
import { createTestBrewSession } from "../helpers/brew-session.factory.js";
import { createTestRecipe } from "../helpers/recipe.factory.js";
import { createTestUser } from "../helpers/user.factory.js";

describe("POST /api/v1/brew-sessions", () => {
    it("creates a brew session with automatic creation date", async () => {
        const testUser = await createTestUser();
        const testRecipe = await createTestRecipe();
        const accessToken = await signAccessToken(testUser.id);
        const response = await request(app)
            .post("/api/v1/brew-sessions")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ recipeId: testRecipe.id });

        expect(response.status).toBe(201);
        expect(response.body.startedAt).not.toBeUndefined();
        expect(response.body.startedAt).not.toBeNull();
    });

    it("snapshots the recipe metrics onto the brew session", async () => {
        const testUser = await createTestUser();
        const testRecipe = await createTestRecipe({
            batchSize: 23,
            boilTime: 75,
            og: 1.06,
            fg: 1.012,
        });
        const accessToken = await signAccessToken(testUser.id);
        const response = await request(app)
            .post("/api/v1/brew-sessions")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ recipeId: testRecipe.id });

        expect(response.status).toBe(201);
        expect(response.body.batchSize).toBe(23);
        expect(response.body.boilTime).toBe(75);
        expect(response.body.og).toBe(1.06);
        expect(response.body.fg).toBe(1.012);
    });

    it("snapshots the recipe ingredients and steps onto the brew session", async () => {
        const testUser = await createTestUser();
        const testRecipe = await createTestRecipe({
            ingredients: {
                create: [
                    {
                        type: "HOP",
                        name: "Cascade",
                        amount: 0.03,
                        unit: "kg",
                    },
                ],
            },
            steps: {
                create: [
                    {
                        position: 0,
                        name: "Empâtage",
                        expectedDurationMinutes: 60,
                    },
                ],
            },
        });
        const accessToken = await signAccessToken(testUser.id);
        const response = await request(app)
            .post("/api/v1/brew-sessions")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ recipeId: testRecipe.id });

        expect(response.status).toBe(201);
        expect(response.body.ingredients).toHaveLength(1);
        expect(response.body.ingredients[0]).toMatchObject({
            type: "HOP",
            name: "Cascade",
            amount: 0.03,
            unit: "kg",
        });
        expect(response.body.steps).toHaveLength(1);
        expect(response.body.steps[0]).toMatchObject({
            position: 0,
            name: "Empâtage",
            expectedDurationMinutes: 60,
        });
    });

    it("creates a brew session with empty lists when the recipe has no ingredients or steps", async () => {
        const testUser = await createTestUser();
        const testRecipe = await createTestRecipe();
        const accessToken = await signAccessToken(testUser.id);
        const response = await request(app)
            .post("/api/v1/brew-sessions")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ recipeId: testRecipe.id });

        expect(response.status).toBe(201);
        expect(response.body.ingredients).toEqual([]);
        expect(response.body.steps).toEqual([]);
    });

    it("rejects a request for a recipe that does not exist", async () => {
        const testUser = await createTestUser();
        const accessToken = await signAccessToken(testUser.id);
        const response = await request(app)
            .post("/api/v1/brew-sessions")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ recipeId: "00000000-0000-0000-0000-000000000000" });

        expect(response.status).toBe(404);
        expect(response.body.message).toBe("recipe not found");
    });

    it("tries to create a brew session with an already active session", async () => {
        const testUser = await createTestUser();
        const testRecipe = await createTestRecipe();
        await createTestBrewSession(testUser.id, testRecipe.id);
        const accessToken = await signAccessToken(testUser.id);
        const response = await request(app)
            .post("/api/v1/brew-sessions")
            .set("Authorization", `Bearer ${accessToken}`)
            .send({ recipeId: testRecipe.id });

        expect(response.status).toBe(409);
        expect(response.body.message).toBe(
            "brewing session already in progress for this user",
        );
    });

    it("handles two concurrent requests without ever returning a server error", async () => {
        const testUser = await createTestUser();
        const testRecipe = await createTestRecipe();
        const accessToken = await signAccessToken(testUser.id);

        const [first, second] = await Promise.all([
            request(app)
                .post("/api/v1/brew-sessions")
                .set("Authorization", `Bearer ${accessToken}`)
                .send({ recipeId: testRecipe.id }),
            request(app)
                .post("/api/v1/brew-sessions")
                .set("Authorization", `Bearer ${accessToken}`)
                .send({ recipeId: testRecipe.id }),
        ]);

        const statuses = [first.status, second.status].sort();
        expect(statuses).toEqual([201, 409]);
    });

    it("rejects a request without an access token", async () => {
        const testRecipe = await createTestRecipe();
        const response = await request(app)
            .post("/api/v1/brew-sessions")
            .send({ recipeId: testRecipe.id });

        expect(response.status).toBe(401);
    });
});
