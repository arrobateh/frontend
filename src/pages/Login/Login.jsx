import { LoginForm } from "./LoginForm";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

function Login() {
  const { user, loadingUser } = useAuth();

  if (loadingUser) return null;

  if (user?.authenticated) {
    return <Navigate to="/summary" replace />;
  }

  return (
    <AuthLayout subtitle="Acesso interno para administradores, estoquistas e caixas acompanharem catálogo, saldo e vendas em um único fluxo.">
      <LoginForm />
    </AuthLayout>
  );
}

export default Login;