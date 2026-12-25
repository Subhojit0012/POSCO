import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  ApiError,
  getCurrentUser,
  login as loginRequest,
  logout as logoutRequest,
  register as registerRequest,
  updateFavorite,
  type User,
} from "./api";

type AuthStatus = "loading" | "authenticated" | "anonymous" | "error";

type AuthContextValue = {
  user: User | null;
  status: AuthStatus;
  error: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  setFavorite: (propertyId: string, favorite: boolean) => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<AuthStatus>("loading");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    getCurrentUser()
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser);
          setStatus("authenticated");
        }
      })
      .catch((requestError: unknown) => {
        if (!active) return;
        if (requestError instanceof ApiError && requestError.status === 401) {
          setStatus("anonymous");
          return;
        }
        setError(
          requestError instanceof Error
            ? requestError.message
            : "Could not verify your account.",
        );
        setStatus("error");
      });
    return () => {
      active = false;
    };
  }, []);

  const acceptUser = useCallback((nextUser: User) => {
    setUser(nextUser);
    setStatus("authenticated");
    setError(null);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const response = await loginRequest(email, password);
      acceptUser(response.user);
    },
    [acceptUser],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      const response = await registerRequest(name, email, password);
      acceptUser(response.user);
    },
    [acceptUser],
  );

  const logout = useCallback(async () => {
    await logoutRequest();
    setUser(null);
    setStatus("anonymous");
  }, []);

  const setFavorite = useCallback(
    async (propertyId: string, favorite: boolean) => {
      const response = await updateFavorite(propertyId, favorite);
      setUser((currentUser) =>
        currentUser
          ? {
              ...currentUser,
              favorites: response.favorites.map((property) => property._id),
            }
          : currentUser,
      );
    },
    [],
  );

  const value = useMemo(
    () => ({ user, status, error, login, register, logout, setFavorite }),
    [user, status, error, login, register, logout, setFavorite],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider.");
  }
  return context;
}
