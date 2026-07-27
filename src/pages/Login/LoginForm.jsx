import React, { useState } from "react";
import styles from "./LoginForm.module.css";
import { Input } from "../../components/Input/Input.jsx";
import { Checkbox } from "../../components/CheckBox/CheckBox.jsx";
import { Button } from "../../components/Button/Button.jsx";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";
import { api } from "../../services/api";

export const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { setAuth } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(e) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    setError("");

    if (!email.trim() || !password) {
      setError("Por favor, preencha os campos corretamente.");
      return;
    }

    setLoading(true);

    try {
      const response = await api.login(email.trim(), password, rememberMe);
      const { id, role, fullName } = response;

      setAuth({
        id,
        email: email.trim(),
        authenticated: true,
        role,
        fullName,
      });

      navigate("/summary");

    } catch (err) {
      console.error("Erro capturado:", err);

      if (err.status === 400) {
        setError("Por favor, preencha os campos corretamente.");
      } else if (err.status === 401) {
        setError("E-mail ou senha incorretos.");
      } else if (err.status === 403) {
        // NOVO: usuário com status INACTIVE tenta logar
        setError("Sua conta está desativada. Entre em contato com o administrador.");
      } else if (err.status === 423) {
        setError("Sua conta está temporariamente bloqueada por segurança.");
      } else if (err.status === 428) {
        navigate("/reset-password", {
          state: { email: email.trim() },
        });
        setPassword("");
      } else if (err.status) {
        setError("Ocorreu um erro inesperado.");
      } else {
        setError("Não foi possível conectar ao servidor. Verifique sua conexão.");
      }

    } finally {
      setLoading(false);
    }
  }

  return (
    <div className={styles["login-form-container"]}>
      <h1 className={styles["login-form-text"]}>Entrar no sistema</h1>
      <p className={styles["login-form-subtitle"]}>
        Use suas credenciais internas para acessar o ambiente operacional
      </p>

      {error && (
        <p className={styles["login-form-error"]} role="alert">
          {error}
        </p>
      )}

      <form className={styles["login-form"]} onSubmit={handleSubmit}>
        <Input
          id="email"
          name="email"
          text="Email ou usuário"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="usuario@loghub.com"
        />

        <Input
          id="password"
          name="password"
          text="Senha"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Digite sua senha"
        />

        <div className={styles["remember-me-wrapper"]}>
          <Checkbox
            id="rememberMe"
            name="rememberMe"
            label="Manter sessão neste dispositivo"
            checked={rememberMe}
            onChange={(e) => setRememberMe(e.target.checked)}
          />

          <Link to="/forgot-password" className={styles["forgot-password-link"]}>
            Recuperar senha
          </Link>
        </div>

        <Button
          type="submit"
          text={loading ? "Entrando..." : "Acessar"}
          width="100%"
          disabled={loading}
        />
      </form>
    </div>
  );
};

export default LoginForm;