import { createContext, useState, useContext, useEffect } from "react";
import { api } from "../services/api";

const AuthContext = createContext();

const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loadingUser, setLoadingUser] = useState(true);

  useEffect(() => {
    api.me()
      .then((data) => {
        setUser({ ...data, authenticated: true });
      })
      .catch(() => {
        setUser(null);
      })
      .finally(() => {
        setLoadingUser(false);
      });
  }, []);

  useEffect(() => {
    function handleUnauthorized() {
      setUser(null);
    }
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    return () => window.removeEventListener("auth:unauthorized", handleUnauthorized);
  }, []);

  const setAuth = (authUser) => {
    setUser(authUser);
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch (err) {
      console.error("Erro ao fazer logout:", err);
    }
    setUser(null);
  };

  const hasRole = (...allowedRoles) => !!user?.role && allowedRoles.includes(user.role);

  return (
    <AuthContext.Provider value={{ user, setAuth, logout, hasRole, loadingUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthProvider;