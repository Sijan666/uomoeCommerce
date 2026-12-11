import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchCategories, fetchProducts, readCachedProducts } from "../services/productApi";
import Loader from "../components/Loader";

const ShopContext = createContext(null);
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(readCachedProducts);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(products.length === 0);
  const [cart, setCart] = useState(() => read("uomo_cart", []));
  const [wishlist, setWishlist] = useState(() => read("uomo_wishlist", []));
  const [coupon, setCoupon] = useState(() => read("uomo_coupon", null));
  const [shipping, setShipping] = useState(() => read("uomo_shipping", "Free"));
  const [user, setUser] = useState(() => read("uomo_user", null));
  const [addresses, setAddresses] = useState(() => read("uomo_addresses", { billing: null, shipping: null }));
  const [orders, setOrders] = useState(() => read("uomo_orders", []));

  useEffect(() => {
    let active = true;
    Promise.allSettled([fetchProducts(), fetchCategories()]).then(([productResult, categoryResult]) => {
      if (!active) return;
      if (productResult.status === "fulfilled") setProducts(productResult.value);
      else if (!products.length) setProducts(readCachedProducts());
      if (categoryResult.status === "fulfilled") setCategories(categoryResult.value);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => { write("uomo_cart", cart); }, [cart]);
  useEffect(() => { write("uomo_wishlist", wishlist); }, [wishlist]);
  useEffect(() => { write("uomo_coupon", coupon); }, [coupon]);
  useEffect(() => { write("uomo_shipping", shipping); }, [shipping]);
  useEffect(() => { user ? write("uomo_user", user) : localStorage.removeItem("uomo_user"); }, [user]);
  useEffect(() => { write("uomo_addresses", addresses); }, [addresses]);
  useEffect(() => { write("uomo_orders", orders); }, [orders]);

  const addToCart = useCallback((item, options = {}) => {
    const entry = {
      id: item.id,
      title: item.title,
      price: Number(item.offerPrice ?? item.price) || 0,
      image: item.thumbnail || item.image || item.productImg || "",
      size: options.size || item.sizes?.[0] || "M",
      color: options.color || item.colors?.[0] || "Black",
      quantity: Math.max(1, Number(options.quantity) || 1),
    };
    setCart((current) => {
      const found = current.find((row) => row.id === entry.id && row.size === entry.size && row.color === entry.color);
      return found ? current.map((row) => (row === found ? { ...row, quantity: row.quantity + entry.quantity } : row)) : [...current, entry];
    });
  }, []);

  const changeQuantity = useCallback(
    (id, delta, size, color) =>
      setCart((current) =>
        current
          .map((row) =>
            row.id === id && (size == null || row.size === size) && (color == null || row.color === color)
              ? { ...row, quantity: row.quantity + delta }
              : row
          )
          .filter((row) => row.quantity > 0)
      ),
    []
  );

  const removeFromCart = useCallback(
    (id, size, color) =>
      setCart((current) =>
        current.filter(
          (row) => !(row.id === id && (size == null || row.size === size) && (color == null || row.color === color))
        )
      ),
    []
  );

  const applyCoupon = useCallback((code) => {
    const normalized = code.trim().toUpperCase();
    if (normalized === "SAVE10" || normalized === "UOMO20") {
      setCoupon(normalized);
      return true;
    }
    setCoupon(null);
    return false;
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discount = coupon === "SAVE10" ? subtotal * 0.1 : coupon === "UOMO20" ? Math.min(20, subtotal) : 0;
  const shippingCost = shipping === "Flat Rate" ? 49 : shipping === "Local Pickup" ? 8 : 0;
  const total = Math.max(0, subtotal - discount + shippingCost);

  const toggleWishlist = useCallback(
    (id) => setWishlist((current) => (current.includes(id) ? current.filter((entry) => entry !== id) : [...current, id])),
    []
  );

  const moveWishlistToCart = useCallback(
    (id) => {
      const product = products.find((item) => item.id === id);
      if (product) {
        addToCart(product);
        setWishlist((current) => current.filter((entry) => entry !== id));
      }
    },
    [products, addToCart]
  );

  const register = useCallback((details) => {
    const accounts = read("uomo_accounts", []);
    if (accounts.some((account) => account.email === details.email)) return null;
    const next = { ...details };
    write("uomo_accounts", [...accounts, next]);
    setUser({ name: next.name, email: next.email });
    return next;
  }, []);

  const login = useCallback((email, password) => {
    const accounts = read("uomo_accounts", []);
    const match = accounts.find((account) => account.email === email && account.password === password);
    if (match) {
      const next = { name: match.name, email: match.email };
      setUser(next);
      return next;
    }
    return null;
  }, []);

  const logout = useCallback(() => setUser(null), []);
  const saveAddresses = useCallback((value) => setAddresses((current) => ({ ...current, ...value })), []);

  const placeOrder = useCallback(
    (details = {}) => {
      if (!cart.length) return null;
      const order = {
        ...details,
        id: `UOMO-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
        items: cart,
        subtotal,
        coupon,
        discount,
        shipping,
        shippingCost,
        total,
        createdAt: new Date().toISOString(),
      };
      setOrders((current) => [order, ...current]);
      setCart([]);
      setCoupon(null);
      return order;
    },
    [cart, subtotal, coupon, discount, shipping, shippingCost, total]
  );

  const findOrder = useCallback(
    (id) => orders.find((order) => order.id.toLowerCase() === String(id).trim().toLowerCase()) || null,
    [orders]
  );

  const value = useMemo(
    () => ({
      products,
      loading,
      categories,
      cart,
      wishlist,
      wishlistCount: wishlist.length,
      cartCount: cart.reduce((sum, item) => sum + item.quantity, 0),
      subtotal,
      coupon,
      discount,
      shipping,
      shippingCost,
      total,
      user,
      addresses,
      orders,
      addToCart,
      changeQuantity,
      incrementQuantity: (id, size, color) => changeQuantity(id, 1, size, color),
      decrementQuantity: (id, size, color) => changeQuantity(id, -1, size, color),
      removeFromCart,
      applyCoupon,
      setShipping,
      toggleWishlist,
      moveWishlistToCart,
      register,
      login,
      logout,
      saveAddresses,
      placeOrder,
      findOrder,
    }),
    [
      products,
      loading,
      categories,
      cart,
      wishlist,
      subtotal,
      coupon,
      discount,
      shipping,
      shippingCost,
      total,
      user,
      addresses,
      orders,
      addToCart,
      changeQuantity,
      removeFromCart,
      applyCoupon,
      toggleWishlist,
      moveWishlistToCart,
      register,
      login,
      logout,
      saveAddresses,
      placeOrder,
      findOrder,
    ]
  );

  return <ShopContext.Provider value={value}>{loading ? <Loader /> : children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error("useShop must be used inside ShopProvider");
  return context;
}