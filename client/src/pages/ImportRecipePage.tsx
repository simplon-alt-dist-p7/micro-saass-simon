import { type FormEvent, useId, useState } from "react";
import { useNavigate } from "react-router-dom";
import { importRecipe } from "../api/recipes";
import { AppHeader } from "../components/AppHeader";
import { useAuth } from "../hooks/useAuth";

export const ImportRecipePage = () => {
    const { accessToken } = useAuth();
    const navigate = useNavigate();
    const fileInputId = useId();
    const [file, setFile] = useState<File | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event: FormEvent) => {
        event.preventDefault();
        setError(null);

        if (!file || !accessToken) {
            setError("Choisis un fichier BeerXML (.xml) à importer");
            return;
        }

        setIsSubmitting(true);
        try {
            const recipe = await importRecipe(file, accessToken);
            navigate(`/recipes/${recipe.id}`, { state: { recipe } });
        } catch {
            setError(
                "Ce fichier n'est pas une recette BeerXML valide, ou le nom est déjà pris",
            );
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <>
            <AppHeader showBack />
            <main className="flex min-h-screen flex-col items-center bg-principale px-4 py-8">
                <div className="w-full max-w-sm rounded-xl bg-accent p-6 text-white">
                    <h1 className="font-display text-xl font-bold">
                        Importer une recette
                    </h1>
                    <p className="mt-2 text-sm">
                        Choisis un fichier BeerXML (.xml) exporté depuis
                        BeerSmith pour démarrer un brassin sans ressaisir les
                        données.
                    </p>

                    {error && (
                        <p
                            role="alert"
                            className="mt-4 rounded-md bg-white/15 px-3 py-2 text-sm"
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
                                htmlFor={fileInputId}
                                className="block text-sm font-medium"
                            >
                                Fichier BeerXML
                            </label>
                            <input
                                id={fileInputId}
                                type="file"
                                accept=".xml"
                                required
                                onChange={(event) =>
                                    setFile(event.target.files?.[0] ?? null)
                                }
                                className="mt-1 min-h-11 w-full rounded-md bg-white/10 px-3 py-2 text-sm"
                            />
                        </div>

                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="min-h-11 w-full rounded-md bg-neutre font-medium text-on-neutre disabled:opacity-60"
                        >
                            {isSubmitting
                                ? "Import en cours…"
                                : "Importer la recette"}
                        </button>
                    </form>
                </div>
            </main>
        </>
    );
};
