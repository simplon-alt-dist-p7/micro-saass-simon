import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as useAuthModule from "../../src/hooks/useAuth";
import { LoginPage } from "../../src/pages/LoginPage";

vi.mock("../../src/hooks/useAuth");

function renderLoginPage() {
    return render(
        <MemoryRouter>
            <LoginPage />
        </MemoryRouter>,
    );
}

describe("LoginPage", () => {
    const login = vi.fn();

    beforeEach(() => {
        login.mockReset();
        vi.mocked(useAuthModule.useAuth).mockReturnValue({
            user: null,
            accessToken: null,
            isLoading: false,
            signup: vi.fn(),
            login,
            logout: vi.fn(),
        });
    });

    it("shows the same generic error for an unknown email and a wrong password", async () => {
        login.mockRejectedValue(new Error("invalid email or password"));
        renderLoginPage();

        fireEvent.change(screen.getByLabelText("Email"), {
            target: { value: "brewer@mail.com" },
        });
        fireEvent.change(screen.getByLabelText("Mot de passe"), {
            target: { value: "wrong" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Email ou mot de passe incorrect",
        );
    });

    it("calls login with the entered credentials", async () => {
        login.mockResolvedValue(undefined);
        renderLoginPage();

        fireEvent.change(screen.getByLabelText("Email"), {
            target: { value: "brewer@mail.com" },
        });
        fireEvent.change(screen.getByLabelText("Mot de passe"), {
            target: { value: "brewing42" },
        });
        fireEvent.click(screen.getByRole("button", { name: "Se connecter" }));

        await waitFor(() =>
            expect(login).toHaveBeenCalledWith("brewer@mail.com", "brewing42"),
        );
    });
});
