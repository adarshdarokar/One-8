import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import { triggerHaptic } from '../utils/haptic.js';

const QuickViewContext = createContext(null);

export function QuickViewProvider({ children }) {
  const [activeProduct, setActiveProduct] = useState(null);
  const [cartItems, setCartItems] = useState([]);
  const [cartAddedMap, setCartAddedMap] = useState({});
  const returnFocusRef = useRef(null);
  const lastAddRef = useRef({ key: '', time: 0 });

  const openQuickView = useCallback((product, triggerEl = null) => {
    if (!product) return;
    returnFocusRef.current = triggerEl || document.activeElement;
    setActiveProduct(product);
  }, []);

  const closeQuickView = useCallback(() => {
    setActiveProduct(null);
    const el = returnFocusRef.current;
    returnFocusRef.current = null;
    if (el && typeof el.focus === 'function') {
      requestAnimationFrame(() => {
        try {
          el.focus({ preventScroll: true });
        } catch {}
      });
    }
  }, []);

  const addToBag = useCallback(({ product, color, size }) => {
    if (!product) return { added: false, reason: 'invalid' };

    const variantKey = `${product.id}__${color || ''}__${size || ''}`;
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    // Prevent accidental rapid duplicate additions within 350ms
    if (lastAddRef.current.key === variantKey && now - lastAddRef.current.time < 350) {
      return { added: false, reason: 'duplicate' };
    }
    lastAddRef.current = { key: variantKey, time: now };

    triggerHaptic(12);
    setCartItems((prev) => {
      const idx = prev.findIndex((item) => item.variantKey === variantKey);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + 1 };
        return next;
      }
      return [
        ...prev,
        {
          variantKey,
          productId: product.id,
          name: product.name,
          price: product.price || '',
          color: color || '',
          size: size || '',
          image: product.image,
          quantity: 1,
        },
      ];
    });
    setCartAddedMap((prev) => ({ ...prev, [product.id]: true }));
    return { added: true };
  }, []);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const value = useMemo(
    () => ({
      activeProduct,
      openQuickView,
      closeQuickView,
      cartItems,
      cartCount,
      cartAddedMap,
      addToBag,
    }),
    [activeProduct, openQuickView, closeQuickView, cartItems, cartCount, cartAddedMap, addToBag]
  );

  return (
    <QuickViewContext.Provider value={value}>{children}</QuickViewContext.Provider>
  );
}

export function useQuickView() {
  const ctx = useContext(QuickViewContext);
  if (!ctx) {
    throw new Error('useQuickView must be used within a QuickViewProvider');
  }
  return ctx;
}
