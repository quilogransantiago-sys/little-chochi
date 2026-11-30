import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { storage } from '@/modules/storage';
import type { Producto } from '@/modules/types';

export interface CartItem {
  producto: Producto;
  cantidad: number;
}

interface CartContextValue {
  items: CartItem[];
  totalCantidad: number;
  totalPrecio: number;
  add: (producto: Producto, cantidad?: number) => void;
  remove: (productoId: number) => void;
  setCantidad: (productoId: number, cantidad: number) => void;
  clear: () => void;
}

const CART_KEY = 'little_chochi:carrito';

const CartContext = createContext<CartContextValue | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);

  // Restaurar el carrito guardado.
  useEffect(() => {
    let active = true;
    (async () => {
      const raw = await storage.getItem(CART_KEY);
      if (active && raw) {
        try {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) setItems(parsed);
        } catch {
          // carrito corrupto: se ignora
        }
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Persistir ante cada cambio.
  useEffect(() => {
    storage.setItem(CART_KEY, JSON.stringify(items));
  }, [items]);

  const add = useCallback((producto: Producto, cantidad = 1) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.producto.id === producto.id);
      if (existing) {
        return prev.map((i) =>
          i.producto.id === producto.id ? { ...i, cantidad: i.cantidad + cantidad } : i,
        );
      }
      return [...prev, { producto, cantidad }];
    });
  }, []);

  const remove = useCallback((productoId: number) => {
    setItems((prev) => prev.filter((i) => i.producto.id !== productoId));
  }, []);

  const setCantidad = useCallback((productoId: number, cantidad: number) => {
    if (cantidad <= 0) {
      setItems((prev) => prev.filter((i) => i.producto.id !== productoId));
      return;
    }
    setItems((prev) => prev.map((i) => (i.producto.id === productoId ? { ...i, cantidad } : i)));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const totalCantidad = items.reduce((acc, i) => acc + i.cantidad, 0);
    const totalPrecio = items.reduce((acc, i) => acc + i.producto.precio * i.cantidad, 0);
    return { items, totalCantidad, totalPrecio, add, remove, setCantidad, clear };
  }, [items, add, remove, setCantidad, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart debe usarse dentro de CartProvider');
  return ctx;
}
