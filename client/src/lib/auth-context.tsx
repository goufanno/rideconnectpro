import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";

type SessionCommunity = {
  id: number;
  name: string;
  createdAt?: unknown;
};

interface AuthState {
  community: SessionCommunity | null;
  username: string | null;
}

interface AuthContextType extends AuthState {
  login: (community: SessionCommunity, username: string) => void;
  logout: () => void;
  isAuthenticated: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    try {
      const stored = localStorage.getItem("travelconnect_auth");
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (err) {
      console.error("Failed to parse auth state", err);
    }
    return { community: null, username: null };
  });

  useEffect(() => {
    localStorage.setItem("travelconnect_auth", JSON.stringify(state));
  }, [state]);

  const login = (community: SessionCommunity, username: string) => {
    setState({ community, username });
  };

  const logout = () => {
    setState({ community: null, username: null });
    localStorage.removeItem("travelconnect_auth");
  };

  return (
    <AuthContext.Provider
      value={{
        ...state,
        login,
        logout,
        isAuthenticated: !!state.community && !!state.username,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
