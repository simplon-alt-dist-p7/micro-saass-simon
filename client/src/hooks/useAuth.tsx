import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState,
} from "react";
import {
    type AuthSession,
    login as loginRequest,
    logout as logoutRequest,
    refresh as refreshRequest,
    signup as signupRequest,
} from "../api/auth";

const REFRESH_TOKEN_STORAGE_KEY = "beerme.refreshToken";

type AuthState = {
    accessToken: string;
    user: AuthSession["user"];
};

type AuthContextValue = {
    user: AuthSession["user"] | null;
    accessToken: string | null;
    isLoading: boolean;
    signup: (email: string, password: string) => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function storeSession(session: AuthSession): AuthState {
    localStorage.setItem(REFRESH_TOKEN_STORAGE_KEY, session.refreshToken);
    return { accessToken: session.accessToken, user: session.user };
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
    const [state, setState] = useState<AuthState | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedRefreshToken = localStorage.getItem(
            REFRESH_TOKEN_STORAGE_KEY,
        );
        if (!storedRefreshToken) {
            setIsLoading(false);
            return;
        }

        refreshRequest(storedRefreshToken)
            .then((session) => setState(storeSession(session)))
            .catch(() => localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY))
            .finally(() => setIsLoading(false));
    }, []);

    const signup = useCallback(async (email: string, password: string) => {
        const session = await signupRequest(email, password);
        setState(storeSession(session));
    }, []);

    const login = useCallback(async (email: string, password: string) => {
        const session = await loginRequest(email, password);
        setState(storeSession(session));
    }, []);

    const logout = useCallback(async () => {
        if (state) {
            await logoutRequest(state.accessToken).catch(() => undefined);
        }
        localStorage.removeItem(REFRESH_TOKEN_STORAGE_KEY);
        setState(null);
    }, [state]);

    return (
        <AuthContext.Provider
            value={{
                user: state?.user ?? null,
                accessToken: state?.accessToken ?? null,
                isLoading,
                signup,
                login,
                logout,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export function useAuth(): AuthContextValue {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error("useAuth must be used within an AuthProvider");
    }
    return context;
}
