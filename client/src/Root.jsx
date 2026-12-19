import App from "./App.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import { useAuth } from "./context/AuthContext.jsx";

export default function Root() {
  const { isAuthenticated, user } = useAuth();

  return isAuthenticated ? <App key={user.id} /> : <AuthPage />;
}
