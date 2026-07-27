import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import Navbar from "./Navbar/Navbar";
import Sidebar from "./Sidebar/Sidebar";
import Base from "./Base/Base";
import styles from "./Mainlayout.module.css";
import ChatBot from "./ChatBot/ChatBot";
import { useAuth } from "../../contexts/AuthContext";

function MainLayout() {
  const [isSidebarOpen, setSidebarOpen] = useState(true);
  const { logout } = useAuth();
  const location = useLocation();
  const isSummaryPage = location.pathname === "/summary";

  return (
    <div className={styles.layout}>
      <Sidebar
        isOpen={isSidebarOpen}
        onToggle={setSidebarOpen}
        onLogout={logout}
      />
      <div className={styles.body}>
        <Navbar isSidebarOpen={isSidebarOpen} />
        <Base>
          <Outlet />
        </Base>
        <ChatBot />
      </div>
    </div>
  );
}

export default MainLayout;