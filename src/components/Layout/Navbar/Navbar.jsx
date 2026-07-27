import ThemeSwitch from "../../ThemeSwitch/ThemeSwitch";
import FontSizeControl from "../../FontSizeControl/FontSizeControl";
import styles from "./Navbar.module.css";
import { useAuth } from "../../../contexts/AuthContext";

const ROLE_LABELS = {
  ROLE_ADMIN: "Administrador",
  ROLE_STOCKKEEPER: "Estoquista",
  ROLE_CASHIER: "Caixa",
};

function getInitials(name) {
  if (!name) return "?";

  const parts = name.trim().split(/\s+/);

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
}

export default function Navbar({ isSidebarOpen })  {
  const { user } = useAuth();
  const displayName = user?.fullName || "Usuário";
  const roleLabel = ROLE_LABELS[user?.role] || user?.role || "";
  const initials = getInitials(user?.fullName);
  return (
    <header className={styles.topbar}>
      <div
        className={`${styles.profile} ${
          isSidebarOpen ? styles.profileOpen : styles.profileClosed
        }`}
      >
        <div className={styles.avatar} aria-hidden="true">
          {initials}
        </div>
        <div className={styles.profileText}>
          <span className={styles.name}>{displayName}</span>
          <span className={styles.role}>{roleLabel}</span>
        </div>
      </div>

      <div className={styles.controls}>
        <FontSizeControl />
        <ThemeSwitch />
      </div>
    </header>
  );
}
