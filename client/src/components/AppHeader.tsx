import { useNavigate } from "react-router-dom";

export const AppHeader = ({ showBack = false }: { showBack?: boolean }) => {
    const navigate = useNavigate();

    return (
        <header className="flex min-h-14 items-center justify-between bg-secondaire px-4 py-2">
            <img src="/logo.png" alt="BEER/ME" className="h-9 w-auto" />
            {showBack && (
                <button
                    type="button"
                    onClick={() => navigate(-1)}
                    aria-label="Retour"
                    className="flex min-h-11 min-w-11 items-center justify-center text-accent"
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="h-6 w-6"
                        aria-hidden="true"
                    >
                        <title>Retour</title>
                        <path d="M19 12H5" />
                        <path d="M12 19l-7-7 7-7" />
                    </svg>
                </button>
            )}
        </header>
    );
};
