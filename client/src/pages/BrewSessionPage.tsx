import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { type BrewSession, getBrewSessionById } from "../api/brewSessions";
import { AppHeader } from "../components/AppHeader";
import { useAuth } from "../hooks/useAuth";

const startedAtFormatter = new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
});

export const BrewSessionPage = () => {
    const { id } = useParams<{ id: string }>();
    const { accessToken } = useAuth();
    const [session, setSession] = useState<BrewSession | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [notFound, setNotFound] = useState(false);

    useEffect(() => {
        if (!id || !accessToken) return;

        setIsLoading(true);
        setNotFound(false);
        getBrewSessionById(id, accessToken)
            .then(setSession)
            .catch(() => setNotFound(true))
            .finally(() => setIsLoading(false));
    }, [id, accessToken]);

    if (isLoading) {
        return (
            <>
                <AppHeader showBack />
                <main className="flex min-h-screen items-center justify-center bg-principale px-4">
                    <p className="text-on-neutre">Chargement du brassin…</p>
                </main>
            </>
        );
    }

    if (notFound || !session) {
        return (
            <>
                <AppHeader showBack />
                <main className="flex min-h-screen items-center justify-center bg-principale px-4">
                    <div className="w-full max-w-sm rounded-xl bg-neutre p-6 text-center text-on-neutre">
                        <p>Brassin introuvable.</p>
                        <Link to="/" className="mt-4 inline-block underline">
                            Retour à l'accueil
                        </Link>
                    </div>
                </main>
            </>
        );
    }

    return (
        <>
            <AppHeader showBack />
            <main className="min-h-screen bg-principale px-4 py-8">
                <div className="mx-auto w-full max-w-sm space-y-4">
                    <div className="rounded-xl bg-neutre p-6 text-on-neutre">
                        <span className="inline-block rounded-full bg-accent/10 px-2 py-0.5 text-xs font-bold text-accent-strong uppercase">
                            {session.recipe.style}
                        </span>
                        <h1 className="mt-2 font-display text-xl font-bold">
                            {session.recipe.name}
                        </h1>
                        <p className="mt-1 flex items-center gap-1 text-sm opacity-70">
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="2"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                className="h-4 w-4"
                                aria-hidden="true"
                            >
                                <circle cx="12" cy="12" r="9" />
                                <path d="M12 7v5l3 3" />
                            </svg>
                            démarré le{" "}
                            {startedAtFormatter.format(
                                new Date(session.startedAt),
                            )}
                        </p>
                    </div>

                    <div className="rounded-xl bg-neutre p-6 text-on-neutre">
                        <dl className="grid grid-cols-2 gap-3 text-sm">
                            <div>
                                <dt className="opacity-70">Volume</dt>
                                <dd className="font-medium">
                                    {session.batchSize} L
                                </dd>
                            </div>
                            <div>
                                <dt className="opacity-70">Ébullition</dt>
                                <dd className="font-medium">
                                    {session.boilTime} min
                                </dd>
                            </div>
                            <div>
                                <dt className="opacity-70">Densité initiale</dt>
                                <dd className="font-medium">{session.og}</dd>
                            </div>
                            <div>
                                <dt className="opacity-70">Densité finale</dt>
                                <dd className="font-medium">{session.fg}</dd>
                            </div>
                        </dl>
                    </div>
                </div>
            </main>
        </>
    );
};
