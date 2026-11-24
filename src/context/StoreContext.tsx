import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  CartItem,
  Category,
  CustomerUser,
  HeroSlide,
  Language,
  Product,
  SiteSettings,
  StaffUser,
  TVSettings,
  ThemeMode,
} from '../types';

interface StoreContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  theme: ThemeMode;
  setTheme: (t: ThemeMode) => void;
  toggleTheme: () => void;
  route: string;
  navigate: (to: string) => void;
  loading: boolean;
  categories: Category[];
  products: Product[];
  heroSlides: HeroSlide[];
  tvSettings: TVSettings | null;
  siteSettings: SiteSettings | null;
  refreshBootstrap: () => Promise<void>;
  cart: CartItem[];
  addToCart: (product: Product, quantity?: number, color?: string, size?: string) => void;
  updateCartQty: (productId: number, quantity: number, color?: string, size?: string) => void;
  removeFromCart: (productId: number, color?: string, size?: string) => void;
  clearCart: () => void;
  cartDrawerOpen: boolean;
  setCartDrawerOpen: (open: boolean) => void;
  wishlist: number[];
  toggleWishlist: (productId: number) => void;
  customerToken: string | null;
  customerUser: CustomerUser | null;
  setCustomerSession: (token: string | null, user: CustomerUser | null) => void;
  staffToken: string | null;
  staffUser: StaffUser | null;
  setStaffSession: (token: string | null, user: StaffUser | null) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = 'merkato_tv_cart_v1';
const WISHLIST_STORAGE_KEY = 'merkato_tv_wishlist_v1';
const LANG_STORAGE_KEY = 'merkato_tv_lang_v1';
const THEME_STORAGE_KEY = 'merkato_tv_theme_v1';

function getInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'night') return 'dark';
    if (saved === 'light' || saved === 'day') return 'light';
    if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // ignore storage access issues
  }
  return 'light';
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    return saved === 'am' ? 'am' : 'en';
  });

  const [theme, setThemeState] = useState<ThemeMode>(getInitialTheme);

  const [route, setRoute] = useState<string>(() => window.location.pathname + window.location.search);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [tvSettings, setTvSettings] = useState<TVSettings | null>(null);
  const [siteSettings, setSiteSettings] = useState<SiteSettings | null>(null);

  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);

  const [wishlist, setWishlist] = useState<number[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as number[]) : [];
    } catch {
      return [];
    }
  });

  // Auth tokens kept strictly in React memory
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [customerUser, setCustomerUser] = useState<CustomerUser | null>(null);
  const [staffToken, setStaffToken] = useState<string | null>(null);
  const [staffUser, setStaffUser] = useState<StaffUser | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  const setLang = useCallback((l: Language) => {
    setLangState(l);
    localStorage.setItem(LANG_STORAGE_KEY, l);
    document.documentElement.lang = l === 'am' ? 'am' : 'en';
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
      root.style.colorScheme = 'dark';
    } else {
      root.classList.remove('dark');
      root.style.colorScheme = 'light';
    }
    try {
      localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // ignore storage access issues
    }
  }, [theme]);

  const setTheme = useCallback((next: ThemeMode) => {
    setThemeState(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const navigate = useCallback((to: string) => {
    if (to !== window.location.pathname + window.location.search) {
      window.history.pushState({}, '', to);
    }
    setRoute(to);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  useEffect(() => {
    const onPop = () => {
      setRoute(window.location.pathname + window.location.search);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await fetch('/api/bootstrap');
      if (!res.ok) throw new Error('Failed to load catalog');
      const data = await res.json();
      setCategories(data.categories || []);
      setProducts(data.products || []);
      setHeroSlides(data.hero_slides || []);
      setTvSettings(data.tv_settings || null);
      setSiteSettings(data.site_settings || null);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrap();
  }, [refreshBootstrap]);

  useEffect(() => {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
  }, [wishlist]);

  const addToCart = useCallback(
    (product: Product, quantity = 1, color?: string, size?: string) => {
      const chosenColor = color || product.colors[0] || '';
      const chosenSize = size || product.sizes[0] || '';
      setCart((prev) => {
        const idx = prev.findIndex(
          (i) =>
            i.product.id === product.id &&
            (i.selectedColor || '') === chosenColor &&
            (i.selectedSize || '') === chosenSize
        );
        if (idx >= 0) {
          const updated = [...prev];
          updated[idx] = {
            ...updated[idx],
            quantity: Math.min(product.stock || 99, updated[idx].quantity + quantity),
          };
          return updated;
        }
        return [...prev, { product, quantity, selectedColor: chosenColor, selectedSize: chosenSize }];
      });
      setCartDrawerOpen(true);
    },
    []
  );

  const updateCartQty = useCallback((productId: number, quantity: number, color = '', size = '') => {
    setCart((prev) => {
      if (quantity <= 0) {
        return prev.filter(
          (i) =>
            !(
              i.product.id === productId &&
              (i.selectedColor || '') === color &&
              (i.selectedSize || '') === size
            )
        );
      }
      return prev.map((i) =>
        i.product.id === productId &&
        (i.selectedColor || '') === color &&
        (i.selectedSize || '') === size
          ? { ...i, quantity: Math.min(i.product.stock || 99, quantity) }
          : i
      );
    });
  }, []);

  const removeFromCart = useCallback((productId: number, color = '', size = '') => {
    setCart((prev) =>
      prev.filter(
        (i) =>
          !(
            i.product.id === productId &&
            (i.selectedColor || '') === color &&
            (i.selectedSize || '') === size
          )
      )
    );
  }, []);

  const clearCart = useCallback(() => setCart([]), []);

  const toggleWishlist = useCallback(
    (productId: number) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        const next = exists ? prev.filter((id) => id !== productId) : [...prev, productId];
        showToast(exists ? 'Removed from wishlist' : 'Saved to wishlist');
        return next;
      });
    },
    [showToast]
  );

  const setCustomerSession = useCallback((token: string | null, user: CustomerUser | null) => {
    setCustomerToken(token);
    setCustomerUser(user);
  }, []);

  const setStaffSession = useCallback((token: string | null, user: StaffUser | null) => {
    setStaffToken(token);
    setStaffUser(user);
  }, []);

  return (
    <StoreContext.Provider
      value={{
        lang,
        setLang,
        theme,
        setTheme,
        toggleTheme,
        route,
        navigate,
        loading,
        categories,
        products,
        heroSlides,
        tvSettings,
        siteSettings,
        refreshBootstrap,
        cart,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        cartDrawerOpen,
        setCartDrawerOpen,
        wishlist,
        toggleWishlist,
        customerToken,
        customerUser,
        setCustomerSession,
        staffToken,
        staffUser,
        setStaffSession,
        toastMessage,
        showToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
