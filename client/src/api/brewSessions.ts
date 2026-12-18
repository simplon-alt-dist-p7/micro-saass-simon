import type { IngredientType } from "./recipes";

const API_BASE_URL =
    import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1";

export type BrewSessionIngredient = {
    id: string;
    type: IngredientType;
    name: string;
    amount: number;
    unit: string;
};

export type BrewSessionStep = {
    id: string;
    position: number;
    name: string;
    expectedDurationMinutes: number;
    completedAt: string | null;
};

export type BrewSession = {
    id: string;
    recipeId: string;
    recipe: { name: string; style: string };
    currentUserId: string;
    startedAt: string;
    endedAt: string | null;
    batchSize: number;
    boilTime: number;
    og: number;
    fg: number;
    ingredients: BrewSessionIngredient[];
    steps: BrewSessionStep[];
};

export class BrewSessionApiError extends Error {
    status: number;

    constructor(status: number, message: string) {
        super(message);
        this.status = status;
    }
}

async function parseOrThrow(response: Response): Promise<BrewSession> {
    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new BrewSessionApiError(
            response.status,
            errorBody?.message ?? "unexpected error",
        );
    }
    return response.json();
}

export async function startBrewSession(
    recipeId: string,
    accessToken: string,
): Promise<BrewSession> {
    const response = await fetch(`${API_BASE_URL}/brew-sessions`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify({ recipeId }),
    });
    return parseOrThrow(response);
}

export async function getActiveBrewSession(
    accessToken: string,
): Promise<BrewSession> {
    const response = await fetch(`${API_BASE_URL}/brew-sessions/active`, {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    return parseOrThrow(response);
}

export async function getBrewSessionById(
    id: string,
    accessToken: string,
): Promise<BrewSession> {
    const response = await fetch(`${API_BASE_URL}/brew-sessions/${id}`, {
        headers: { Authorization: `Bearer ${accessToken}` },
    });
    return parseOrThrow(response);
}
