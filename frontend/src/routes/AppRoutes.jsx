import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import LoginPage from "../pages/Login/LoginPage";
import MainLayout from "../layouts/MainLayout";
import ProductsPage from "../pages/Products/ProductsPage";
import ComingSoon from "../components/ComingSoon";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route
        path="/"
        element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/dashboard" replace />} />
<Route path="dashboard" element={<ComingSoon title="Overview" />} />
<Route path="products" element={<ProductsPage />} />
<Route path="sales" element={<ComingSoon title="Sales" />} />
<Route path="purchases" element={<ComingSoon title="Purchases" />} />
<Route path="categories" element={<ComingSoon title="Categories" />} />
<Route path="suppliers" element={<ComingSoon title="Suppliers" />} />
<Route path="users" element={<ComingSoon title="Users" />} />
<Route path="settings" element={<ComingSoon title="Settings" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}