import { useAuth } from "../hooks/useAuth";

export const HomePage = () => {
    const { user, logout } = useAuth();

    return (
        <main className="flex min-h-screen items-center justify-center bg-principale px-4">
            <div className="w-full max-w-sm rounded-xl bg-neutre p-6 text-on-neutre">
                <h1 className="font-display text-xl font-bold">BEER/ME</h1>
                <p className="mt-2 text-sm">
                    Connecté en tant que {user?.email}
                </p>
                <button
                    type="button"
                    onClick={() => logout()}
                    className="mt-6 min-h-11 w-full rounded-md border border-on-neutre/20 font-medium"
                >
                    Se déconnecter
                </button>
            </div>
        </main>
    );
};
