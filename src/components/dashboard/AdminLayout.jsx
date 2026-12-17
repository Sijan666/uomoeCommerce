import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  FiActivity,
  FiAlertTriangle,
  FiBarChart2,
  FiBell,
  FiChevronLeft,
  FiChevronRight,
  FiExternalLink,
  FiGrid,
  FiMenu,
  FiPackage,
  FiPlus,
  FiSearch,
  FiSettings,
  FiShoppingBag,
  FiTag,
  FiUsers,
  FiX,
} from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import logo from "/logo.png";
import { useShop } from "../../context/ShopContext";
import {
  Badge,
  ProductThumb,
  buttonStyles,
  inputClass,
} from "./DashboardUi";
import {
  DEFAULT_SETTINGS,
  SETTINGS_KEY,
  formatMoney,
  getOrderCustomerEmail,
  getOrderCustomerName,
  getProductImage,
  normalizeOrderStatus,
  useStoredState,
} from "./dashboardUtils";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: FiGrid },
  { id: "products", label: "Products", icon: FiPackage },
  { id: "orders", label: "Orders", icon: FiShoppingBag },
  { id: "customers", label: "Customers", icon: FiUsers },
  { id: "marketing", label: "Marketing", icon: FiTag },
  { id: "inventory", label: "Inventory", icon: FiAlertTriangle },
  { id: "analytics", label: "Analytics", icon: FiBarChart2 },
  { id: "settings", label: "Settings", icon: FiSettings },
];

const SidebarContent = ({
  activeView,
  onNavigate,
  collapsed,
  onToggleCollapse,
  onCloseMobile,
  lowStockCount,
  pendingCount,
  settings,
}) => (
  <div className="flex h-full min-h-0 w-full flex-1 flex-col overflow-hidden bg-[#171512] text-white">
    <div
      className={`flex h-16 shrink-0 items-center gap-2 border-b border-white/10 px-4 sm:px-5 ${
        collapsed ? "lg:justify-center lg:px-2" : ""
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <Link
          to="/"
          aria-label="UOMO home"
          className={`inline-flex h-9 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-white/10 bg-[#F7F5F2] px-2 transition-colors hover:bg-white ${
            collapsed ? "w-9 lg:px-1" : "w-11"
          }`}
        >
          <Image
            imgSrc={logo}
            imgAlt="UOMO"
            className="h-5 w-auto max-w-full object-contain"
            style={{ width: "auto" }}
          />
        </Link>
        <div className={`min-w-0 ${collapsed ? "lg:hidden" : ""}`}>
          <p className="truncate text-sm font-semibold tracking-[0.24em] text-white">UOMO</p>
          <p className="mt-0.5 truncate text-[9px] uppercase tracking-[0.22em] text-white/45">
            Command Center
          </p>
        </div>
      </div>
      {onCloseMobile ? (
        <Button
          type="button"
          aria-label="Close admin navigation"
          onClick={onCloseMobile}
          className="ml-auto inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 text-white/70 transition-colors hover:bg-white/10 hover:text-white lg:hidden"
          btnText={<FiX className="h-4 w-4" />}
        />
      ) : null}
    </div>

    <div
      data-lenis-prevent
      className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden px-3 py-5"
    >
      <p
        className={`px-3 pb-2 text-[9px] font-semibold uppercase tracking-[0.24em] text-white/35 ${
          collapsed ? "lg:hidden lg:px-0" : ""
        }`}
      >
        Command
      </p>
      <nav className="space-y-1" aria-label="Admin sections">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          const badgeCount =
            item.id === "inventory" ? lowStockCount : item.id === "orders" ? pendingCount : 0;
          return (
            <Button
              key={item.id}
              type="button"
              aria-label={item.label}
              aria-current={isActive ? "page" : undefined}
              title={item.label}
              onClick={() => onNavigate(item.id)}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left text-[13px] font-medium transition-colors ${
                collapsed ? "lg:justify-center lg:px-2" : ""
              } ${
                isActive
                  ? "bg-[#F7F5F2] text-[#171512]"
                  : "text-[#D8D2C8] hover:bg-white/[0.06] hover:text-white"
              }`}
              btnText={
                <>
                  <Icon
                    className={`h-[18px] w-[18px] shrink-0 ${
                      isActive ? "text-[#C32929]" : ""
                    }`}
                  />
                  <span className={`truncate ${collapsed ? "lg:hidden" : ""}`}>{item.label}</span>
                  {badgeCount > 0 ? (
                    <span
                      className={`ml-auto rounded-full px-1.5 py-0.5 text-[10px] font-semibold leading-none ${
                        item.id === "inventory"
                          ? "bg-[#C32929] text-white"
                          : "border border-white/15 text-white/70"
                      } ${collapsed ? "lg:hidden" : ""}`}
                    >
                      {badgeCount}
                    </span>
                  ) : null}
                </>
              }
            />
          );
        })}
      </nav>
    </div>

    <div className="shrink-0 border-t border-white/10 p-3">
      <div className={`mb-3 ${collapsed ? "lg:hidden" : ""}`}>
        <div className="rounded-2xl border border-white/10 bg-white/[0.04] p-4">
          <p className="text-[9px] font-semibold uppercase tracking-[0.22em] text-white/40">
            Live status
          </p>
          <div className="mt-2.5 flex items-center gap-2">
            <span
              className={`h-2 w-2 shrink-0 rounded-full ${
                settings.maintenanceMode ? "bg-amber-400" : "bg-emerald-400"
              }`}
            />
            <p className="truncate text-xs font-medium text-white/90">
              {settings.maintenanceMode ? "Maintenance mode" : "Storefront is live"}
            </p>
          </div>
          <p className="mt-2 text-[11px] leading-relaxed text-white/45">
            Catalog, orders, promos and settings stay synced locally in this browser.
          </p>
        </div>
      </div>
      {onToggleCollapse ? (
        <Button
          type="button"
          aria-label={collapsed ? "Expand admin menu" : "Collapse admin menu"}
          onClick={onToggleCollapse}
          className="hidden h-9 w-full items-center justify-center gap-2 rounded-xl border border-white/10 text-xs font-medium text-white/60 transition-colors hover:bg-white/[0.06] hover:text-white lg:inline-flex"
          btnText={
            <>
              {collapsed ? (
                <FiChevronRight className="h-4 w-4 shrink-0" />
              ) : (
                <FiChevronLeft className="h-4 w-4 shrink-0" />
              )}
              <span className={collapsed ? "lg:hidden" : ""}>Collapse menu</span>
            </>
          }
        />
      ) : null}
      <p className="px-2 text-center text-[9px] uppercase tracking-[0.2em] text-white/30 lg:hidden">
        Local admin session
      </p>
    </div>
  </div>
);

