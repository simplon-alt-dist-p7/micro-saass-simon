import { Link, useLocation } from "react-router-dom";
import type { Recipe } from "../api/recipes";
import { AppHeader } from "../components/AppHeader";

const INGREDIENT_TYPE_LABELS: Record<
    Recipe["ingredients"][number]["type"],
    string
> = {
    FERMENTABLE: "Fermentescibles",
    HOP: "Houblons",
    YEAST: "Levures",
    MISC: "Divers",
};

export const RecipeDetailPage = () => {
    const location = useLocation();
    const recipe = (location.state as { recipe?: Recipe } | null)?.recipe;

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
                </div>
            </main>
        </>
    );
};
