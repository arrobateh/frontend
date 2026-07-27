import { Routes, Route } from "react-router-dom";
import MainLayout from "../components/Layout/MainLayout";
import Login from "../pages/Login/Login";
import ResetPassword from "../pages/Login/ResetPassword";
import Summary from "../pages/Summary/Summary";
import Recommendations from "../pages/Summary/Recommendations";
import Product from "../pages/Product/Product";
import AddProduct from "../pages/Product/AddProduct";
import CounterSale from "../pages/CounterSale/CounterSale";
import SalesHistory from "../pages/SalesHistory/SalesHistory";
import Users from "../pages/Users/Users";
import PrivateRoute from "./PrivateRoute";
import RoleRoute from "./RoleRoutes";
import ForgotPassword from "../pages/Login/ForgotPassword";
import { ExcelImportExport } from "../pages/Product/ExcelImportExport.jsx";
import AuditLogs from "../pages/Summary/AuditLogs.jsx";
import ResetPasswordWithToken from "../pages/Login/ResetPasswordWithToken";

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Login />} />
      <Route path="/reset-password" element={<ResetPassword />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password-with-token" element={<ResetPasswordWithToken />} />

      <Route
        element={
          <PrivateRoute>
            <MainLayout />
          </PrivateRoute>
        }
      >
        <Route
          path="/summary"
          element={
            <RoleRoute allowedRoles={["ROLE_ADMIN", "ROLE_STOCKKEEPER"]}>
              <Summary />
            </RoleRoute>
          }
        />
        <Route
          path="/summary/audit-logs"
          element={
            <RoleRoute allowedRoles={["ROLE_ADMIN"]}>
              <AuditLogs />
            </RoleRoute>
          }
        />
        <Route
          path="/summary/recommendations"
          element={
            <RoleRoute allowedRoles={["ROLE_ADMIN"]}>
              <Recommendations />
            </RoleRoute>
          }
        />
        <Route
          path="/product"
          element={
            <RoleRoute allowedRoles={["ROLE_ADMIN", "ROLE_STOCKKEEPER"]}>
              <Product />
            </RoleRoute>
          }
        />
        <Route
          path="/product/add"
          element={
            <RoleRoute allowedRoles={["ROLE_ADMIN", "ROLE_STOCKKEEPER"]}>
              <AddProduct />
            </RoleRoute>
          }
        />
        <Route
          path="/counter-sale"
          element={
            <RoleRoute allowedRoles={["ROLE_ADMIN", "ROLE_CASHIER"]}>
              <CounterSale />
            </RoleRoute>
          }
        />
        <Route
          path="/sale-history"
          element={
            <RoleRoute allowedRoles={["ROLE_ADMIN", "ROLE_CASHIER"]}>
              <SalesHistory />
            </RoleRoute>
          }
        />
        <Route
          path="/users"
          element={
            <RoleRoute allowedRoles={["ROLE_ADMIN"]}>
              <Users />
            </RoleRoute>
          }
        />
        <Route
          path="/excel"
          element={
            <RoleRoute allowedRoles={["ROLE_ADMIN", "ROLE_STOCKKEEPER"]}>
              <ExcelImportExport />
            </RoleRoute>
          }
        />
      </Route>
    </Routes>
  );
}

export default AppRoutes;