const AdminLayout = ({ activeView, onNavigate, onAddProduct, children }) => {
  const { products, orders } = useShop();
  const [settings] = useStoredState(SETTINGS_KEY, DEFAULT_SETTINGS);
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDesktop, setIsDesktop] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches,
  );
  const [query, setQuery] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const searchRef = useRef(null);
  const notificationRef = useRef(null);

  const lowStockCount = useMemo(
    () => products.filter((product) => Number(product.stock) <= 5).length,
    [products],
  );
  const pendingCount = useMemo(
    () => orders.filter((order) => normalizeOrderStatus(order.status) === "Pending").length,
    [orders],
  );

  const notifications = useMemo(() => {
    const items = [];
    products
      .filter((product) => Number(product.stock) <= 5)
      .sort((a, b) => Number(a.stock) - Number(b.stock))
      .slice(0, 4)
      .forEach((product) => {
        const stock = Number(product.stock) || 0;
        items.push({
          id: `stock-${product.id}`,
          title: stock <= 0 ? "Out of stock" : "Low stock",
          detail: `${product.title} · ${stock} remaining`,
          tone: stock <= 0 ? "danger" : "warning",
          view: "inventory",
        });
      });
    orders
      .filter((order) => normalizeOrderStatus(order.status) === "Pending")
      .slice(0, 3)
      .forEach((order) => {
        items.push({
          id: `order-${order.id}`,
          title: `Order ${order.id} awaits processing`,
          detail: `${getOrderCustomerName(order)} · ${formatMoney(order.total)}`,
          tone: "info",
          view: "orders",
        });
      });
    return items.slice(0, 6);
  }, [products, orders]);

  const searchResults = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (!needle) return { products: [], orders: [], customers: [] };

    const matchedProducts = products
      .filter((product) =>
        [product.title, product.category, product.brand, product.slug]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(needle)),
      )
      .slice(0, 3)
      .map((product) => ({
        ...product,
        view: "products",
      }));

    const matchedOrders = orders
      .filter((order) =>
        [order.id, getOrderCustomerName(order), getOrderCustomerEmail(order), order.status]
          .filter(Boolean)
          .some((field) => String(field).toLowerCase().includes(needle)),
      )
      .slice(0, 3);

    const customerBook = new Map();
    orders.forEach((order) => {
      const name = getOrderCustomerName(order);
      const email = getOrderCustomerEmail(order);
      const key = String(email || name || "").toLowerCase();
      if (!key) return;
      const existing = customerBook.get(key) || { key, name, email, count: 0 };
      existing.count += 1;
      if (!existing.name && name) existing.name = name;
      if (!existing.email && email) existing.email = email;
      customerBook.set(key, existing);
    });
    const matchedCustomers = Array.from(customerBook.values())
      .filter((customer) => `${customer.name} ${customer.email}`.toLowerCase().includes(needle))
      .slice(0, 3);

    return { products: matchedProducts, orders: matchedOrders, customers: matchedCustomers };
  }, [query, products, orders]);

  const totalSearchResults =
    searchResults.products.length + searchResults.orders.length + searchResults.customers.length;

  useEffect(() => {
    if (!mobileOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow || "";
    };
  }, [mobileOpen]);

  useEffect(() => {
    const media = window.matchMedia("(min-width: 1024px)");
    const handleChange = (event) => {
      setIsDesktop(event.matches);
      if (event.matches) setMobileOpen(false);
    };
    media.addEventListener("change", handleChange);
    return () => media.removeEventListener("change", handleChange);
  }, []);

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) setShowSearch(false);
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
    };
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        setShowSearch(false);
        setShowNotifications(false);
        setMobileOpen(false);
      }
    };
    document.addEventListener("mousedown", handlePointerDown);
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  const handleNavigate = (view) => {
    onNavigate(view);
    setMobileOpen(false);
    setShowSearch(false);
    setShowNotifications(false);
    setQuery("");
  };

  const handleMenuToggle = () => {
    if (isDesktop) {
      setMobileOpen(false);
      setCollapsed((current) => !current);
      return;
    }
    setMobileOpen((current) => !current);
  };

  const handleAddProduct = () => {
    onAddProduct?.();
    setMobileOpen(false);
    setShowSearch(false);
    setShowNotifications(false);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F7F5F2] font-sans text-[#171512]">
      <div className="flex h-full min-h-0 min-w-0 flex-1 overflow-hidden">
        <aside
          className={`flex h-full shrink-0 flex-col overflow-hidden border-r border-white/10 bg-[#171512] text-white transition-[width] duration-200 max-lg:hidden ${
            collapsed ? "lg:w-20" : "lg:w-64"
          }`}
        >
          <SidebarContent
            activeView={activeView}
            onNavigate={handleNavigate}
            collapsed={collapsed}
            onToggleCollapse={() => setCollapsed((current) => !current)}
            lowStockCount={lowStockCount}
            pendingCount={pendingCount}
            settings={settings}
          />
        </aside>

        <AnimatePresence>
          {mobileOpen ? (
            <div className="fixed inset-0 z-50 lg:hidden">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="absolute inset-0"
              >
                <Button
                  type="button"
                  aria-label="Close admin navigation"
                  tabIndex={-1}
                  onClick={() => setMobileOpen(false)}
                  className="h-full w-full bg-[#171512]/55 backdrop-blur-[2px]"
                />
              </motion.div>
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ type: "tween", duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                className="fixed inset-y-0 left-0 z-50 h-full w-64 max-w-[86vw] shadow-2xl"
                aria-label="Admin navigation"
              >
                <SidebarContent
                  activeView={activeView}
                  onNavigate={handleNavigate}
                  collapsed={false}
                  lowStockCount={lowStockCount}
                  pendingCount={pendingCount}
                  settings={settings}
                  onCloseMobile={() => setMobileOpen(false)}
                />
              </motion.aside>
            </div>
          ) : null}
        </AnimatePresence>

        <div className="flex h-full min-w-0 flex-1 flex-col overflow-hidden">
          <header className="z-40 shrink-0 border-b border-[#E6E1D8] bg-[#F7F5F2]/92 backdrop-blur-md">
            <Container>
              <div className="flex h-[58px] min-w-0 items-center gap-2 sm:gap-3">
                <Button
                  type="button"
                  aria-label={
                    isDesktop
                      ? collapsed
                        ? "Expand admin sidebar"
                        : "Collapse admin sidebar"
                      : mobileOpen
                        ? "Close admin navigation"
                        : "Open admin navigation"
                  }
                  aria-expanded={isDesktop ? !collapsed : mobileOpen}
                  onClick={handleMenuToggle}
                  className={buttonStyles.icon}
                  btnText={<FiMenu className="h-4 w-4" />}
                />

                <div ref={searchRef} className="relative min-w-0 flex-1 sm:max-w-sm">
                  <div className="relative min-w-0">
                    <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[#8E877D]">
                      <FiSearch className="h-4 w-4" />
                    </span>
                    <input
                      type="text"
                      value={query}
                      autoComplete="off"
                      aria-label="Search products, orders and customers"
                      placeholder="Search..."
                      onChange={(event) => {
                        setQuery(event.target.value);
                        setShowSearch(true);
                        setShowNotifications(false);
                      }}
                      onFocus={() => {
                        setShowSearch(true);
                        setShowNotifications(false);
                      }}
                      className={`${inputClass} h-9 pl-9 pr-8 focus:border-[#171512]`}
                    />
                    {query ? (
                      <Button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => {
                          setQuery("");
                          setShowSearch(false);
                        }}
                        className="absolute inset-y-0 right-1 flex w-7 items-center justify-center rounded-lg text-[#8E877D] transition-colors hover:text-[#171512]"
                        btnText={<FiX className="h-3.5 w-3.5" />}
                      />
                    ) : null}
                  </div>

                  {showSearch && query.trim() ? (
                    <div className="absolute left-0 top-full z-50 mt-2 w-[min(320px,calc(100vw-5rem))] overflow-hidden rounded-2xl border border-[#E6E1D8] bg-white shadow-xl">
                      <div className="max-h-[60vh] overflow-y-auto p-2">
                        {totalSearchResults === 0 ? (
                          <p className="px-3 py-5 text-center text-xs text-[#756F66]">
                            No matches in the archive.
                          </p>
                        ) : (
                          <>
                            {searchResults.products.length ? (
                              <div>
                                <p className="px-2.5 pb-1 pt-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A29B91]">
                                  Products
                                </p>
                                {searchResults.products.map((product) => (
                                  <Button
                                    key={`search-product-${product.id}`}
                                    type="button"
                                    onClick={() => handleNavigate("products")}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F7F5F2]"
                                    btnText={
                                      <>
                                        <ProductThumb
                                          src={getProductImage(product)}
                                          fallbackSrc={product.images?.[1] || product.thumbnail}
                                          alt={product.title}
                                          className="h-9 w-9"
                                        />
                                        <span className="min-w-0 flex-1">
                                          <span className="block truncate text-xs font-medium text-[#171512]">
                                            {product.title}
                                          </span>
                                          <span className="mt-0.5 block truncate text-[10px] text-[#756F66]">
                                            {product.category || "Archive"} ·{" "}
                                            {formatMoney(product.offerPrice ?? product.price)}
                                          </span>
                                        </span>
                                      </>
                                    }
                                  />
                                ))}
                              </div>
                            ) : null}

                            {searchResults.orders.length ? (
                              <div>
                                <p className="px-2.5 pb-1 pt-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A29B91]">
                                  Orders
                                </p>
                                {searchResults.orders.map((order) => (
                                  <Button
                                    key={`search-order-${order.id}`}
                                    type="button"
                                    onClick={() => handleNavigate("orders")}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F7F5F2]"
                                    btnText={
                                      <>
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#E6E1D8] bg-[#F7F5F2] text-[#756F66]">
                                          <FiShoppingBag className="h-4 w-4" />
                                        </span>
                                        <span className="min-w-0 flex-1">
                                          <span className="block truncate text-xs font-medium text-[#171512]">
                                            {order.id}
                                          </span>
                                          <span className="mt-0.5 block truncate text-[10px] text-[#756F66]">
                                            {getOrderCustomerName(order)} · {formatMoney(order.total)}
                                          </span>
                                        </span>
                                        <Badge tone="neutral" className="shrink-0">
                                          {normalizeOrderStatus(order.status)}
                                        </Badge>
                                      </>
                                    }
                                  />
                                ))}
                              </div>
                            ) : null}

                            {searchResults.customers.length ? (
                              <div>
                                <p className="px-2.5 pb-1 pt-2 text-[9px] font-semibold uppercase tracking-[0.2em] text-[#A29B91]">
                                  Customers
                                </p>
                                {searchResults.customers.map((customer) => (
                                  <Button
                                    key={`search-customer-${customer.key}`}
                                    type="button"
                                    onClick={() => handleNavigate("customers")}
                                    className="flex w-full items-center gap-2.5 rounded-xl px-2.5 py-2 text-left transition-colors hover:bg-[#F7F5F2]"
                                    btnText={
                                      <>
                                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E6E1D8] bg-[#F7F5F2] text-[11px] font-semibold text-[#171512]">
                                          {String(customer.name || "G").slice(0, 1).toUpperCase()}
                                        </span>
                                        <span className="min-w-0 flex-1">
                                          <span className="block truncate text-xs font-medium text-[#171512]">
                                            {customer.name}
                                          </span>
                                          <span className="mt-0.5 block truncate text-[10px] text-[#756F66]">
                                            {customer.email || "Private client"} · {customer.count}{" "}
                                            order{customer.count === 1 ? "" : "s"}
                                          </span>
                                        </span>
                                      </>
                                    }
                                  />
                                ))}
                              </div>
                            ) : null}
                          </>
                        )}
                      </div>
                    </div>
                  ) : null}
                </div>

                <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
                  <div ref={notificationRef} className="relative">
                    <Button
                      type="button"
                      aria-label="Open notifications"
                      aria-expanded={showNotifications}
                      onClick={() => {
                        setShowNotifications((current) => !current);
                        setShowSearch(false);
                      }}
                      className={`${buttonStyles.icon} relative`}
                      btnText={
                        <>
                          <FiBell className="h-4 w-4" />
                          {notifications.length > 0 ? (
                            <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#C32929] px-1 text-[9px] font-semibold leading-none text-white">
                              {notifications.length}
                            </span>
                          ) : null}
                        </>
                      }
                    />
                    {showNotifications ? (
                      <div className="fixed inset-x-3 top-[66px] z-[100] overflow-hidden rounded-2xl border border-[#E6E1D8] bg-white shadow-xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-80">
                        <div className="flex items-center justify-between border-b border-[#E6E1D8] px-4 py-3">
                          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#171512]">
                            Notifications
                          </p>
                          <span className="text-[10px] font-medium text-[#756F66]">
                            {notifications.length} new
                          </span>
                        </div>
                        <div className="max-h-[60vh] overflow-y-auto p-2">
                          {notifications.length === 0 ? (
                            <p className="px-3 py-5 text-center text-xs text-[#756F66]">
                              Everything is in order.
                            </p>
                          ) : (
                            notifications.map((notification) => (
                              <Button
                                key={notification.id}
                                type="button"
                                onClick={() => handleNavigate(notification.view)}
                                className="flex w-full items-start gap-3 rounded-xl px-2.5 py-2.5 text-left transition-colors hover:bg-[#F7F5F2]"
                                btnText={
                                  <>
                                    <span
                                      className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
                                        notification.tone === "danger"
                                          ? "bg-red-50 text-red-600"
                                          : notification.tone === "warning"
                                            ? "bg-amber-50 text-amber-700"
                                            : "bg-sky-50 text-sky-700"
                                      }`}
                                    >
                                      {notification.tone === "info" ? (
                                        <FiShoppingBag className="h-3.5 w-3.5" />
                                      ) : (
                                        <FiAlertTriangle className="h-3.5 w-3.5" />
                                      )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                      <span className="block text-xs font-medium leading-snug text-[#171512]">
                                        {notification.title}
                                      </span>
                                      <span className="mt-0.5 block break-words text-[10px] leading-relaxed text-[#756F66]">
                                        {notification.detail}
                                      </span>
                                    </span>
                                  </>
                                }
                              />
                            ))
                          )}
                        </div>
                      </div>
                    ) : null}
                  </div>

                  <Button
                    type="button"
                    onClick={handleAddProduct}
                    className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#171512] px-2.5 text-[11px] font-semibold uppercase tracking-[0.12em] text-white transition-colors hover:bg-[#C32929] sm:px-3.5"
                    btnText={
                      <>
                        <FiPlus className="h-4 w-4 shrink-0" />
                        <span className="hidden sm:inline">Add Product</span>
                        <span className="sm:hidden">Add</span>
                      </>
                    }
                  />

                  <Link
                    to="/"
                    aria-label="View Live Store"
                    title="View Live Store"
                    className="inline-flex h-9 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#E6E1D8] bg-white px-2.5 text-xs font-medium text-[#171512] transition-colors hover:border-[#171512] xl:px-3"
                  >
                    <FiExternalLink className="h-4 w-4 shrink-0" />
                    <span className="hidden xl:inline">View Live Store</span>
                  </Link>
                </div>
              </div>
            </Container>
          </header>

          <main
            data-lenis-prevent
            className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden"
          >
            <Container className="py-5 sm:py-7 lg:py-8">{children}</Container>

            <footer className="border-t border-[#E6E1D8]">
              <Container className="flex flex-col items-center justify-between gap-1 py-4 text-center text-[9px] font-medium uppercase tracking-[0.2em] text-[#A29B91] sm:flex-row">
                <span>UOMO Command Center</span>
                <span className="inline-flex items-center gap-1.5">
                  <FiActivity className="h-3 w-3" /> Local archive synced
                </span>
              </Container>
            </footer>
          </main>
        </div>
      </div>
    </div>
  );
};

export default AdminLayout;
