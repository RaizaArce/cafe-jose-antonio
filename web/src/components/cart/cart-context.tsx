"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";

export type CartLine = {
  key: string; // product id + option
  productId: string;
  name: string;
  option?: string;
  image?: string;
  unitPrice: number;
  qty: number;
};

type State = { lines: CartLine[]; ready: boolean };

type Action =
  | { type: "add"; line: Omit<CartLine, "qty">; qty?: number }
  | { type: "setQty"; key: string; qty: number }
  | { type: "remove"; key: string }
  | { type: "clear" }
  | { type: "hydrate"; lines: CartLine[] };

function reducer(state: State, action: Action): State {
  // Hydrating from storage also marks the order as ready to show.
  if (action.type === "hydrate") return { lines: action.lines, ready: true };
  return { ...linesReducer(state, action), ready: state.ready };
}

function linesReducer(state: State, action: Action): Pick<State, "lines"> {
  switch (action.type) {
    case "add": {
      const qty = action.qty ?? 1;
      const found = state.lines.find((l) => l.key === action.line.key);
      if (found) {
        return {
          lines: state.lines.map((l) =>
            l.key === action.line.key ? { ...l, qty: Math.min(99, l.qty + qty) } : l,
          ),
        };
      }
      return { lines: [...state.lines, { ...action.line, qty }] };
    }
    case "setQty":
      return {
        lines: state.lines
          .map((l) => (l.key === action.key ? { ...l, qty: Math.min(99, action.qty) } : l))
          .filter((l) => l.qty > 0),
      };
    case "remove":
      return { lines: state.lines.filter((l) => l.key !== action.key) };
    case "clear":
      return { lines: [] };
    case "hydrate":
      return { lines: action.lines };
  }
}

// The last add, kept so a stray tap can be undone from the toast.
export type LastAdded = { id: number; line: Omit<CartLine, "qty">; qty: number };

type CartApi = {
  lines: CartLine[];
  /** False until the saved order has been read from this browser. */
  ready: boolean;
  count: number;
  subtotal: number;
  isOpen: boolean;
  lastAdded: LastAdded | null;
  undoLast: () => void;
  dismissLast: () => void;
  open: () => void;
  close: () => void;
  add: (line: Omit<CartLine, "qty">, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  remove: (key: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartApi | null>(null);
const STORAGE_KEY = "ja-pedido-v1";

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, { lines: [], ready: false });
  const [isOpen, setOpen] = useState(false);
  // Skips the first persist pass so the empty initial state never
  // overwrites an order saved in a previous visit.
  const persistReady = useRef(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      dispatch({ type: "hydrate", lines: raw ? (JSON.parse(raw) as CartLine[]) : [] });
    } catch {
      // Storage blocked or corrupt: start with an empty order.
      dispatch({ type: "hydrate", lines: [] });
    }
  }, []);

  useEffect(() => {
    if (!persistReady.current) {
      persistReady.current = true;
      return;
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state.lines));
    } catch {
      // Not persisting is acceptable; the order still works in memory.
    }
  }, [state.lines]);

  const [lastAdded, setLastAdded] = useState<LastAdded | null>(null);
  const lastRef = useRef<LastAdded | null>(null);
  const linesRef = useRef(state.lines);
  useEffect(() => {
    linesRef.current = state.lines;
    lastRef.current = lastAdded;
  });

  const add = useCallback((line: Omit<CartLine, "qty">, qty = 1) => {
    dispatch({ type: "add", line, qty });
    setLastAdded({ id: Date.now(), line, qty });
  }, []);

  const undoLast = useCallback(() => {
    const last = lastRef.current;
    if (last) {
      const current = linesRef.current.find((l) => l.key === last.line.key);
      if (current) dispatch({ type: "setQty", key: last.line.key, qty: current.qty - last.qty });
    }
    setLastAdded(null);
  }, []);
  const dismissLast = useCallback(() => setLastAdded(null), []);
  const setQty = useCallback((key: string, qty: number) => dispatch({ type: "setQty", key, qty }), []);
  const remove = useCallback((key: string) => dispatch({ type: "remove", key }), []);
  const clear = useCallback(() => dispatch({ type: "clear" }), []);

  const api = useMemo<CartApi>(() => {
    const count = state.lines.reduce((n, l) => n + l.qty, 0);
    const subtotal = state.lines.reduce((n, l) => n + l.qty * l.unitPrice, 0);
    return {
      lines: state.lines,
      ready: state.ready,
      count,
      subtotal,
      isOpen,
      lastAdded,
      undoLast,
      dismissLast,
      open: () => {
        setLastAdded(null);
        setOpen(true);
      },
      close: () => setOpen(false),
      add,
      setQty,
      remove,
      clear,
    };
  }, [state.lines, state.ready, isOpen, lastAdded, undoLast, dismissLast, add, setQty, remove, clear]);

  return <CartContext.Provider value={api}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used inside <CartProvider>");
  return ctx;
}
