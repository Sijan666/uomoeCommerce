import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchCategories, fetchProducts, readCachedProducts } from "../services/productApi";
import Loader from "../components/Loader";

const ShopContext = createContext(null);
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const slugify = (value) =>
  String(value || "")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
const ensureUniqueProductSlugs = (items) => {
  const usedSlugs = new Set();

  return items.map((item) => {
    const titleSlug = slugify(item.title) || "product";
    const baseSlug = slugify(item.slug) || titleSlug || `product-${item.id}`;
    let slug = baseSlug;

    if (usedSlugs.has(slug)) slug = `${titleSlug || "product"}-${item.id}`;

    let suffix = 1;
    while (usedSlugs.has(slug)) {
      slug = `${titleSlug || baseSlug}-${item.id}-${suffix}`;
      suffix += 1;
    }

    usedSlugs.add(slug);
    return { ...item, slug };
  });
};

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(() =>
    ensureUniqueProductSlugs(readCachedProducts()),
  );
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(products.length === 0);
  const [cart, setCart] = useState(() =>
    read("uomo_cart", []).map((item) => ({
      ...item,
      slug: slugify(item.slug || item.title) || `product-${item.id}`,
    })),
  );
  const [wishlist, setWishlist] = useState(() => read("uomo_wishlist", []));
  const [coupon, setCoupon] = useState(() => read("uomo_coupon", null));
  const [shipping, setShipping] = useState(() => {
    const saved = read("uomo_shipping", "Complimentary Standard");
    if (["Free", "Complimentary Standard"].includes(saved)) return "Standard Atelier Delivery";
    if (["Flat Rate", "Express Courier"].includes(saved)) return "Global Express Courier";
    if (["Local Pickup", "Same-Day Concierge"].includes(saved)) return "Private Same-Day Concierge";
    return saved;
  });
  const [user, setUser] = useState(() => read("uomo_user", null));
  const [addresses, setAddresses] = useState(() => read("uomo_addresses", { billing: null, shipping: null }));
  const [orders, setOrders] = useState(() => read("uomo_orders", []));

  useEffect(() => {
    let active = true;
    Promise.allSettled([fetchProducts(), fetchCategories()]).then(([productResult, categoryResult]) => {
      if (!active) return;
      if (productResult.status === "fulfilled") {
        setProducts(ensureUniqueProductSlugs(productResult.value));
      } else if (!products.length) {
        setProducts(ensureUniqueProductSlugs(readCachedProducts()));
      }
      if (categoryResult.status === "fulfilled") setCategories(categoryResult.value);
      setLoading(false);
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!products.length) return;

    setCart((current) =>
      current.map((item) => {
        const product = products.find((entry) => String(entry.id) === String(item.id));
        const fallbackSlug = `${slugify(item.title)}-${item.id}`;
        return {
          ...item,
          slug: product?.slug || slugify(item.slug || item.title) || fallbackSlug,
        };
      }),
    );
  }, [products]);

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
      slug:
        item.slug ||
        products.find((product) => String(product.id) === String(item.id))?.slug ||
        `${slugify(item.title) || "product"}-${item.id}`,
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
  }, [products]);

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
    if (["SAVE10", "UOMO15", "UOMO20"].includes(normalized)) {
      setCoupon(normalized);
      return true;
    }
    setCoupon(null);
    return false;
  }, []);

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountRate = coupon === "SAVE10" ? 0.1 : coupon === "UOMO15" ? 0.15 : coupon === "UOMO20" ? 0.2 : 0;
  const discount = subtotal * discountRate;
  const shippingCost =
    shipping === "Standard Atelier Delivery"
      ? subtotal >= 150
        ? 0
        : 10
      : shipping === "Global Express Courier"
        ? subtotal >= 250
          ? 0
          : 15
        : shipping === "Private Same-Day Concierge"
          ? 25
          : shipping === "Express Courier"
            ? 15
            : shipping === "Same-Day Concierge"
              ? 25
              : 0;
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
    const email = String(details.email || "").trim().toLowerCase();
    if (accounts.some((account) => String(account.email).toLowerCase() === email)) return null;
    const next = { ...details, email };
    write("uomo_accounts", [...accounts, next]);
    setUser({ name: next.name, email: next.email, phone: next.phone || "" });
    return next;
  }, []);

  const login = useCallback((email, password) => {
    const accounts = read("uomo_accounts", []);
    const normalizedEmail = String(email || "").trim().toLowerCase();
    const demoEmail = "client@uomo-archive.com";
    const demoPassword = "Uomo2026!";
    let match = accounts.find(
      (account) => String(account.email).toLowerCase() === normalizedEmail && account.password === password,
    );
    if (!match && normalizedEmail === demoEmail && password === demoPassword) {
      match = { name: "UOMO Private Client", email: demoEmail, phone: "+1 246-345-0695", password: demoPassword };
      write("uomo_accounts", [...accounts, match]);
    }
    if (match) {
      const next = { name: match.name, email: match.email, phone: match.phone || "" };
      setUser(next);
      return next;
    }
    return null;
  }, []);

  const logout = useCallback(() => setUser(null), []);
  const saveAddresses = useCallback((value) => setAddresses((current) => ({ ...current, ...value })), []);
  const updateProfile = useCallback((details) => {
    if (!user) return false;
    const accounts = read("uomo_accounts", []);
    const email = String(details.email || "").trim().toLowerCase();
    const duplicate = accounts.some(
      (account) => String(account.email).toLowerCase() === email && String(account.email).toLowerCase() !== user.email.toLowerCase(),
    );
    if (duplicate) return false;
    const nextUser = { ...user, ...details, email };
    const nextAccounts = accounts.map((account) =>
      String(account.email).toLowerCase() === user.email.toLowerCase()
        ? { ...account, ...details, email }
        : account,
    );
    write("uomo_accounts", nextAccounts);
    setUser(nextUser);
    return true;
  }, [user]);
  const updatePassword = useCallback((currentPassword, newPassword) => {
    if (!user) return false;
    const accounts = read("uomo_accounts", []);
    const index = accounts.findIndex(
      (account) => String(account.email).toLowerCase() === user.email.toLowerCase(),
    );
    if (index < 0 || accounts[index].password !== currentPassword || !newPassword) return false;
    const nextAccounts = [...accounts];
    nextAccounts[index] = { ...nextAccounts[index], password: newPassword };
    write("uomo_accounts", nextAccounts);
    return true;
  }, [user]);

  const placeOrder = useCallback(
    (details = {}) => {
      if (!cart.length) return null;
      const order = {
        ...details,
        id: `UOMO-${Math.floor(100000 + Math.random() * 900000)}`,
        status: "Order Confirmed",
        items: cart,
        subtotal: Number(details.merchandiseSubtotal ?? subtotal),
        coupon: details.coupon ?? coupon,
        discount: Number(details.promoSavings ?? discount),
        shipping: details.shipping || shipping,
        shippingCost: Number(details.shippingCost ?? shippingCost),
        total: Number(details.total ?? total),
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
      updateProfile,
      updatePassword,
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
      updateProfile,
      updatePassword,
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
