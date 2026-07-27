import React, { useState } from "react";
import { useNavigate, useSearchParams, Navigate } from "react-router-dom";
import styles from "../Login/ResetPassword.module.css";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { Input } from "../../components/Input/Input.jsx";
import { Button } from "../../components/Button/Button.jsx";
import { api } from "../../services/api";

function ResetPasswordWithToken() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get("token");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  if (!token) {
    return <Navigate to="/forgot-password" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!password || !confirmPassword) {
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
      const response = await api.resetPasswordWithToken(token, password);
      setSuccess(response.message || "Senha redefinida com sucesso.");

      setTimeout(() => {
        navigate("/");
      }, 2000);

    } catch (err) {
      if (err.status === 400 || err.status === 404) {
        setError("Este link é inválido, expirou ou já foi utilizado. Solicite uma nova recuperação de senha.");
      } else {
        setError("Ocorreu um erro inesperado.");
      }
    }
  };

  return (
    <AuthLayout subtitle="Defina uma nova senha para sua conta.">
      <div className={styles["reset-container"]}>

        <h1>Redefinir senha</h1>

        <p>Escolha uma nova senha para continuar.</p>

        {error && <p className={styles.error} role="alert">{error}</p>}
        {success && <p className={styles.success} role="status">{success}</p>}

        {!success && (
          <form onSubmit={handleSubmit} className={styles["reset-form"]}>
            <Input
              id="new-password"
              name="newPassword"
              text="Nova senha"
              type="password"
              placeholder="Digite sua nova senha"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
            />

            <Input
              id="confirm-password"
              name="confirmPassword"
              text="Confirmar nova senha"
              type="password"
              placeholder="Digite a senha novamente"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              autoComplete="new-password"
            />

            <Button type="submit" text="Redefinir senha" width="100%" />
          </form>
        )}

      </div>
    </AuthLayout>
  );
}

export default ResetPasswordWithToken;