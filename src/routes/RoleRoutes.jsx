import { Navigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";

const DEFAULT_ROUTE_BY_ROLE = {
  ROLE_ADMIN: "/summary",
  ROLE_CASHIER: "/counter-sale",
  ROLE_STOCKKEEPER: "/product",
};

function RoleRoute({ children, allowedRoles }) {
  const { user, hasRole } = useAuth();

  if (!hasRole(...allowedRoles)) {
    const fallback = DEFAULT_ROUTE_BY_ROLE[user?.role] || "/";
    return <Navigate to={fallback} replace />;
  }

  return children;
}

export default RoleRoute;