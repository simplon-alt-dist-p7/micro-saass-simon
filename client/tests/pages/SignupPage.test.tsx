import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import * as useAuthModule from "../../src/hooks/useAuth";
import { SignupPage } from "../../src/pages/SignupPage";

vi.mock("../../src/hooks/useAuth");

function renderSignupPage() {
    return render(
        <MemoryRouter>
            <SignupPage />
        </MemoryRouter>,
    );
}

describe("SignupPage", () => {
    const signup = vi.fn();

    beforeEach(() => {
        signup.mockReset();
        vi.mocked(useAuthModule.useAuth).mockReturnValue({
            user: null,
            accessToken: null,
            isLoading: false,
            signup,
            login: vi.fn(),
            logout: vi.fn(),
        });
    });

    it("rejects a password shorter than 8 characters without calling the API", async () => {
        renderSignupPage();

        fireEvent.change(screen.getByLabelText("Email"), {
            target: { value: "brewer@mail.com" },
        });
        fireEvent.change(screen.getByLabelText("Mot de passe"), {
            target: { value: "short" },
        });
        fireEvent.click(
            screen.getByRole("button", { name: "Créer le compte" }),
        );

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "au moins 8 caractères",
        );
        expect(signup).not.toHaveBeenCalled();
    });

    it("shows a generic error when signup fails", async () => {
        signup.mockRejectedValue(new Error("email is already used"));
        renderSignupPage();

        fireEvent.change(screen.getByLabelText("Email"), {
            target: { value: "brewer@mail.com" },
        });
        fireEvent.change(screen.getByLabelText("Mot de passe"), {
            target: { value: "brewing42" },
        });
        fireEvent.click(
            screen.getByRole("button", { name: "Créer le compte" }),
        );

        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Impossible de créer le compte",
        );
    });

    it("calls signup with the entered credentials", async () => {
        signup.mockResolvedValue(undefined);
        renderSignupPage();

        fireEvent.change(screen.getByLabelText("Email"), {
            target: { value: "brewer@mail.com" },
        });
        fireEvent.change(screen.getByLabelText("Mot de passe"), {
            target: { value: "brewing42" },
        });
        fireEvent.click(
            screen.getByRole("button", { name: "Créer le compte" }),
        );

        await waitFor(() =>
            expect(signup).toHaveBeenCalledWith("brewer@mail.com", "brewing42"),
        );
    });
});
