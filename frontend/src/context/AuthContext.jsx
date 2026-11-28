import { createContext, useContext, useState } from "react";
import { clinicApi } from "../services/clinicApi";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => clinicApi.getSessionAny());
  const [rememberMe, setRememberMe] = useState(true);

  const user = session?.user || null;
  const token = session?.token || null;

  const login = async (credentials, remember = true) => {
    const res = await clinicApi.postLogin(credentials);
    if (res.success) {
      const nextSession = { token: res.token, user: res.user };
      setRememberMe(remember);
      setSession(nextSession);
      clinicApi.saveSession(nextSession, remember);
    }
    return res;
  };

  const register = async (payload) => {
    const reg = await clinicApi.postRegister(payload);
    if (!reg.success) return reg;
    return login({ username: payload.username, password: payload.password }, true);
  };

  const logout = async () => {
    await clinicApi.postSignOut(token);
    setSession(null);
    clinicApi.saveSession(null);
  };

  const updateCurrentUser = async (updates) => {
    if (!user) return { success: false, message: "Not authenticated" };
    const res = await clinicApi.updateUser(user._id, updates, user.username);
    if (res.success) {
      const nextSession = { token, user: res.user };
      setSession(nextSession);
      clinicApi.saveSession(nextSession, rememberMe);
    }
    return res;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: Boolean(user && token),
        login,
        register,
        logout,
        updateCurrentUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
