import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
    BrewSessionApiError,
    getActiveBrewSession,
    startBrewSession,
} from "../api/brewSessions";
import type { Recipe } from "../api/recipes";
import { AppHeader } from "../components/AppHeader";
import { useAuth } from "../hooks/useAuth";

const INGREDIENT_TYPE_LABELS: Record<
    Recipe["ingredients"][number]["type"],
    string
> = {
    FERMENTABLE: "Fermentescibles",
    HOP: "Houblons",
    YEAST: "Levures",
    MISC: "Divers",
};

type StartBrewSessionError = {
    message: string;
    activeSessionId?: string;
};

export const RecipeDetailPage = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { accessToken } = useAuth();
    const recipe = (location.state as { recipe?: Recipe } | null)?.recipe;
    const [isStarting, setIsStarting] = useState(false);
    const [startError, setStartError] = useState<StartBrewSessionError | null>(
        null,
    );

    const handleStartBrewSession = async () => {
        if (!recipe || !accessToken) return;

        setStartError(null);
        setIsStarting(true);
        try {
            const session = await startBrewSession(recipe.id, accessToken);
            navigate(`/brew-sessions/${session.id}`);
        } catch (error) {
            if (error instanceof BrewSessionApiError && error.status === 409) {
                const activeSessionId = await getActiveBrewSession(accessToken)
                    .then((active) => active.id)
                    .catch(() => undefined);
                setStartError({
                    message: "Tu as déjà un brassin en cours.",
                    activeSessionId,
                });
            } else {
                setStartError({
                    message:
                        "Impossible de démarrer ce brassin pour le moment.",
                });
            }
        } finally {
            setIsStarting(false);
        }
    };

    if (!recipe) {
        return (
            <>
                <AppHeader showBack />
                <main className="flex min-h-screen items-center justify-center bg-principale px-4">
                    <div className="w-full max-w-sm rounded-xl bg-neutre p-6 text-center text-on-neutre">
                        <p>Recette introuvable. Importe-la à nouveau.</p>
                        <Link
                            to="/recipes/import"
                            className="mt-4 inline-block underline"
                        >
                            Importer une recette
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
                        <h1 className="font-display text-xl font-bold">
                            {recipe.name}
                        </h1>
                        <p className="text-sm opacity-70">{recipe.style}</p>

                        <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                            <div>
                                <dt className="opacity-70">Volume</dt>
                                <dd className="font-medium">
                                    {recipe.batchSize} L
                                </dd>
                            </div>
                            <div>
                                <dt className="opacity-70">Ébullition</dt>
                                <dd className="font-medium">
                                    {recipe.boilTime} min
                                </dd>
                            </div>
                            <div>
                                <dt className="opacity-70">Densité initiale</dt>
                                <dd className="font-medium">{recipe.og}</dd>
                            </div>
                            <div>
                                <dt className="opacity-70">Densité finale</dt>
                                <dd className="font-medium">{recipe.fg}</dd>
                            </div>
                        </dl>
                    </div>

                    <div className="rounded-xl bg-neutre p-6 text-on-neutre">
                        <h2 className="font-display text-lg font-bold">
                            Ingrédients
                        </h2>
                        <ul className="mt-3 space-y-2 text-sm">
                            {recipe.ingredients.map((ingredient) => (
                                <li
                                    key={ingredient.id}
                                    className="flex items-center justify-between"
                                >
                                    <span>
                                        {ingredient.name}
                                        <span className="ml-2 opacity-60">
                                            {
                                                INGREDIENT_TYPE_LABELS[
                                                    ingredient.type
                                                ]
                                            }
                                        </span>
                                    </span>
                                    <span className="font-medium">
                                        {ingredient.amount} {ingredient.unit}
                                    </span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="rounded-xl bg-neutre p-6 text-on-neutre">
                        <h2 className="font-display text-lg font-bold">
                            Étapes
                        </h2>
                        <ol className="mt-3 space-y-2 text-sm">
                            {recipe.steps.map((step) => (
                                <li
                                    key={step.position}
                                    className="flex items-center justify-between"
                                >
                                    <span>{step.name}</span>
                                    <span className="font-medium">
                                        {step.expectedDurationMinutes} min
                                    </span>
                                </li>
                            ))}
                        </ol>
                    </div>

                    <div className="rounded-xl bg-neutre p-6 text-on-neutre">
                        {startError && (
                            <p
                                role="alert"
                                className="mb-4 rounded-md bg-danger/10 px-3 py-2 text-sm text-danger"
                            >
                                {startError.message}{" "}
                                {startError.activeSessionId && (
                                    <Link
                                        to={`/brew-sessions/${startError.activeSessionId}`}
                                        className="underline"
                                    >
                                        Voir le brassin en cours
                                    </Link>
                                )}
                            </p>
                        )}
                        <button
                            type="button"
                            onClick={handleStartBrewSession}
                            disabled={isStarting}
                            className="min-h-11 w-full rounded-md bg-accent-strong font-medium text-white disabled:opacity-60"
                        >
                            {isStarting ? "Démarrage…" : "Démarrer ce brassin"}
                        </button>
                    </div>
                </div>
            </main>
        </>
    );
};
