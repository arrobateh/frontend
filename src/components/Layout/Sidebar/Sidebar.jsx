import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Button } from "../../Button/Button";
import logo from "../../../assets/Logo.png";
import { useAuth } from "../../../contexts/AuthContext";
import { ConfirmModal } from "../../ConfirmModal/ConfirmModal";
import {
  FiGrid,
  FiBox,
  FiShoppingCart,
  FiBarChart2,
  FiUsers,
  FiBell,
  FiLogOut,
  FiMenu,
} from "react-icons/fi";
import styles from "./Sidebar.module.css";


const MENU_ITEMS = [
  {
    key: "resumo",
    label: "Resumo",
    icon: FiGrid,
    path: "/summary",
    roles: ["ROLE_ADMIN","ROLE_STOCKKEEPER"],
  },
  {
    key: "produtos",
    label: "Produtos",
    icon: FiBox,
    path: "/product",
    roles: ["ROLE_ADMIN", "ROLE_STOCKKEEPER"],
  },
  {
    key: "vendas",
    label: "Vendas",
    icon: FiShoppingCart,
    path: "/counter-sale",
    roles: ["ROLE_ADMIN", "ROLE_CASHIER"],
  },
  {
    key: "historico",
    label: "Histórico",
    icon: FiBarChart2,
    path: "/sale-history",
    roles: ["ROLE_ADMIN", "ROLE_CASHIER"],
  },
  {
    key: "usuarios",
    label: "Usuários",
    icon: FiUsers,
    path: "/users",
    roles: ["ROLE_ADMIN"],
  }
];

export const Sidebar = ({ onLogout, isOpen, onToggle }) => {
  const [internalOpen, setInternalOpen] = useState(true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const { hasRole } = useAuth();
  const visibleItems = MENU_ITEMS.filter(
    (item) => !item.roles || hasRole(...item.roles),
  );

  const navigate = useNavigate();
  const location = useLocation();

  const isControlled = typeof isOpen === "boolean";
  const open = isControlled ? isOpen : internalOpen;

  const handleToggle = () => {
    if (isControlled) {
      onToggle?.(!open);
    } else {
      setInternalOpen((prev) => !prev);
    }
  };

  const handleSelect = (path) => {
    navigate(path);
  };

  if (!open) {
    return (
      <Button
        icon={FiMenu}
        tooltip="Abrir menu"
        aria-label="Abrir menu páginas"
        width={40}
        height={40}
        tamIcon={18}
        colorButton="var(--primary-color)"
        colorHover="var(--primary-color-hover)"
        colorTitle="var(-text-color)"
        className={styles.reopenButton}
        onClick={handleToggle}
      />
    );
  }

  return (
    <>
      <button
        type="button"
        className={styles.backdrop}
        onClick={handleToggle}
        aria-label="Fechar menu páginas"
        tabIndex={-1}
      />

      <aside className={styles.sidebar}>
        <header className={styles.header}>
          <img src={logo} alt="LogHub" className={styles.logo} />

          <a onClick={handleToggle} href="#main" className={styles.skipLink}>
            Saltar para conteúdo principal
          </a>

          <Button
            icon={FiMenu}
            tooltip="Fechar menu páginas"
            aria-label="Fechar menu páginas"
            width={36}
            height={36}
            tamIcon={30}
            colorButton="transparent"
            colorHover="var(--side-bar-hover)"
            colorTitle="var(--text-sidebar)"
            onClick={handleToggle}
          />
        </header>

        <hr className={styles.divider} />

        <nav className={styles.nav} aria-label="Navegação de páginas">
          {visibleItems.map((item) => {
            const isActive = location.pathname.startsWith(item.path);
            const Icon = item.icon;

            return (
              <Button
                key={item.key}
                icon={Icon}
                text={item.label}
                tooltip={item.label}
                width={200}
                height={40}
                tamIcon={20}
                justify="left"
                colorButton={
                  isActive ? "var(--secondary-color)" : "transparent"
                }
                colorHover={
                  isActive
                    ? "var(--secondary-color-hover)"
                    : "  --side-bar-hover"
                }
                colorTitle={isActive ? "#ffffff" : "rgba(255, 255, 255, 0.85)"}
                onClick={() => handleSelect(item.path)}
              />
            );
          })}
        </nav>

        <div className={styles.footer}>
          <Button
            aria-label="Sair para login"
            text="Sair"
            icon={FiLogOut}
            width={232}
            height={44}
            colorButton="var(--text-sidebar)"
            colorHover="var(--error-color)"
            colorTitle="var(--text-sidebar-footer)"
            onClick={() => setShowLogoutModal(true)}
          />
        </div>
      </aside>

      {showLogoutModal && (
          <ConfirmModal
            message="Tem certeza que deseja sair da aplicação?"
            confirmLabel="Sair"
            cancelLabel="Cancelar"
            onConfirm={() => {
              setShowLogoutModal(false);
              onLogout();
            }}
            onCancel={() => setShowLogoutModal(false)}
          />
      )}
      
    </>
  );
};

export default Sidebar;