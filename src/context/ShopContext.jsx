import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchCategories, fetchProducts, readCachedProducts } from "../services/productApi";
import Loader from "../components/Loader";

const ShopContext = createContext(null);
const USERS_KEY = "uomo_users";
const CURRENT_USER_KEY = "uomo_current_user";
const ADMIN_EMAIL = "majharulislamsijan.dev@gmail.com";
const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
};
const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));
const normalizeEmail = (value) => String(value || "").trim().toLowerCase();

const createUserId = () => {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `user-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
};

const normalizeUser = (input = {}, existing = {}) => {
  const source = input && typeof input === "object" ? input : {};
  const base = existing && typeof existing === "object" ? existing : {};
  const email = normalizeEmail(source.email ?? base.email);
  const role = email === ADMIN_EMAIL ? "admin" : "customer";

  return {
    id: source.id ?? base.id ?? createUserId(),
    name: String(source.name ?? source.fullName ?? base.name ?? "").trim(),
    email,
    password: String(source.password ?? base.password ?? ""),
    phone: String(source.phone ?? base.phone ?? "").trim(),
    address: String(source.address ?? source.street ?? base.address ?? "").trim(),
    city: String(source.city ?? base.city ?? "").trim(),
    postalCode: String(source.postalCode ?? source.zip ?? base.postalCode ?? "").trim(),
    country: String(source.country ?? base.country ?? "").trim(),
    role,
  };
};

const normalizeUsers = (list) => {
  const seenEmails = new Set();
  return (Array.isArray(list) ? list : []).reduce((result, entry) => {
    if (!entry || typeof entry !== "object") return result;
    const normalized = normalizeUser(entry);
    if (!normalized.email || seenEmails.has(normalized.email)) return result;
    seenEmails.add(normalized.email);
    result.push(normalized);
    return result;
  }, []);
};

const readUsers = () => {
  try {
    const raw = localStorage.getItem(USERS_KEY);
    if (raw === null) {
      write(USERS_KEY, []);
      return [];
    }
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      write(USERS_KEY, []);
      return [];
    }
    const normalized = normalizeUsers(parsed);
    if (JSON.stringify(normalized) !== JSON.stringify(parsed)) {
      write(USERS_KEY, normalized);
    }
    return normalized;
  } catch {
    write(USERS_KEY, []);
    return [];
  }
};

const readCurrentUser = () => {
  try {
    const stored = read(CURRENT_USER_KEY, null);
    if (!stored || typeof stored !== "object") return null;
    const normalized = normalizeUser(stored);
    if (!normalized.email) return null;
    if (JSON.stringify(normalized) !== JSON.stringify(stored)) {
      write(CURRENT_USER_KEY, normalized);
    }
    return normalized;
  } catch {
    return null;
  }
};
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

const ADMIN_CATALOG_KEY = "uomo_admin_catalog_v1";

const LEGACY_DEMO_ORDER_IDS = new Set([
  "UOMO-824193",
  "UOMO-823847",
  "UOMO-823410",
  "UOMO-822965",
  "UOMO-822301",
  "UOMO-821778",
]);

const readOrders = () => {
  const stored = read("uomo_orders", []);
  if (!Array.isArray(stored)) return [];
  return stored.filter((order) => !LEGACY_DEMO_ORDER_IDS.has(String(order?.id || "")));
};

const readAdminCatalog = () => {
  try {
    const raw = localStorage.getItem(ADMIN_CATALOG_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
};

const normalizeAdminProduct = (input, existing = {}) => {
  const price = Math.max(0, Number(input.price ?? existing.price) || 0);
  const discountPercentage = Math.min(
    95,
    Math.max(0, Number(input.discountPercentage ?? input.discount ?? existing.discountPercentage) || 0),
  );
  const title = String(input.title ?? existing.title ?? "Untitled product").trim() || "Untitled product";
  const id = input.id ?? existing.id;
  const sourceImages = Array.isArray(input.images)
    ? input.images
    : Array.isArray(existing.images)
      ? existing.images
      : [];
  const imageUrl = String(input.thumbnail ?? input.image ?? "").trim();
  const images = imageUrl
    ? [imageUrl, ...sourceImages.filter((image) => image && image !== imageUrl)]
    : sourceImages;
  const rawSizes = input.sizes ?? existing.sizes ?? ["S", "M", "L", "XL"];
  const sizes = Array.isArray(rawSizes)
    ? rawSizes.map((size) => String(size).trim()).filter(Boolean)
    : String(rawSizes)
        .split(",")
        .map((size) => size.trim())
        .filter(Boolean);

  return {
    ...existing,
    ...input,
    id,
    slug: input.slug || existing.slug || `${slugify(title)}-${id}`,
    title,
    category: String(input.category ?? existing.category ?? "General").trim() || "General",
    brand: String(input.brand ?? existing.brand ?? "UOMO").trim() || "UOMO",
    price,
    discountPercentage,
    offerPrice: discountPercentage > 0 ? Number((price * (1 - discountPercentage / 100)).toFixed(2)) : null,
    stock: Math.max(0, Math.floor(Number(input.stock ?? existing.stock) || 0)),
    status: input.status || existing.status || "Active",
    thumbnail: images[0] || existing.thumbnail || "",
    images,
    sizes: sizes.length ? sizes : ["S", "M", "L", "XL"],
    colors: Array.isArray(existing.colors) && existing.colors.length ? existing.colors : ["Black", "White", "Blue"],
    rating: Number(input.rating ?? existing.rating) || 4.8,
    description: input.description ?? existing.description ?? "",
    tags: Array.isArray(input.tags) ? input.tags : existing.tags || [],
  };
};

export function ShopProvider({ children }) {
  const [products, setProducts] = useState(() => {
    const adminCatalog = readAdminCatalog();
    return ensureUniqueProductSlugs(adminCatalog ?? readCachedProducts());
  });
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
  const [user, setUser] = useState(() => readCurrentUser());
  const [orders, setOrders] = useState(readOrders);

  useEffect(() => {
    let active = true;
    Promise.allSettled([fetchProducts(), fetchCategories()]).then(([productResult, categoryResult]) => {
      if (!active) return;
      const adminCatalog = readAdminCatalog();
      if (adminCatalog) {
        setProducts(ensureUniqueProductSlugs(adminCatalog));
      } else if (productResult.status === "fulfilled") {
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
  useEffect(() => { write("uomo_orders", orders); }, [orders]);
  useEffect(() => {
    readUsers();
  }, []);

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

  const applyCurrentUser = useCallback((nextUser) => {
    if (nextUser) {
      write(CURRENT_USER_KEY, nextUser);
    } else {
      localStorage.removeItem(CURRENT_USER_KEY);
    }
    setUser(nextUser);
  }, []);

  const register = useCallback(
    (details = {}) => {
      const email = normalizeEmail(details.email);
      if (!email) return null;
      const users = readUsers();
      if (users.some((account) => account.email === email)) return null;
      const next = normalizeUser({
        id: createUserId(),
        name: details.name,
        email,
        password: details.password,
        phone: details.phone,
        address: "",
        city: "",
        postalCode: "",
        country: "",
        role: email === ADMIN_EMAIL ? "admin" : "customer",
      });
      write(USERS_KEY, [...users, next]);
      applyCurrentUser(next);
      return next;
    },
    [applyCurrentUser],
  );

  const login = useCallback(
    (email, password) => {
      const normalizedEmail = normalizeEmail(email);
      const users = readUsers();
      const match = users.find(
        (account) => account.email === normalizedEmail && account.password === password,
      );
      if (!match) return null;
      applyCurrentUser(match);
      return match;
    },
    [applyCurrentUser],
  );

  const logout = useCallback(() => {
    applyCurrentUser(null);
  }, [applyCurrentUser]);

  const updateProfile = useCallback(
    (details = {}) => {
      if (!user?.email) return false;
      const users = readUsers();
      const currentEmail = normalizeEmail(user.email);
      const nextEmail = normalizeEmail(details.email ?? currentEmail);
      if (!nextEmail) return false;
      if (
        users.some(
          (account) => account.email === nextEmail && account.email !== currentEmail,
        )
      ) {
        return false;
      }
      const existing = users.find((account) => account.email === currentEmail);
      if (!existing) return false;

      const changes = {};
      ["name", "phone", "address", "city", "postalCode", "country"].forEach((field) => {
        if (details[field] !== undefined) changes[field] = details[field];
      });
      const updated = normalizeUser(
        { ...existing, ...changes, email: nextEmail },
        existing,
      );
      write(
        USERS_KEY,
        users.map((account) => (account.email === currentEmail ? updated : account)),
      );
      applyCurrentUser(updated);
      return true;
    },
    [user, applyCurrentUser],
  );

  const updatePassword = useCallback(
    (currentPassword, newPassword) => {
      if (!user?.email) return false;
      const users = readUsers();
      const email = normalizeEmail(user.email);
      const index = users.findIndex((account) => account.email === email);
      if (index < 0 || users[index].password !== currentPassword || !newPassword) {
        return false;
      }
      const updated = normalizeUser(
        { ...users[index], password: newPassword },
        users[index],
      );
      write(
        USERS_KEY,
        users.map((account, accountIndex) => (accountIndex === index ? updated : account)),
      );
      applyCurrentUser(updated);
      return true;
    },
    [user, applyCurrentUser],
  );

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

  const adminAddProduct = useCallback(
    (input) => {
      const nextId = products.reduce((max, item) => Math.max(max, Number(item.id) || 0), 0) + 1;
      const created = normalizeAdminProduct({ ...input, id: nextId, slug: input.slug || `${slugify(input.title)}-${nextId}` }, { id: nextId });
      const next = ensureUniqueProductSlugs([created, ...products]);
      write(ADMIN_CATALOG_KEY, next);
      setProducts(next);
      return created;
    },
    [products],
  );

  const adminUpdateProduct = useCallback(
    (id, updates) => {
      let updated = null;
      const next = ensureUniqueProductSlugs(
        products.map((product) => {
          if (String(product.id) !== String(id)) return product;
          updated = normalizeAdminProduct(updates, product);
          return updated;
        }),
      );
      if (!updated) return null;
      write(ADMIN_CATALOG_KEY, next);
      setProducts(next);
      return updated;
    },
    [products],
  );

  const adminBulkUpdateProducts = useCallback(
    (ids, updates) => {
      const idSet = new Set(ids.map(String));
      const next = ensureUniqueProductSlugs(
        products.map((product) => {
          if (!idSet.has(String(product.id))) return product;
          return normalizeAdminProduct(updates, product);
        }),
      );
      write(ADMIN_CATALOG_KEY, next);
      setProducts(next);
    },
    [products],
  );

  const adminDeleteProduct = useCallback(
    (id) => {
      const next = products.filter((product) => String(product.id) !== String(id));
      write(ADMIN_CATALOG_KEY, next);
      setProducts(next);
    },
    [products],
  );

  const adminUpdateOrder = useCallback((id, updates) => {
    setOrders((current) =>
      current.map((order) => (String(order.id) === String(id) ? { ...order, ...updates } : order)),
    );
  }, []);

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
      orders,
      adminAddProduct,
      adminUpdateProduct,
      adminBulkUpdateProducts,
      adminDeleteProduct,
      adminUpdateOrder,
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
      orders,
      adminAddProduct,
      adminUpdateProduct,
      adminBulkUpdateProducts,
      adminDeleteProduct,
      adminUpdateOrder,
      addToCart,
      changeQuantity,
      removeFromCart,
      applyCoupon,
      toggleWishlist,
      moveWishlistToCart,
      register,
      login,
      logout,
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
