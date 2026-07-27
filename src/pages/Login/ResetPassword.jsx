import React, { useState } from "react";
import { useLocation, useNavigate, Navigate } from "react-router-dom";
import styles from "./ResetPassword.module.css";
import { authService } from "../../services/authService";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { Input } from "../../components/Input/Input.jsx";
import { Button } from "../../components/Button/Button.jsx";

function ResetPassword() {

  const location = useLocation();
  const navigate = useNavigate();

  const email = location.state?.email || "";
  
  const [oldPassword, setOldPassword] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!email) {
    return <Navigate to="/" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!oldPassword || !password || !confirmPassword) {
      setError("Preencha todos os campos.");
      return;
    }

     if (password.length < 8) {
      setError("A senha deve ter no mínimo 8 caracteres.");
      return;
    }

    if (password !== confirmPassword) {
      setError("As senhas não conferem.");
      return;
    }

    try {
      const response = await authService.resetPassword(email, oldPassword, password);
      setSuccess(response.message || "Senha atualizada com sucesso. Realize o login novamente.");

      setTimeout(() => {
        navigate("/");
      }, 2000);

    } catch (err) {
      if (err.status) {
        const status = err.status;

        if (status === 400) {
          const fieldError = err.data?.errors?.newPassword;
          setError(fieldError || "A senha deve ter no mínimo 8 caracteres.");

        } else if (status === 401) {
          setError("Senha atual incorreta.");
        
        } else {
          setError("Ocorreu um erro inesperado.");
        }
      } else {
        setError("Não foi possível conectar ao servidor.");
      }
    }
  }; 

  return (
    <AuthLayout subtitle="Defina uma senha pessoal para continuar. Ela será usada em todos os seus próximos acessos.">
      <div className={styles["reset-container"]}>

        <h1>Redefinir senha</h1>

        <p>Para continuar, informe sua senha atual e defina uma nova senha.</p>

        <p>
          <strong>Usuário: {email}</strong>
        </p>

        {error && <p className={styles.error} role="alert">{error}</p>}
        {success && <p className={styles.success} role="status">{success}</p>}

        <form onSubmit={handleSubmit} className={styles["reset-form"]}>
            <Input
              id="old-password"
              name="oldPassword"
              text="Senha atual"
              placeholder="Digite sua senha atual"
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              disabled={!!success}
              autoComplete="current-password"
              required
            />
            <Input
              id="new-password"
              name="newPassword"
              text="Nova senha"
              placeholder="Digite sua nova senha"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={!!success}
              autoComplete="new-password"
              required
            />

            <Input
              id= "confirm-password"
              name="confirmPassword"
              text="Confirme nova senha"
              placeholder="Confirmar senha"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={!!success}
              autoComplete="new-password"
              required
            />
          
            <Button
            type="submit"
            text="Alterar senha"
            width="100%"
            disabled={!!success}
            />
        </form>

      </div>
    </AuthLayout>
  );
} 

export default ResetPassword;