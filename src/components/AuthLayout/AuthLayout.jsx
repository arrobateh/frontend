import styles from "./AuthLayout.module.css";
import FontSizeControl from "../FontSizeControl/FontSizeControl";
import ThemeSwitch from "../ThemeSwitch/ThemeSwitch";
import logo from "../../assets/logo.completa.png";

function AuthLayout({ children, subtitle, gap }) {
  return (
    <div className={styles.background}
      style={gap ? { "--auth-gap": gap } : undefined}
    >   
      <a href="#main-content" className={styles.skipLink}>
        Pular para o conteúdo 
      </a>

      <section className={styles.logoContainer}>
        <img src={logo} alt="Loghub" className={styles.logo} />
        <p className={styles.logoText}>{subtitle}</p>
      </section>

      <main className={styles.loginSection} id="main-content" tabIndex="-1">
        {children}
      </main>

      <div
        className={styles.controls}
        role="toolbar"
        aria-label="Ajustes de acessibilidade para Tema e Tamanho de Fonte"
      >
        <FontSizeControl />
        <ThemeSwitch />
      </div>
    </div>
  );
}

export default AuthLayout;