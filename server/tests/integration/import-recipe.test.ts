import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app } from "../../src/app.js";
import { signAccessToken } from "../../src/lib/token.js";
import { createTestUser } from "../helpers/user.factory.js";

function readFixture(name: string): Buffer {
    return readFileSync(
        fileURLToPath(new URL(`../fixtures/${name}`, import.meta.url)),
    );
}

describe("POST /api/v1/recipes", () => {
    it("imports a valid BeerXML file", async () => {
        const testUser = await createTestUser();
        const accessToken = await signAccessToken(testUser.id);

        const response = await request(app)
            .post("/api/v1/recipes")
            .set("Authorization", `Bearer ${accessToken}`)
            .attach(
                "file",
                readFixture("sample-recipe.xml"),
                "sample-recipe.xml",
            );

        expect(response.status).toBe(201);
        expect(response.body.name).toBe("Cascade Pale Ale");
        expect(response.body.ingredients).toHaveLength(5);
        expect(response.body.steps).toHaveLength(3);
    });

    it("rejects a file that is not a valid BeerXML recipe", async () => {
        const testUser = await createTestUser();
        const accessToken = await signAccessToken(testUser.id);

        const response = await request(app)
            .post("/api/v1/recipes")
            .set("Authorization", `Bearer ${accessToken}`)
            .attach("file", readFixture("not-beerxml.xml"), "not-beerxml.xml");

        expect(response.status).toBe(400);
        expect(response.body.message).not.toBeUndefined();
    });

    it("rejects an already used recipe name", async () => {
        const testUser = await createTestUser();
        const accessToken = await signAccessToken(testUser.id);
        await request(app)
            .post("/api/v1/recipes")
            .set("Authorization", `Bearer ${accessToken}`)
            .attach(
                "file",
                readFixture("sample-recipe.xml"),
                "sample-recipe.xml",
            );

        const response = await request(app)
            .post("/api/v1/recipes")
            .set("Authorization", `Bearer ${accessToken}`)
            .attach(
                "file",
                readFixture("sample-recipe.xml"),
                "sample-recipe.xml",
            );

        expect(response.status).toBe(409);
    });

    it("rejects a request without an access token", async () => {
        const response = await request(app)
            .post("/api/v1/recipes")
            .attach(
                "file",
                readFixture("sample-recipe.xml"),
                "sample-recipe.xml",
            );

        expect(response.status).toBe(401);
    });

    it("rejects a request without a file", async () => {
        const testUser = await createTestUser();
        const accessToken = await signAccessToken(testUser.id);

        const response = await request(app)
            .post("/api/v1/recipes")
            .set("Authorization", `Bearer ${accessToken}`);

        expect(response.status).toBe(400);
    });
});
