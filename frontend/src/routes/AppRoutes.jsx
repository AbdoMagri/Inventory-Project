import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./ProtectedRoute";
import LoginPage from "../pages/Login/LoginPage";
import MainLayout from "../layouts/MainLayout";
import ProductsPage from "../pages/Products/ProductsPage";
import CategoriesPage from "../pages/Categories/CategoriesPage";
import UnitsPage from "../pages/Units/UnitsPage";
import SuppliersPage from "../pages/Suppliers/SuppliersPage";
import CustomersPage from "../pages/Customers/CustomersPage";
import PurchasesPage from "../pages/Purchases/PurchasesPage";
import NewPurchasePage from "../pages/Purchases/NewPurchasePage";
import SalesPage from "../pages/Sales/SalesPage";
import NewSalePage from "../pages/Sales/NewSalePage";
import StockLogPage from "../pages/StockLog/StockLogPage";
import DashboardPage from "../pages/Dashboard/DashboardPage";
import UsersPage from "../pages/Users/UsersPage";
import SettingsPage from "../pages/Settings/SettingsPage";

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
        <Route path="dashboard" element={<DashboardPage />} />
        <Route
          path="products"
          element={
            <ProtectedRoute permission="ManageProducts">
              <ProductsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sales"
          element={
            <ProtectedRoute permission={["MakeSale", "ViewAllSales"]}>
              <SalesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="sales/new"
          element={
            <ProtectedRoute permission="MakeSale">
              <NewSalePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="stock-log"
          element={
            <ProtectedRoute permission="ViewStockLog">
              <StockLogPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="customers"
          element={
            <ProtectedRoute permission="ManageCustomers">
              <CustomersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="settings"
          element={
            <ProtectedRoute permission="EditAccount">
              <SettingsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="purchases"
          element={
            <ProtectedRoute permission={["ViewPurchases", "MakePurchase"]}>
              <PurchasesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="purchases/new"
          element={
            <ProtectedRoute permission="MakePurchase">
              <NewPurchasePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="categories"
          element={
            <ProtectedRoute permission="ManageCategories">
              <CategoriesPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="units"
          element={
            <ProtectedRoute permission="ManageProducts">
              <UnitsPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="suppliers"
          element={
            <ProtectedRoute permission="ManageSuppliers">
              <SuppliersPage />
            </ProtectedRoute>
          }
        />
        <Route
          path="users"
          element={
            <ProtectedRoute permission="ManageUsers">
              <UsersPage />
            </ProtectedRoute>
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
