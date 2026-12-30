import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";

export type Session = {
  userId: string;
  email: string;
  name?: string;
};

const SessionContext = createContext<{
  session: Session | null;
  setSession: (s: Session | null) => void;
  logout: () => void;
} | null>(null);

const STORAGE = "shareride_session";

function load(): Session | null {
  try {
    const raw = localStorage.getItem(STORAGE);
    if (!raw) return null;
    const s = JSON.parse(raw) as Session;
    return s?.userId ? s : null;
  } catch {
    return null;
  }
}

export function SessionProvider({ children }: { children: ReactNode }) {
  const [session, setSessionState] = useState<Session | null>(() =>
    typeof window !== "undefined" ? load() : null
  );

  const setSession = useCallback((s: Session | null) => {
    setSessionState(s);
    if (s) localStorage.setItem(STORAGE, JSON.stringify(s));
    else localStorage.removeItem(STORAGE);
  }, []);

  const logout = useCallback(() => {
    setSessionState(null);
    localStorage.removeItem(STORAGE);
    localStorage.removeItem("shareride_token");
  }, []);

  const value = useMemo(
    () => ({ session, setSession, logout }),
    [session, setSession, logout]
  );

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

export function useSession() {
  const ctx = useContext(SessionContext);
  if (!ctx) throw new Error("useSession outside SessionProvider");
  return ctx;
}
