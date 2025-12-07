import { createContext, useContext, useEffect, useState } from "react";
import type { User, UserRole } from "../lib/supabase";
import type { Session } from "@supabase/supabase-js";

interface AuthContextType {
  session: Session | null;
  user: User | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Temporary static credentials
const staticUsers = [
  {
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
  },
  {
    email: "superadmin@example.com",
    password: "super123",
    role: "super_admin",
  },
  {
    email: "enterprise@example.com",
    password: "enter123",
    role: "enterprise",
  },
];

export function AuthProvider({ children }: { children: any }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true);

  // Restore from localStorage on first load
  useEffect(() => {
    const localUser = localStorage.getItem("user");
    const localSession = localStorage.getItem("session");

    Promise.resolve().then(() => {
      if (localUser) setUser(JSON.parse(localUser));
      if (localSession) setSession(JSON.parse(localSession));
      setLoading(false);
    });
  }, []);

  const signIn = async (email: string, password: string) => {
    // Static login before Supabase
    const foundUser = staticUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (!foundUser) {
      throw new Error("Invalid email or password");
    }

    const fakeSession = { id: Date.now() };
    const userData = {
      id: foundUser.email,
      email: foundUser.email,
      role: foundUser.role as UserRole,
    };

    setSession(fakeSession as any);
    setUser(userData);

    localStorage.setItem("user", JSON.stringify(userData));
    localStorage.setItem("session", JSON.stringify(fakeSession));
  };

  const signOut = async () => {
    setUser(null);
    setSession(null);
    localStorage.removeItem("user");
    localStorage.removeItem("session");
  };

  return (
    <AuthContext.Provider value={{ session, user, loading, signIn, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
