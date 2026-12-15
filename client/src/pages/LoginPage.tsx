import { type FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

export const LoginPage = () => {
    const { login } = useAuth();
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);
        setIsSubmitting(true);
        try {
            await login(email, password);
            navigate("/");
        } catch {
            setError("Email ou mot de passe incorrect");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <main className="flex min-h-screen items-center justify-center bg-principale px-4">
            <div className="w-full max-w-sm rounded-xl bg-neutre p-6 text-on-neutre">
                <h1 className="font-display text-xl font-bold">Se connecter</h1>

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
                            htmlFor="login-email"
                            className="block text-sm font-medium"
                        >
                            Email
                        </label>
                        <input
                            id="login-email"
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
                            htmlFor="login-password"
                            className="block text-sm font-medium"
                        >
                            Mot de passe
                        </label>
                        <input
                            id="login-password"
                            type="password"
                            autoComplete="current-password"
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
                        {isSubmitting ? "Connexion en cours…" : "Se connecter"}
                    </button>
                </form>

                <p className="mt-4 text-sm">
                    Pas encore de compte ?{" "}
                    <Link to="/signup" className="underline">
                        Créer un compte
                    </Link>
                </p>
            </div>
        </main>
    );
};
