import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const MIN_PASSWORD_LENGTH = 8;

export const SignupPage = () => {
    const { signup } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);

        if (password.length < MIN_PASSWORD_LENGTH) {
            setError(
                `Le mot de passe doit faire au moins ${MIN_PASSWORD_LENGTH} caractères`,
            );
            return;
        }

        setIsSubmitting(true);
        try {
            await signup(email, password);
            navigate("/");
        } catch {
            setError("Impossible de créer le compte, réessaie");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-principale px-4">
            <div className="w-full max-w-sm rounded-xl bg-neutre p-6 text-on-neutre">
                <h1 className="font-display text-xl font-bold">
                    Créer un compte
                </h1>

                {error && (
                    <p
                        role="alert"
                        className="mt-4 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger"
                    >
                        {error}
                    </p>
                )}

                <form
                    className="mt-6 space-y-4"
                    onSubmit={handleSubmit}
                    noValidate
                >
                    <div>
                        <label
                            htmlFor="signup-email"
                            className="block text-sm font-medium"
                        >
                            Email
                        </label>
                        <input
                            id="signup-email"
                            type="email"
                            autoComplete="email"
                            required
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            className="mt-1 min-h-11 w-full rounded-md border border-on-neutre/20 px-3 text-base"
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="signup-password"
                            className="block text-sm font-medium"
                        >
                            Mot de passe
                        </label>
                        <input
                            id="signup-password"
                            type="password"
                            autoComplete="new-password"
                            required
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                            className="mt-1 min-h-11 w-full rounded-md border border-on-neutre/20 px-3 text-base"
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="min-h-11 w-full rounded-md bg-accent-strong font-medium text-white disabled:opacity-60"
                    >
                        {isSubmitting
                            ? "Création en cours…"
                            : "Créer le compte"}
                    </button>
                </form>

                <p className="mt-4 text-sm">
                    Déjà un compte ?{" "}
                    <Link to="/login" className="underline">
                        Se connecter
                    </Link>
                </p>
            </div>
        </main>
    );
};
