import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import LoginPage from "../pages/Login/LoginPage";
import MainLayout from "../layouts/MainLayout";
import ProductsPage from "../pages/Products/ProductsPage";
import CategoriesPage from "../pages/Categories/CategoriesPage";
import UnitsPage from "../pages/Units/UnitsPage";
import ComingSoon from "../components/ComingSoon";
import SuppliersPage from "../pages/Suppliers/SuppliersPage";
import CustomersPage from "../pages/Customers/CustomersPage";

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
<Route path="products" element={
  <ProtectedRoute permission="ManageProducts"><ProductsPage /></ProtectedRoute>
} />
<Route path="sales" element={
  <ProtectedRoute permission={["MakeSale", "ViewAllSales"]}><ComingSoon title="Sales" /></ProtectedRoute>
} />
<Route path="stock-log" element={
  <ProtectedRoute permission="ViewStockLog"><ComingSoon title="Stock log" /></ProtectedRoute>
} />
<Route path="customers" element={
  <ProtectedRoute permission="ManageCustomers"><CustomersPage /></ProtectedRoute>
} />
<Route path="settings" element={
  <ProtectedRoute permission="EditAccount"><ComingSoon title="Settings" /></ProtectedRoute>
} />
<Route path="purchases" element={<ComingSoon title="Purchases" />} />
<Route path="categories" element={
  <ProtectedRoute permission="ManageCategories"><CategoriesPage /></ProtectedRoute>
} />
<Route path="units" element={
  <ProtectedRoute permission="ManageUnites"><UnitsPage /></ProtectedRoute>
} />
<Route path="suppliers" element={
  <ProtectedRoute permission="ManageSuppliers"><SuppliersPage /></ProtectedRoute>
} />
<Route path="users" element={<ComingSoon title="Users" />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}