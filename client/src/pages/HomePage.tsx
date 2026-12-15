import { Link } from "react-router-dom";
import { AppHeader } from "../components/AppHeader";
import { useAuth } from "../hooks/useAuth";

export const HomePage = () => {
    const { user, logout } = useAuth();

    return (
        <>
            <AppHeader />
            <main className="flex min-h-screen flex-col items-center gap-4 bg-principale px-4 py-8">
                <div className="w-full max-w-sm rounded-xl bg-accent p-6 text-white">
                    <h1 className="font-display text-xl font-bold">
                        Prêt à brasser ?
                    </h1>
                    <p className="mt-2 text-sm">
                        Importe une recette BeerXML pour démarrer un brassin.
                    </p>
                    <Link
                        to="/recipes/import"
                        className="mt-4 flex min-h-11 w-full items-center justify-center rounded-md bg-neutre font-medium text-on-neutre"
                    >
                        Importer une recette
                    </Link>
                </div>

                <div className="w-full max-w-sm rounded-xl bg-neutre p-6 text-on-neutre">
                    <p className="text-sm">
                        Connecté en tant que {user?.email}
                    </p>
                    <button
                        type="button"
                        onClick={() => logout()}
                        className="mt-4 min-h-11 w-full rounded-md border border-on-neutre/20 font-medium"
                    >
                        Se déconnecter
                    </button>
                </div>
            </main>
        </>
    );
};
