import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import styles from "./ForgotPassword.module.css";
import AuthLayout from "../../components/AuthLayout/AuthLayout";
import { Input } from "../../components/Input/Input.jsx";
import { Button } from "../../components/Button/Button.jsx";
import { api } from "../../services/api";

function ForgotPassword() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!email.trim()) {
      setError("Por favor, informe seu e-mail.");
      return;
    }

    setLoading(true);

    try {
        const [response] = await Promise.all([
         api.forgotPassword(email.trim()),
         new Promise(resolve => setTimeout(resolve, 800)) // tempo mínimo de loading
        ]);
        setSuccess(response.message || "Se o e-mail estiver cadastrado, você receberá instruções para redefinir a senha.");

    } catch (err) {
      console.error("Erro ao solicitar recuperação:", err);
      // Por segurança, mostramos sucesso mesmo em caso de erro (não revela se e-mail existe)
      setSuccess("Se o e-mail estiver cadastrado, você receberá instruções para redefinir a senha.");

    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout subtitle="Informe seu e-mail cadastrado para receber instruções de redefinição de senha.">
      <div className={styles["forgot-container"]}>

        <h1>Recuperar senha</h1>

        {!success && (
          <p>Digite o e-mail associado à sua conta. Enviaremos um link para redefinição.</p>
        )}

        {error && <p className={styles.error} role="alert">{error}</p>}
        {success && <p className={styles.success} role="status">{success}</p>}

        {!success && (
          <form onSubmit={handleSubmit} className={styles["forgot-form"]}>
            <Input
              id="forgot-email"
              name="email"
              text="E-mail"
              type="email"
              placeholder="usuario@loghub.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              autoComplete="email"
            />

            <Button
              type="submit"
              text={loading ? "Enviando..." : "Enviar instruções"}
              width="100%"
              disabled={loading}
            />
          </form>
        )}

        <button
          type="button"
          className={styles["back-link"]}
          onClick={() => navigate("/")}
        >
          Voltar para o login
        </button>

      </div>
    </AuthLayout>
  );
}

export default ForgotPassword;