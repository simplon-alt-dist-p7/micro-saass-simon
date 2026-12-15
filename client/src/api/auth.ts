const API_BASE_URL =
    import.meta.env.VITE_API_URL ?? "http://localhost:3000/api/v1";

export type AuthSession = {
    accessToken: string;
    refreshToken: string;
    user: { id: string; email: string };
};

export class AuthApiError extends Error {}

async function postAuth(path: string, body?: unknown, accessToken?: string) {
    const response = await fetch(`${API_BASE_URL}/auth/${path}`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
        body: body ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
        const errorBody = await response.json().catch(() => null);
        throw new AuthApiError(errorBody?.message ?? "unexpected error");
    }

    return response.status === 204 ? undefined : response.json();
}

export async function signup(
    email: string,
    password: string,
): Promise<AuthSession> {
    return postAuth("signup", { email, password });
}

export async function login(
    email: string,
    password: string,
): Promise<AuthSession> {
    return postAuth("login", { email, password });
}

export async function refresh(refreshToken: string): Promise<AuthSession> {
    return postAuth("refresh", { refreshToken });
}

export async function logout(accessToken: string): Promise<void> {
    await postAuth("logout", undefined, accessToken);
}
