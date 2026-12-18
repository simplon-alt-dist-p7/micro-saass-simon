import { Navigate, Route, Routes } from "react-router-dom";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { BrewSessionPage } from "./pages/BrewSessionPage";
import { HomePage } from "./pages/HomePage";
import { ImportRecipePage } from "./pages/ImportRecipePage";
import { LoginPage } from "./pages/LoginPage";
import { RecipeDetailPage } from "./pages/RecipeDetailPage";
import { SignupPage } from "./pages/SignupPage";

const App = () => {
    return (
        <Routes>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignupPage />} />
            <Route element={<ProtectedRoute />}>
                <Route path="/" element={<HomePage />} />
                <Route path="/recipes/import" element={<ImportRecipePage />} />
                <Route path="/recipes/:id" element={<RecipeDetailPage />} />
                <Route
                    path="/brew-sessions/:id"
                    element={<BrewSessionPage />}
                />
            </Route>
            <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
    );
};

export default App;
