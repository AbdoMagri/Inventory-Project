import { Navigate } from "react-router-dom";
import { Auth } from "../context/AuthContext";

export default function ProtectedRoute({ children }) {
  const { user, loading } = Auth();

  if (loading) {
    return <div>Checking authentication...</div>;
  }

  return user ? children : <Navigate to="/login" replace />;
}