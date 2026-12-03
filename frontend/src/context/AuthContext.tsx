import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { authApi } from '@/modules/api/auth';
import { setAccessToken, ApiError } from '@/modules/api/client';
import { storage, storageKeys } from '@/modules/storage';
import type { Usuario, Rol } from '@/modules/types';

export interface Cuenta {
  nombre: string;
  email: string;
  rol: Rol;
  accessToken: string;
  refreshToken: string;
}

interface AuthContextValue {
  usuario: Usuario | null;
  initializing: boolean;
  cuentas: Cuenta[];
  cuentaActual: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (
    nombre: string,
    email: string,
    password: string,
    confirmPassword: string,
  ) => Promise<void>;
  socialLogin: (token: string) => Promise<void>;
  logout: () => Promise<void>;
  cambiarCuenta: (email: string) => Promise<void>;
  removeCuenta: (email: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [cuentas, setCuentas] = useState<Cuenta[]>([]);
  const [cuentaActual, setCuentaActual] = useState<string | null>(null);

  const loadCuentas = useCallback(async (): Promise<Cuenta[]> => {
    const raw = await storage.getItem(storageKeys.CUENTAS_KEY);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }, []);

  const saveCuentas = useCallback(async (lista: Cuenta[]) => {
    await storage.setItem(storageKeys.CUENTAS_KEY, JSON.stringify(lista));
  }, []);

  const upsertCuenta = useCallback(async (cuenta: Cuenta) => {
    setCuentas((prev) => {
      const next = prev.filter((c) => c.email !== cuenta.email);
      next.unshift(cuenta);
      saveCuentas(next);
      return next;
    });
  }, [saveCuentas]);

  const clearSession = useCallback(async () => {
    setAccessToken(null);
    setUsuario(null);
    setCuentaActual(null);
    await Promise.all([
      storage.removeItem(storageKeys.ACCESS_KEY),
      storage.removeItem(storageKeys.REFRESH_KEY),
      storage.removeItem(storageKeys.USER_KEY),
    ]);
  }, []);

  const persistSession = useCallback(
    async (data: { usuario: Usuario; accessToken: string; refreshToken: string }) => {
      setAccessToken(data.accessToken);
      setUsuario(data.usuario);
      setCuentaActual(data.usuario.email);
      await storage.setItem(storageKeys.ACCESS_KEY, data.accessToken);
      await storage.setItem(storageKeys.REFRESH_KEY, data.refreshToken);
      await storage.setItem(storageKeys.USER_KEY, JSON.stringify(data.usuario));
      await upsertCuenta({
        nombre: data.usuario.nombre,
        email: data.usuario.email,
        rol: data.usuario.rol,
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
      });
    },
    [upsertCuenta],
  );

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const lista = await loadCuentas();
        if (active) setCuentas(lista);

        const token = await storage.getItem(storageKeys.ACCESS_KEY);
        const userJson = await storage.getItem(storageKeys.USER_KEY);

        if (token) setAccessToken(token);
        if (userJson) {
          try {
            const parsed = JSON.parse(userJson);
            if (active) {
              setUsuario(parsed);
              setCuentaActual(parsed.email);
            }
          } catch {
            // usuario corrupto, se ignora
          }
        }

        if (token) {
          try {
            const res = await authApi.me();
            if (active) {
              setUsuario(res.usuario);
              setCuentaActual(res.usuario.email);
              await storage.setItem(storageKeys.USER_KEY, JSON.stringify(res.usuario));
            }
          } catch (e) {
            // Solo limpiamos la sesión si el token es realmente inválido/vencido (401).
            // En errores de red transitorios mantenemos la sesión guardada para no
            // desloguear al usuario sin motivo.
            if (active && e instanceof ApiError && e.status === 401) {
              await clearSession();
            }
          }
        }
      } finally {
        if (active) setInitializing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [clearSession, loadCuentas]);

  const login = useCallback(
    async (email: string, password: string) => {
      const res = await authApi.login(email, password);
      await persistSession(res);
    },
    [persistSession],
  );

  const register = useCallback(
    async (nombre: string, email: string, password: string, confirmPassword: string) => {
      const res = await authApi.register(nombre, email, password, confirmPassword);
      await persistSession(res);
    },
    [persistSession],
  );

  const socialLogin = useCallback(
    async (token: string) => {
      const res = await authApi.social(token);
      await persistSession(res);
    },
    [persistSession],
  );

  const cambiarCuenta = useCallback(async (email: string) => {
    const lista = await loadCuentas();
    const cuenta = lista.find((c) => c.email === email);
    if (!cuenta) return;

    setAccessToken(cuenta.accessToken);
    setCuentaActual(cuenta.email);
    await storage.setItem(storageKeys.ACCESS_KEY, cuenta.accessToken);
    await storage.setItem(storageKeys.REFRESH_KEY, cuenta.refreshToken);

    try {
      const res = await authApi.me();
      setUsuario(res.usuario);
      await storage.setItem(storageKeys.USER_KEY, JSON.stringify(res.usuario));
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) {
        await clearSession();
      } else {
        // error de red transitorio: mantenemos la info de la cuenta sin perder el rol
        setUsuario({ id: 0, nombre: cuenta.nombre, email: cuenta.email, rol: cuenta.rol });
      }
    }
  }, [loadCuentas, clearSession]);

  const logout = useCallback(async () => {
    const refreshToken = await storage.getItem(storageKeys.REFRESH_KEY);
    try {
      await authApi.logout(refreshToken);
    } catch {
      // ignoramos errores al cerrar sesión
    }
    const email = cuentaActual;
    await clearSession();
    if (email) {
      const next = (await loadCuentas()).filter((c) => c.email !== email);
      setCuentas(next);
      await saveCuentas(next);
    }
  }, [clearSession, cuentaActual, loadCuentas, saveCuentas]);

  const removeCuenta = useCallback(
    async (email: string) => {
      setCuentas((prev) => {
        const next = prev.filter((c) => c.email !== email);
        saveCuentas(next);
        return next;
      });
    },
    [saveCuentas],
  );

  const value = useMemo(
    () => ({
      usuario,
      initializing,
      cuentas,
      cuentaActual,
      login,
      register,
      socialLogin,
      logout,
      cambiarCuenta,
      removeCuenta,
    }),
    [usuario, initializing, cuentas, cuentaActual, login, register, socialLogin, logout, cambiarCuenta, removeCuenta],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  }
  return context;
}
