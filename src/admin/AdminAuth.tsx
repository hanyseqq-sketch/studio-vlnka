import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { api, type ApiError } from "../lib/api";
import type { AdminUser } from "../lib/types";

interface AuthState {
  user: AdminUser | null;
  csrf: string;
  loading: boolean;
}

interface AdminAuthValue extends AuthState {
  login: (email: string, password: string) => Promise<AdminUser>;
  logout: () => Promise<void>;
  request: <T>(path: string, options?: RequestOptions) => Promise<T>;
}

interface RequestOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
}

const AdminAuthContext = createContext<AdminAuthValue | null>(null);

export function AdminAuthProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AuthState>({
    user: null,
    csrf: "",
    loading: true,
  });

  useEffect(() => {
    let alive = true;
    api<{ user: AdminUser; csrf: string }>("/api/admin/me")
      .then((data) => {
        if (alive) setState({ user: data.user, csrf: data.csrf, loading: false });
      })
      .catch(() => {
        if (alive) setState({ user: null, csrf: "", loading: false });
      });
    return () => {
      alive = false;
    };
  }, []);

  const login = useCallback(async (email: string, password: string) => {
    const data = await api<{ user: AdminUser; csrf: string }>("/api/admin/login", {
      method: "POST",
      body: { email, password },
    });
    setState({ user: data.user, csrf: data.csrf, loading: false });
    return data.user;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api("/api/admin/logout", { method: "POST", csrf: state.csrf });
    } finally {
      setState({ user: null, csrf: "", loading: false });
    }
  }, [state.csrf]);

  const request = useCallback(
    async <T,>(path: string, options: RequestOptions = {}) => {
      try {
        return await api<T>(path, {
          method: options.method ?? "GET",
          body: options.body,
          csrf: state.csrf,
        });
      } catch (error) {
        const apiError = error as ApiError;
        if (apiError.status === 401) {
          setState({ user: null, csrf: "", loading: false });
        }
        throw error;
      }
    },
    [state.csrf]
  );

  const value = useMemo(
    () => ({ ...state, login, logout, request }),
    [state, login, logout, request]
  );

  return <AdminAuthContext.Provider value={value}>{children}</AdminAuthContext.Provider>;
}

export function useAdminAuth(): AdminAuthValue {
  const context = useContext(AdminAuthContext);
  if (!context) throw new Error("useAdminAuth must be used inside AdminAuthProvider");
  return context;
}
