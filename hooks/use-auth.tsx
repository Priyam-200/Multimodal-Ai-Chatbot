"use client";

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";

interface User {
  /** User's unique identifier. */
  id: string;
  /** User's display name. */
  name: string;
  /** User's email address. */
  email: string;
}

interface AuthContextValue {
  /** The currently authenticated user, or null if not logged in. */
  user: User | null;
  /** Whether the auth state is still being resolved on mount. */
  isLoading: boolean;
  /**
   * Simulates a login. Stores user in sessionStorage and updates state.
   * @param email - The user's email address.
   * @param password - The user's password (validated client-side only).
   */
  login: (email: string, password: string) => Promise<void>;
  /**
   * Simulates sign-up. Stores user in sessionStorage and updates state.
   * @param name - The user's display name.
   * @param email - The user's email address.
   * @param password - The user's password (validated client-side only).
   */
  signup: (name: string, email: string, password: string) => Promise<void>;
  /** Logs the user out by clearing sessionStorage and resetting state. */
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

const AUTH_STORAGE_KEY = "priyam-chatbot-user";

/**
 * Provides auth state and methods to all child components.
 * Uses sessionStorage to persist the frontend-only session.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  // Hydrate user from sessionStorage on mount
  useEffect(() => {
    try {
      const stored = sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (stored) {
        setUser(JSON.parse(stored));
      }
    } catch {
      // Ignore parse errors
    }
    setIsLoading(false);
  }, []);

  const login = useCallback(
    async (email: string, _password: string) => {
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      const newUser: User = {
        id: crypto.randomUUID(),
        name: email.split("@")[0],
        email,
      };

      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newUser));
      setUser(newUser);
      router.push("/");
    },
    [router],
  );

  const signup = useCallback(
    async (name: string, email: string, _password: string) => {
      // Simulate network delay
      await new Promise((resolve) => setTimeout(resolve, 800));

      const newUser: User = {
        id: crypto.randomUUID(),
        name,
        email,
      };

      sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(newUser));
      setUser(newUser);
      router.push("/");
    },
    [router],
  );

  const logout = useCallback(() => {
    sessionStorage.removeItem(AUTH_STORAGE_KEY);
    setUser(null);
    router.push("/login");
  }, [router]);

  return (
    <AuthContext.Provider value={{ user, isLoading, login, signup, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to access the auth context.
 * Must be used within an AuthProvider.
 * @returns The auth context value.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
