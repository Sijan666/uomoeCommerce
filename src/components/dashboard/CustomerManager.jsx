import { useMemo, useState } from "react";
import {
  FiAward,
  FiCalendar,
  FiMail,
  FiMapPin,
  FiPhone,
  FiSearch,
  FiShoppingBag,
  FiUsers,
} from "react-icons/fi";
import Button from "../Button";
import { useShop } from "../../context/ShopContext";
import {
  Badge,
  Card,
  Drawer,
  EmptyState,
  PageHeader,
  buttonStyles,
  inputClass,
} from "./DashboardUi";
import {
  formatDate,
  formatMoney,
  getOrderCustomerEmail,
  getOrderCustomerName,
  getOrderItemQuantity,
  normalizeOrderStatus,
  relativeTime,
  useStoredState,
} from "./dashboardUtils";

const STATUS_TONES = {
  Pending: "warning",
  Processing: "brand",
  Shipped: "info",
  Delivered: "success",
  Cancelled: "neutral",
};

const TAG_TONES = {
  VIP: "brand",
  Active: "success",
  New: "info",
  Returning: "neutral",
};

const getOrderDateValue = (order) => {
  const parsed = new Date(order?.createdAt || order?.date || Date.now());
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

const initialsFor = (name) =>
  String(name || "Guest")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("") || "G";

const buildCustomers = (orders, accounts) => {
  const map = new Map();

  const ensureCustomer = ({ name, email, phone, address, city, postalCode, country }) => {
    const key = String(email || name || "").trim().toLowerCase();
    if (!key) return null;
    let customer = map.get(key);
    if (!customer) {
      customer = {
        key,
        name: name || email || "Guest customer",
        email: email || "",
        phone: "",
        address: "",
        city: "",
        postalCode: "",
        country: "",
        orderList: [],
        joinedAt: null,
        hasAccount: false,
      };
      map.set(key, customer);
    }
    const placeholderName =
      !customer.name || customer.name === "Guest customer" || customer.name === customer.email;
    if (name && placeholderName) customer.name = name;
    if (email && !customer.email) customer.email = email;
    if (phone && !customer.phone) customer.phone = phone;
    if (address && !customer.address) customer.address = address;
    if (city && !customer.city) customer.city = city;
    if (postalCode && !customer.postalCode) customer.postalCode = postalCode;
    if (country && !customer.country) customer.country = country;
    return customer;
  };

  (Array.isArray(accounts) ? accounts : []).forEach((account) => {
    if (!account) return;
    const name =
      account.name ||
      [account.firstName, account.lastName].filter(Boolean).join(" ") ||
      account.email ||
      "Private client";
    const customer = ensureCustomer({
      name,
      email: account.email,
      phone: account.phone,
      address: account.address,
      city: account.city,
      postalCode: account.postalCode,
      country: account.country,
    });
    if (!customer) return;
    customer.hasAccount = true;
    customer.joinedAt = account.createdAt || account.createdDate || customer.joinedAt;
  });

  orders.forEach((order) => {
    const customerInfo =
      order?.customer && typeof order.customer === "object" ? order.customer : {};
    const customer = ensureCustomer({
      name: getOrderCustomerName(order),
      email: getOrderCustomerEmail(order),
      phone: customerInfo.phone || order?.phone,
      address:
        customerInfo.address ||
        order?.shippingAddress?.address ||
        order?.address ||
        order?.shippingAddress?.line1,
      city: customerInfo.city || order?.shippingAddress?.city || order?.city,
      postalCode: customerInfo.postalCode || order?.shippingAddress?.postalCode || order?.postalCode,
      country: customerInfo.country || order?.shippingAddress?.country || order?.country,
    });
    if (!customer) return;
    customer.orderList.push({ ...order, __date: getOrderDateValue(order) });
    customer.joinedAt =
      customer.joinedAt || order?.createdAt || order?.date || new Date().toISOString();
  });

  const list = Array.from(map.values()).map((customer) => {
    const sortedOrders = [...customer.orderList].sort(
      (a, b) => b.__date.getTime() - a.__date.getTime(),
    );
    const validOrders = sortedOrders.filter(
      (order) => normalizeOrderStatus(order.status) !== "Cancelled",
    );
    const totalSpent = validOrders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
    const lastOrder = sortedOrders[0] || null;
    const lastDate = lastOrder ? lastOrder.__date : null;
    const isRecent = Boolean(lastDate && Date.now() - lastDate.getTime() <= 30 * 86400000);
    const tags = [];
    if (isRecent || customer.hasAccount) tags.push("Active");
    if (sortedOrders.length === 0) tags.push("New");
    return {
      ...customer,
      orderList: sortedOrders,
      orderCount: sortedOrders.length,
      totalSpent,
      averageOrderValue: validOrders.length ? totalSpent / validOrders.length : 0,
      lastOrderAt: lastOrder ? lastOrder.__date.toISOString() : null,
      isRecent,
      tags,
    };
  });

  const ranked = [...list]
    .filter((customer) => customer.totalSpent > 0)
    .sort((a, b) => b.totalSpent - a.totalSpent);
  const vipCount = Math.max(1, Math.ceil(ranked.length * 0.25));
  const vipKeys = new Set(ranked.slice(0, vipCount).map((customer) => customer.key));
  list.forEach((customer) => {
    if (vipKeys.has(customer.key)) customer.tags.unshift("VIP");
    if (customer.tags.length === 0) customer.tags.push("Returning");
  });

  return list.sort(
    (a, b) =>
      b.totalSpent - a.totalSpent ||
      b.orderCount - a.orderCount ||
      a.name.localeCompare(b.name),
  );
};

const CustomerManager = ({ onNavigate }) => {
  const { orders } = useShop();
  const [accounts] = useStoredState("uomo_users", []);
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState("all");
  const [activeCustomerKey, setActiveCustomerKey] = useState(null);

  const customers = useMemo(() => buildCustomers(orders, accounts), [orders, accounts]);

  const tagCounts = useMemo(() => {
    const counts = { all: customers.length, VIP: 0, Active: 0, New: 0 };
    customers.forEach((customer) => {
      if (customer.tags.includes("VIP")) counts.VIP += 1;
      if (customer.tags.includes("Active")) counts.Active += 1;
      if (customer.tags.includes("New")) counts.New += 1;
    });
    return counts;
  }, [customers]);

  const filteredCustomers = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return customers.filter((customer) => {
      const matchesTag = tagFilter === "all" || customer.tags.includes(tagFilter);
      const matchesSearch = needle
        ? [customer.name, customer.email, customer.phone, customer.city, customer.country]
            .filter(Boolean)
            .some((field) => String(field).toLowerCase().includes(needle))
        : true;
      return matchesTag && matchesSearch;
    });
  }, [customers, search, tagFilter]);

  const activeCustomer = useMemo(
    () => customers.find((customer) => customer.key === activeCustomerKey) || null,
    [customers, activeCustomerKey],
  );

  const vipCount = tagCounts.VIP;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Clientele"
        title="Customers"
        description="A living directory built from placed orders and registered accounts, with VIP signals and full order history."
        actions={
          <>
            <Badge tone="neutral" className="h-8 px-3">
              {customers.length} client{customers.length === 1 ? "" : "s"}
            </Badge>
            {vipCount > 0 ? (
              <Badge tone="brand" className="h-8 px-3">
                <FiAward className="h-3 w-3" />
                {vipCount} VIP
              </Badge>
            ) : null}
          </>
        }
      />

      <Card className="min-w-0">
        <div className="border-b border-[#E6E1D8] p-3.5 sm:p-4">
          <div className="relative min-w-0">
            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-[#8E877D]">
              <FiSearch className="h-4 w-4" />
            </span>
            <input
              type="text"
              value={search}
              autoComplete="off"
              aria-label="Search customers"
              placeholder="Search by name, email, phone or city..."
              onChange={(event) => setSearch(event.target.value)}
              className={`${inputClass} pl-9`}
            />
          </div>

          <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {["all", "VIP", "Active", "New"].map((tag) => {
              const isActive = tagFilter === tag;
              return (
                <Button
                  key={tag}
                  type="button"
                  onClick={() => setTagFilter(tag)}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    isActive
                      ? "border-[#171512] bg-[#171512] text-white"
                      : "border-[#E6E1D8] bg-white text-[#756F66] hover:border-[#171512] hover:text-[#171512]"
                  }`}
                  btnText={
                    <>
                      {tag === "all" ? "All clients" : tag}
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] leading-none ${
                          isActive ? "bg-white/15 text-white" : "bg-[#F7F5F2] text-[#756F66]"
                        }`}
                      >
                        {tagCounts[tag] ?? 0}
                      </span>
                    </>
                  }
                />
              );
            })}
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[820px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E6E1D8] bg-[#F7F5F2]/45 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#A29B91]">
                <th className="py-3 pl-4 pr-4 font-semibold">Customer</th>
                <th className="py-3 pr-4 font-semibold">Contact</th>
                <th className="py-3 pr-4 font-semibold">Location</th>
                <th className="py-3 pr-4 font-semibold">Orders</th>
                <th className="py-3 pr-4 text-right font-semibold">Total spent</th>
                <th className="py-3 pr-4 font-semibold">Last order</th>
                <th className="py-3 pr-4 text-right font-semibold">Profile</th>
              </tr>
            </thead>
            <tbody>
              {filteredCustomers.length ? (
                filteredCustomers.map((customer) => (
                  <tr
                    key={customer.key}
                    className="border-b border-[#F0ECE5] text-xs transition-colors last:border-b-0 hover:bg-[#F7F5F2]/50"
                  >
                    <td className="max-w-[230px] py-3 pl-4 pr-4">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E6E1D8] bg-[#F7F5F2] text-[11px] font-semibold text-[#171512]">
                          {initialsFor(customer.name)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-semibold text-[#171512]">
                            {customer.name}
                          </p>
                          <div className="mt-1 flex flex-wrap gap-1">
                            {customer.tags.map((tag) => (
                              <Badge key={tag} tone={TAG_TONES[tag] || "neutral"}>
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="max-w-[200px] py-3 pr-4">
                      <p className="truncate text-[#171512]">
                        {customer.email || "No email on file"}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-[#756F66]">
                        {customer.phone || "No phone on file"}
                      </p>
                    </td>
                    <td className="max-w-[150px] py-3 pr-4">
                      <p className="truncate text-[#171512]">
                        {customer.city || "Location not set"}
                      </p>
                      <p className="mt-0.5 truncate text-[10px] text-[#756F66]">
                        {customer.country || "—"}
                      </p>
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 font-medium text-[#171512]">
                      {customer.orderCount}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-right font-semibold text-[#171512]">
                      {formatMoney(customer.totalSpent)}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-[#756F66]">
                      {customer.lastOrderAt ? relativeTime(customer.lastOrderAt) : "No orders yet"}
                    </td>
                    <td className="whitespace-nowrap py-3 pr-4 text-right">
                      <Button
                        type="button"
                        onClick={() => setActiveCustomerKey(customer.key)}
                        className="inline-flex h-8 items-center justify-center rounded-lg border border-[#E6E1D8] bg-white px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#171512] transition-colors hover:border-[#171512] hover:bg-[#F7F5F2]"
                        btnText="View"
                      />
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-8">
                    <EmptyState
                      icon={FiUsers}
                      title={customers.length ? "No clients match" : "No customers yet"}
                      description={
                        customers.length
                          ? "Try a different tag, name or location to find the profile."
                          : "Customer profiles are compiled automatically from placed orders and registered accounts."
                      }
                      action={
                        customers.length ? (
                          <Button
                            type="button"
                            onClick={() => {
                              setSearch("");
                              setTagFilter("all");
                            }}
                            className={buttonStyles.secondary}
                            btnText="Reset filters"
                          />
                        ) : null
                      }
                    />
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      <Drawer
        open={Boolean(activeCustomer)}
        onClose={() => setActiveCustomerKey(null)}
        title={activeCustomer?.name || "Customer profile"}
        subtitle={activeCustomer?.email || "Private client"}
        widthClass="sm:max-w-lg"
      >
        {activeCustomer ? (
          <div className="flex min-w-0 flex-col gap-5">
            <div className="flex min-w-0 items-start gap-3 rounded-2xl border border-[#E6E1D8] bg-[#F7F5F2]/60 p-4">
              <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full border border-[#E6E1D8] bg-white text-sm font-semibold text-[#171512]">
                {initialsFor(activeCustomer.name)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-base font-semibold text-[#171512]">
                  {activeCustomer.name}
                </p>
                <p className="mt-0.5 truncate text-xs text-[#756F66]">
                  {activeCustomer.email || "No email on file"}
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {activeCustomer.tags.map((tag) => (
                    <Badge key={tag} tone={TAG_TONES[tag] || "neutral"}>
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid min-w-0 grid-cols-2 gap-2.5 sm:grid-cols-4">
              <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                  Orders
                </p>
                <p className="mt-1 text-lg font-semibold text-[#171512]">
                  {activeCustomer.orderCount}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                  Total spent
                </p>
                <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                  {formatMoney(activeCustomer.totalSpent)}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                  Avg order
                </p>
                <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                  {formatMoney(activeCustomer.averageOrderValue)}
                </p>
              </div>
              <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
                <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                  Client since
                </p>
                <p className="mt-1.5 truncate text-xs font-semibold text-[#171512]">
                  {activeCustomer.joinedAt ? formatDate(activeCustomer.joinedAt) : "—"}
                </p>
              </div>
            </div>

            <section className="min-w-0 rounded-2xl border border-[#E6E1D8] p-4">
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Contact & delivery
              </h3>
              <div className="mt-3 space-y-2.5 text-xs text-[#5F5A52]">
                <p className="flex items-start gap-2">
                  <FiMail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A29B91]" />
                  <span className="min-w-0 break-words">
                    {activeCustomer.email || "No email on file"}
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <FiPhone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A29B91]" />
                  <span className="min-w-0 break-words">
                    {activeCustomer.phone || "No phone on file"}
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <FiMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A29B91]" />
                  <span className="min-w-0 break-words">
                    {[
                      activeCustomer.address,
                      activeCustomer.city,
                      activeCustomer.postalCode,
                      activeCustomer.country,
                    ]
                      .filter(Boolean)
                      .join(", ") || "No address on file"}
                  </span>
                </p>
                <p className="flex items-start gap-2">
                  <FiCalendar className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A29B91]" />
                  <span className="min-w-0 break-words">
                    {activeCustomer.lastOrderAt
                      ? `Last order ${relativeTime(activeCustomer.lastOrderAt)}`
                      : "No order history yet"}
                  </span>
                </p>
              </div>
            </section>

            <section className="min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h3 className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                  <FiShoppingBag className="h-3.5 w-3.5" />
                  Order history
                </h3>
                <span className="text-[10px] text-[#A29B91]">
                  {activeCustomer.orderCount} order{activeCustomer.orderCount === 1 ? "" : "s"}
                </span>
              </div>

              <div className="mt-3 space-y-2.5">
                {activeCustomer.orderList.length ? (
                  activeCustomer.orderList.map((order) => {
                    const status = normalizeOrderStatus(order.status);
                    return (
                      <Button
                        key={order.id}
                        type="button"
                        onClick={() => onNavigate?.("orders")}
                        className="flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border border-[#E6E1D8] bg-white p-3 text-left transition-colors hover:border-[#171512]"
                        btnText={
                          <>
                            <span className="min-w-0">
                              <span className="block truncate text-xs font-semibold text-[#171512]">
                                {order.id}
                              </span>
                              <span className="mt-0.5 block truncate text-[10px] text-[#756F66]">
                                {formatDate(getOrderDateValue(order).toISOString())} ·{" "}
                                {getOrderItemQuantity(order)} item
                                {getOrderItemQuantity(order) === 1 ? "" : "s"}
                              </span>
                            </span>
                            <span className="flex shrink-0 flex-col items-end gap-1">
                              <Badge tone={STATUS_TONES[status] || "neutral"}>{status}</Badge>
                              <span className="text-xs font-semibold text-[#171512]">
                                {formatMoney(order.total)}
                              </span>
                            </span>
                          </>
                        }
                      />
                    );
                  })
                ) : (
                  <EmptyState
                    icon={FiShoppingBag}
                    title="No orders yet"
                    description="This client has registered an account but has not placed an order."
                  />
                )}
              </div>
            </section>

            <Button
              type="button"
              onClick={() => onNavigate?.("orders")}
              className={`${buttonStyles.secondary} w-full`}
              btnText="Open order manager"
            />
          </div>
        ) : null}
      </Drawer>
    </div>
  );
};

export default CustomerManager;
