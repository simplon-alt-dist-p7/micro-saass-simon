import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";
import { ProtectedRoute } from "../../src/components/ProtectedRoute";
import * as useAuthModule from "../../src/hooks/useAuth";

vi.mock("../../src/hooks/useAuth");

function renderProtectedRoute() {
    return render(
        <MemoryRouter initialEntries={["/"]}>
            <Routes>
                <Route path="/login" element={<p>Login page</p>} />
                <Route element={<ProtectedRoute />}>
                    <Route path="/" element={<p>Protected content</p>} />
                </Route>
            </Routes>
        </MemoryRouter>,
    );
}

describe("ProtectedRoute", () => {
    it("shows a loading state while the session is being resolved", () => {
        vi.mocked(useAuthModule.useAuth).mockReturnValue({
            user: null,
            accessToken: null,
            isLoading: true,
            signup: vi.fn(),
            login: vi.fn(),
            logout: vi.fn(),
        });

        renderProtectedRoute();

        expect(screen.getByText("Chargement…")).toBeInTheDocument();
    });

    it("redirects to /login when there is no session", () => {
        vi.mocked(useAuthModule.useAuth).mockReturnValue({
            user: null,
            accessToken: null,
            isLoading: false,
            signup: vi.fn(),
            login: vi.fn(),
            logout: vi.fn(),
        });

        renderProtectedRoute();

        expect(screen.getByText("Login page")).toBeInTheDocument();
    });

    it("renders the protected content when there is a session", () => {
        vi.mocked(useAuthModule.useAuth).mockReturnValue({
            user: { id: "1", email: "brewer@mail.com" },
            accessToken: "token-1",
            isLoading: false,
            signup: vi.fn(),
            login: vi.fn(),
            logout: vi.fn(),
        });

        renderProtectedRoute();

        expect(screen.getByText("Protected content")).toBeInTheDocument();
    });
});
