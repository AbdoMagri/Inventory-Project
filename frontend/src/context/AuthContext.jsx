import { createContext, useContext, useState, useEffect } from "react";
import { tokenStore, refreshTokens, getExp } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const signOut = () => {
    tokenStore.clear();
    setUser(null);
    localStorage.removeItem("user");
  };

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("user");

    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const initializeAuth = async () => {
      const saved = localStorage.getItem("user");
      const refreshToken = tokenStore.getRefresh();

      if (!saved || !refreshToken) {
        signOut();
        setLoading(false);
        return;
      }

      try {
        const accessToken = tokenStore.get();

        // Refresh if access token is missing or expired
        if (!accessToken || getExp(accessToken) - Date.now() < 30_000) {
          await refreshTokens();
        }
      } catch (e) {
        console.error("init refresh failed:", e);
        signOut();
      } finally {
        setLoading(false);
      }
    };

    initializeAuth();
  }, []);

  const updateUser = (patch) => {
  const next = {
    ...user,
    udto: {
      ...user.udto,
      ...patch,
    },
  };

  setUser(next);
  localStorage.setItem("user", JSON.stringify(next));
};

  const signIn = ({ accessToken, refreshToken, user }) => {
    tokenStore.set(accessToken, refreshToken);
    setUser(user);
    localStorage.setItem("user", JSON.stringify(user));
  };

  return (
    <AuthContext.Provider value={{ user, signIn, signOut,updateUser ,loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export const Auth = () => useContext(AuthContext);
