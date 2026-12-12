'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { CartSnapshot } from '@/actions/user/cart';
import type { CartLine, CartLineKind } from '@/actions/user/cart-pricing';

const STORAGE_KEY = 'nc36_cart';
const MAX_QUANTITY = 99;
const SNAPSHOT_URL = '/gio-hang/gia';
/** Chờ máy chủ tối đa 12 giây cho mỗi lần lấy giá. */
const SNAPSHOT_TIMEOUT_MS = 12_000;
/** Lỗi thì tự thử lại sau 2s, 4s, 8s rồi dừng (người dùng vẫn bấm "Thử lại" được). */
const AUTO_RETRY_DELAYS_MS = [2_000, 4_000, 8_000];

async function fetchSnapshot(lines: CartLine[]): Promise<CartSnapshot> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), SNAPSHOT_TIMEOUT_MS);
  try {
    const response = await fetch(SNAPSHOT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lines),
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    return (await response.json()) as CartSnapshot;
  } finally {
    clearTimeout(timer);
  }
}

interface CartContextValue {
  lines: CartLine[];
  /** Giá, tồn kho, trạng thái mới nhất từ server (null khi đang tải lần đầu). */
  snapshot: CartSnapshot | null;
  /** true khi giỏ vừa thay đổi và server chưa trả giá mới. */
  isSyncing: boolean;
  /** true khi lần lấy giá gần nhất bị lỗi hoặc quá thời gian. */
  syncFailed: boolean;
  /** Lấy lại giá ngay. */
  retrySync: () => void;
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
  const [syncFailed, setSyncFailed] = useState(false);
  /** Tăng lên để chạy lại việc lấy giá (thử lại). */
  const [attempt, setAttempt] = useState(0);
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setLines(readStoredLines());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const key = JSON.stringify(lines);
    window.localStorage.setItem(STORAGE_KEY, key);
  }, [lines, loaded]);

  // Số lần đã tự thử lại cho giỏ hiện tại (giỏ đổi thì đếm lại từ đầu).
  const autoRetriesRef = useRef(0);
  useEffect(() => {
    autoRetriesRef.current = 0;
  }, [lines]);

  useEffect(() => {
    if (!loaded) return;
    const key = JSON.stringify(lines);
    let cancelled = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;
    fetchSnapshot(lines)
      .then((result) => {
        if (cancelled) return;
        // Giữ ảnh chụp cũ khi lỗi, chỉ thay khi có kết quả mới.
        setSnapshot(result);
        setSyncedKey(key);
        setSyncFailed(false);
      })
      .catch(() => {
        if (cancelled) return;
        setSyncFailed(true);
        const delay = AUTO_RETRY_DELAYS_MS[autoRetriesRef.current];
        if (delay !== undefined) {
          retryTimer = setTimeout(() => {
            autoRetriesRef.current += 1;
            setAttempt((n) => n + 1);
          }, delay);
        }
      });
    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
    };
  }, [lines, loaded, attempt]);

  const retrySync = useCallback(() => {
    setSyncFailed(false);
    autoRetriesRef.current = 0;
    setAttempt((n) => n + 1);
  }, []);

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
      syncFailed,
      retrySync,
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
    [lines, snapshot, loaded, syncedKey, syncFailed, retrySync, isOpen, addItem, setQuantity, removeItem]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart phải được dùng bên trong <CartProvider>.');
  return context;
}
