import { useCallback, useEffect, useRef, useState } from "react";

export const ADMIN_EVENT = "uomo-admin-update";
export const ADMIN_CATALOG_KEY = "uomo_admin_catalog_v1";
export const PROMOS_KEY = "uomo_admin_promos_v1";
export const FLASH_SALE_KEY = "uomo_admin_flash_sale_v1";
export const SETTINGS_KEY = "uomo_admin_store_settings_v1";
export const ACTIVITY_KEY = "uomo_admin_activity_v1";
export const NEWSLETTER_KEY = "uomo_newsletter_emails";

export const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

export const EMPTY_FLASH_SALE = {
  enabled: false,
  badge: "",
  title: "",
  message: "",
  endsAt: "",
};

const LEGACY_SEED_ACTIVITY_PREFIX = "ACT-SEED-";
const LEGACY_SEED_SUBSCRIBERS = new Set([
  "amelia.hart@example.com",
  "julian.mercer@example.com",
  "sofia.laurent@example.com",
  "marcus.chen@example.com",
  "elena.rossi@example.com",
  "noah.williams@example.com",
  "clara.moreau@example.com",
  "theo.anderson@example.com",
]);
const LEGACY_SEED_PROMO_IDS = new Set(["promo-save10", "promo-uomo15", "promo-uomo20"]);

const sanitizeStoredValue = (key, value) => {
  if (key === ACTIVITY_KEY) {
    if (!Array.isArray(value)) return [];
    return value.filter(
      (entry) => entry && !String(entry.id || "").startsWith(LEGACY_SEED_ACTIVITY_PREFIX),
    );
  }

  if (key === NEWSLETTER_KEY) {
    if (!Array.isArray(value)) return [];
    return value.filter((entry) => {
      const email = typeof entry === "string" ? entry : entry?.email;
      return !LEGACY_SEED_SUBSCRIBERS.has(String(email || "").trim().toLowerCase());
    });
  }

  if (key === PROMOS_KEY) {
    if (!Array.isArray(value)) return [];
    return value.filter((entry) => entry && !LEGACY_SEED_PROMO_IDS.has(String(entry.id || "")));
  }

  if (key === FLASH_SALE_KEY) {
    if (!value || typeof value !== "object") return { ...EMPTY_FLASH_SALE };
    const isLegacySeed = value.badge === "PRIVATE EVENT" && value.title === "Mid-Season Atelier Event";
    if (isLegacySeed) return { ...EMPTY_FLASH_SALE };
  }

  return value;
};

export const readStore = (key, fallback) => {
  try {
    const raw = window.localStorage.getItem(key);
    if (raw === null) return fallback;
    return sanitizeStoredValue(key, JSON.parse(raw));
  } catch {
    return fallback;
  }
};

export const purgeLegacySeeds = () => {
  [ACTIVITY_KEY, NEWSLETTER_KEY, PROMOS_KEY, FLASH_SALE_KEY].forEach((key) => {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return;
      const parsed = JSON.parse(raw);
      const sanitized = sanitizeStoredValue(key, parsed);
      if (JSON.stringify(parsed) !== JSON.stringify(sanitized)) {
        window.localStorage.setItem(key, JSON.stringify(sanitized));
      }
    } catch {
    }
  });
};

export const writeStore = (key, value) => {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
  }
  window.dispatchEvent(new CustomEvent(ADMIN_EVENT, { detail: { key } }));
};

