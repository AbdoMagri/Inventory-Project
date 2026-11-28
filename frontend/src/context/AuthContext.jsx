import { createContext, useContext, useState } from "react";
import { tokenStore } from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {


const [user, setUser] = useState(() => {
  const saved = localStorage.getItem("user");
  if (!tokenStore.getRefresh() || !saved) {
    tokenStore.clear();
    localStorage.removeItem("user");
    return null;
  }
  return JSON.parse(saved);
});

const signIn = ({ accessToken, refreshToken, user }) => {
  tokenStore.set(accessToken, refreshToken);
  setUser(user);
  localStorage.setItem("user", JSON.stringify(user));
};

const signOut = () => {
  tokenStore.clear();
  setUser(null);
  localStorage.removeItem("user");
};

  return (
    <AuthContext.Provider value={{ user, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export const Auth = () => useContext(AuthContext);