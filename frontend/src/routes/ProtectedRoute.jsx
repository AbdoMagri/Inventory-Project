import { Navigate } from "react-router-dom";
import { Auth } from "../context/AuthContext"; // use the name your AuthContext exports
import ForbiddenPage from "../pages/Forbidden/ForbiddenPage";

export default function ProtectedRoute({ children, permission }) {
  const { user, loading } = Auth();

  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;

  const allowed =
    !permission ||
    [].concat(permission).some((p) => user.permissions?.includes(p));

  if (!allowed) return <ForbiddenPage />;

  return children;
}