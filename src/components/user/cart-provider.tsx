'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { getCartSnapshotAction, type CartSnapshot } from '@/actions/user/cart';
import type { CartLine, CartLineKind } from '@/actions/user/cart-pricing';

const STORAGE_KEY = 'nc36_cart';
const MAX_QUANTITY = 99;

interface CartContextValue {
  lines: CartLine[];
  /** Giá, tồn kho, trạng thái mới nhất từ server (null khi đang tải lần đầu). */
  snapshot: CartSnapshot | null;
  /** true khi giỏ vừa thay đổi và server chưa trả giá mới. */
  isSyncing: boolean;
  /** true khi đã đọc xong giỏ hàng lưu trong trình duyệt. */
  isLoaded: boolean;
  totalQuantity: number;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  /** Thêm món vào giỏ; mặc định mở giỏ hàng nổi (openDrawer: false để không mở). */
  addItem: (kind: CartLineKind, id: number, quantity?: number, options?: { openDrawer?: boolean }) => void;
  setQuantity: (kind: CartLineKind, id: number, quantity: number) => void;
  removeItem: (kind: CartLineKind, id: number) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

function readStoredLines(): CartLine[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (l): l is CartLine =>
        (l?.kind === 'product' || l?.kind === 'combo') &&
        Number.isSafeInteger(l?.id) &&
        Number.isSafeInteger(l?.quantity) &&
        l.quantity > 0
    );
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [snapshot, setSnapshot] = useState<CartSnapshot | null>(null);
  const [syncedKey, setSyncedKey] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setLines(readStoredLines());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const key = JSON.stringify(lines);
    window.localStorage.setItem(STORAGE_KEY, key);
    let cancelled = false;
    getCartSnapshotAction(lines)
      .then((result) => {
        if (cancelled) return;
        setSnapshot(result);
        setSyncedKey(key);
      })
      .catch(() => {
        if (!cancelled) setSnapshot(null);
      });
    return () => {
      cancelled = true;
    };
  }, [lines, loaded]);

  const addItem = useCallback(
    (kind: CartLineKind, id: number, quantity = 1, options?: { openDrawer?: boolean }) => {
      setLines((current) => {
        const existing = current.find((l) => l.kind === kind && l.id === id);
        if (existing) {
          return current.map((l) =>
            l === existing ? { ...l, quantity: Math.min(l.quantity + quantity, MAX_QUANTITY) } : l
          );
        }
        return [...current, { kind, id, quantity: Math.min(quantity, MAX_QUANTITY) }];
      });
      if (options?.openDrawer !== false) setIsOpen(true);
    },
    []
  );

  const setQuantity = useCallback((kind: CartLineKind, id: number, quantity: number) => {
    const next = Math.max(1, Math.min(Math.floor(quantity), MAX_QUANTITY));
    setLines((current) =>
      current.map((l) => (l.kind === kind && l.id === id ? { ...l, quantity: next } : l))
    );
  }, []);

  const removeItem = useCallback((kind: CartLineKind, id: number) => {
    setLines((current) => current.filter((l) => !(l.kind === kind && l.id === id)));
  }, []);

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      snapshot,
      isSyncing: !loaded || syncedKey !== JSON.stringify(lines),
      isLoaded: loaded,
      totalQuantity: lines.reduce((sum, l) => sum + l.quantity, 0),
      isOpen,
      openCart: () => setIsOpen(true),
      closeCart: () => setIsOpen(false),
      addItem,
      setQuantity,
      removeItem,
      clearCart: () => setLines([]),
    }),
    [lines, snapshot, loaded, syncedKey, isOpen, addItem, setQuantity, removeItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart phải được dùng bên trong <CartProvider>.');
  return context;
}