export function useStoredState(key, initialValue) {
  const [value, setValue] = useState(() => {
    const existing = readStore(key, undefined);
    if (existing !== undefined) {
      try {
        window.localStorage.setItem(key, JSON.stringify(existing));
      } catch {
      }
      return existing;
    }
    const seeded = typeof initialValue === "function" ? initialValue() : initialValue;
    try {
      window.localStorage.setItem(key, JSON.stringify(seeded));
    } catch {
    }
    return seeded;
  });
  const valueRef = useRef(value);
  valueRef.current = value;

  useEffect(() => {
    const sync = (event) => {
      if (event.type === "storage" && event.key !== key) return;
      if (event.type === ADMIN_EVENT && event.detail?.key !== key) return;
      const next = readStore(key, undefined);
      if (next !== undefined) {
        valueRef.current = next;
        setValue(next);
      }
    };
    window.addEventListener("storage", sync);
    window.addEventListener(ADMIN_EVENT, sync);
    return () => {
      window.removeEventListener("storage", sync);
      window.removeEventListener(ADMIN_EVENT, sync);
    };
  }, [key]);

  const update = useCallback(
    (next) => {
      const current = readStore(key, valueRef.current);
      const resolved = typeof next === "function" ? next(current) : next;
      valueRef.current = resolved;
      writeStore(key, resolved);
      setValue(resolved);
    },
    [key],
  );

  return [value, update];
}

export const slugify = (value) =>
  String(value || "product")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const formatMoney = (value) =>
  new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(value) || 0);

export const formatMoneyCompact = (value) => {
  const amount = Number(value) || 0;
  if (Math.abs(amount) >= 1000000) return `$${(amount / 1000000).toFixed(1)}M`;
  if (Math.abs(amount) >= 1000) return `$${(amount / 1000).toFixed(1)}k`;
  return `$${Math.round(amount)}`;
};

export const formatNumber = (value) => new Intl.NumberFormat("en-US").format(Number(value) || 0);

export const formatDate = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(date);
};

export const formatDateTime = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
};

export const relativeTime = (value) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) return "just now";
  const diff = Math.max(0, Date.now() - date.getTime());
  const minutes = Math.floor(diff / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  return formatDate(value);
};

export const normalizeOrderStatus = (status) => {
  const value = String(status || "Pending").toLowerCase();
  if (value.includes("cancel") || value.includes("refund")) return "Cancelled";
  if (value.includes("deliver")) return "Delivered";
  if (value.includes("ship") || value.includes("transit")) return "Shipped";
  if (value.includes("process") || value.includes("confirm")) return "Processing";
  if (value.includes("pending") || value.includes("await")) return "Pending";
  return "Pending";
};

export const getProductImage = (product) =>
  product?.thumbnail || product?.images?.[0] || product?.image || "";

export const DEFAULT_SETTINGS = {
  storeName: "UOMO Archive",
  supportEmail: "concierge@uomo-archive.com",
  freeShippingThreshold: 150,
  taxRate: 8.25,
  maintenanceMode: false,
  announcementEnabled: true,
  announcementText: "Complimentary express delivery on orders over $150.",
};

export const appendActivity = (action, detail) => {
  const current = readStore(ACTIVITY_KEY, []);
  const entry = {
    id: `ACT-${Date.now()}-${Math.floor(Math.random() * 9000) + 1000}`,
    action,
    detail,
    time: new Date().toISOString(),
  };
  writeStore(ACTIVITY_KEY, [entry, ...(Array.isArray(current) ? current : [])].slice(0, 40));
};

export const getOrderCustomerName = (order) => {
  const customer = order?.customer;
  if (typeof customer === "string") return customer;
  const combined = [customer?.firstName, customer?.lastName].filter(Boolean).join(" ");
  return (
    customer?.name ||
    combined ||
    order?.customerName ||
    order?.shippingAddress?.fullName ||
    order?.billingAddress?.fullName ||
    "Guest customer"
  );
};

export const getOrderCustomerEmail = (order) => {
  const customer = order?.customer;
  if (typeof customer === "string") return order?.email || "";
  return customer?.email || order?.email || order?.customerEmail || order?.shippingAddress?.email || "";
};

export const getOrderItemQuantity = (order) =>
  (Array.isArray(order?.items) ? order.items : []).reduce(
    (sum, item) => sum + (Number(item.quantity) || 0),
    0,
  );
