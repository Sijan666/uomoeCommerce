import { useEffect, useMemo, useState } from "react";
import {
  FiCheck,
  FiChevronDown,
  FiCreditCard,
  FiMail,
  FiMapPin,
  FiPackage,
  FiPhone,
  FiSearch,
  FiShoppingBag,
  FiTruck,
  FiUser,
} from "react-icons/fi";
import Button from "../Button";
import { useShop } from "../../context/ShopContext";
import {
  Badge,
  Card,
  Drawer,
  EmptyState,
  PageHeader,
  ProductThumb,
  buttonStyles,
  inputClass,
  labelClass,
  selectClass,
} from "./DashboardUi";
import {
  ORDER_STATUSES,
  appendActivity,
  formatDate,
  formatDateTime,
  formatMoney,
  getOrderCustomerEmail,
  getOrderCustomerName,
  getOrderItemQuantity,
  getProductImage,
  normalizeOrderStatus,
} from "./dashboardUtils";

const STATUS_META = {
  Pending: { tone: "warning" },
  Processing: { tone: "brand" },
  Shipped: { tone: "info" },
  Delivered: { tone: "success" },
  Cancelled: { tone: "neutral" },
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

const getCustomerAddress = (order) => {
  const customer = order?.customer && typeof order.customer === "object" ? order.customer : {};
  const parts = [
    customer.address || order?.shippingAddress?.address || order?.address,
    customer.city || order?.shippingAddress?.city || order?.city,
    customer.region || order?.shippingAddress?.region || order?.region,
    customer.postalCode || order?.shippingAddress?.postalCode || order?.postalCode,
    customer.country || order?.shippingAddress?.country || order?.country,
  ]
    .filter(Boolean)
    .map((part) => String(part).trim())
    .filter(Boolean);
  return parts.length ? parts.join(", ") : "No delivery address on file";
};

const OrderManager = () => {
  const { orders, products, adminUpdateOrder } = useShop();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [activeOrderId, setActiveOrderId] = useState(null);
  const [statusNotice, setStatusNotice] = useState("");

  useEffect(() => {
    if (!statusNotice) return undefined;
    const timer = window.setTimeout(() => setStatusNotice(""), 2400);
    return () => window.clearTimeout(timer);
  }, [statusNotice]);

  const activeOrder = useMemo(
    () => orders.find((order) => String(order.id) === String(activeOrderId)) || null,
    [orders, activeOrderId],
  );

  const statusCounts = useMemo(() => {
    const counts = { all: orders.length };
    ORDER_STATUSES.forEach((status) => {
      counts[status] = 0;
    });
    orders.forEach((order) => {
      const status = normalizeOrderStatus(order.status);
      counts[status] = (counts[status] || 0) + 1;
    });
    return counts;
  }, [orders]);

  const sortedOrders = useMemo(
    () =>
      [...orders].sort((a, b) => getOrderDateValue(b).getTime() - getOrderDateValue(a).getTime()),
    [orders],
  );

  const filteredOrders = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return sortedOrders.filter((order) => {
      const status = normalizeOrderStatus(order.status);
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      const matchesSearch = needle
        ? [
            order.id,
            order.trackingId,
            getOrderCustomerName(order),
            getOrderCustomerEmail(order),
            status,
          ]
            .filter(Boolean)
            .some((field) => String(field).toLowerCase().includes(needle))
        : true;
      return matchesStatus && matchesSearch;
    });
  }, [sortedOrders, search, statusFilter]);

  const handleStatusChange = (newStatus) => {
    if (!activeOrder) return;
    adminUpdateOrder(activeOrder.id, { status: newStatus });
    appendActivity("Order updated", `${activeOrder.id} moved to ${newStatus}`);
    setStatusNotice(`Order marked as ${newStatus}.`);
  };

  const activeStatus = activeOrder ? normalizeOrderStatus(activeOrder.status) : "Pending";
  const activeItems = Array.isArray(activeOrder?.items) ? activeOrder.items : [];
  const activeCustomerName = activeOrder ? getOrderCustomerName(activeOrder) : "";
  const activeCustomerEmail = activeOrder ? getOrderCustomerEmail(activeOrder) : "";
  const activeCustomer =
    activeOrder?.customer && typeof activeOrder.customer === "object" ? activeOrder.customer : {};
  const activeSubtotal = Number(activeOrder?.subtotal) || 0;
  const activeDiscount = Number(activeOrder?.discount) || 0;
  const activeShippingCost = Number(activeOrder?.shippingCost) || 0;
  const activeTotal = Number(activeOrder?.total) || 0;

  const pendingCount = statusCounts.Pending || 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Fulfilment"
        title="Orders"
        description="Track every order from confirmation to delivery, inspect customer details and keep statuses moving."
        actions={
          <>
            <Badge tone="neutral" className="h-8 px-3">
              {orders.length} orders
            </Badge>
            {pendingCount > 0 ? (
              <Badge tone="warning" className="h-8 px-3">
                {pendingCount} awaiting processing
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
              aria-label="Search orders"
              placeholder="Search by order ID, customer or tracking reference..."
              onChange={(event) => setSearch(event.target.value)}
              className={`${inputClass} pl-9`}
            />
          </div>

          <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {["all", ...ORDER_STATUSES].map((status) => {
              const isActive = statusFilter === status;
              const count = statusCounts[status] ?? 0;
              return (
                <Button
                  key={status}
                  type="button"
                  onClick={() => setStatusFilter(status)}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    isActive
                      ? "border-[#171512] bg-[#171512] text-white"
                      : "border-[#E6E1D8] bg-white text-[#756F66] hover:border-[#171512] hover:text-[#171512]"
                  }`}
                  btnText={
                    <>
                      {status === "all" ? "All" : status}
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] leading-none ${
                          isActive ? "bg-white/15 text-white" : "bg-[#F7F5F2] text-[#756F66]"
                        }`}
                      >
                        {count}
                      </span>
                    </>
                  }
                />
              );
            })}
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <table className="w-full min-w-[760px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#E6E1D8] bg-[#F7F5F2]/45 text-[9px] font-semibold uppercase tracking-[0.18em] text-[#A29B91]">
                <th className="py-3 pl-4 pr-4 font-semibold">Order</th>
                <th className="py-3 pr-4 font-semibold">Customer</th>
                <th className="py-3 pr-4 font-semibold">Placed</th>
                <th className="py-3 pr-4 font-semibold">Items</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 pr-4 text-right font-semibold">Total</th>
                <th className="py-3 pr-4 text-right font-semibold">Inspect</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.length ? (
                filteredOrders.map((order) => {
                  const status = normalizeOrderStatus(order.status);
                  const meta = STATUS_META[status] || STATUS_META.Pending;
                  const customerName = getOrderCustomerName(order);
                  return (
                    <tr
                      key={order.id}
                      className="border-b border-[#F0ECE5] text-xs transition-colors last:border-b-0 hover:bg-[#F7F5F2]/50"
                    >
                      <td className="whitespace-nowrap py-3 pl-4 pr-4">
                        <p className="font-semibold text-[#171512]">{order.id}</p>
                        <p className="mt-0.5 text-[10px] text-[#A29B91]">
                          {order.trackingId || "Tracking pending"}
                        </p>
                      </td>
                      <td className="max-w-[220px] py-3 pr-4">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E6E1D8] bg-[#F7F5F2] text-[10px] font-semibold text-[#171512]">
                            {initialsFor(customerName)}
                          </span>
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-medium text-[#171512]">
                              {customerName}
                            </p>
                            <p className="mt-0.5 truncate text-[10px] text-[#756F66]">
                              {getOrderCustomerEmail(order) || "No email on file"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 text-[#756F66]">
                        {formatDate(getOrderDateValue(order).toISOString())}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 text-[#171512]">
                        {getOrderItemQuantity(order)} item{getOrderItemQuantity(order) === 1 ? "" : "s"}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4">
                        <Badge tone={meta.tone}>{status}</Badge>
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 text-right font-semibold text-[#171512]">
                        {formatMoney(order.total)}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 text-right">
                        <Button
                          type="button"
                          onClick={() => setActiveOrderId(order.id)}
                          className="inline-flex h-8 items-center justify-center rounded-lg border border-[#E6E1D8] bg-white px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#171512] transition-colors hover:border-[#171512] hover:bg-[#F7F5F2]"
                          btnText="Inspect"
                        />
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={7} className="px-4 py-8">
                    <EmptyState
                      icon={FiShoppingBag}
                      title={orders.length ? "No orders match" : "No orders yet"}
                      description={
                        orders.length
                          ? "Try a different status or search term to find the order."
                          : "New storefront orders will appear here automatically."
                      }
                      action={
                        orders.length ? (
                          <Button
                            type="button"
                            onClick={() => {
                              setSearch("");
                              setStatusFilter("all");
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
        open={Boolean(activeOrder)}
        onClose={() => {
          setActiveOrderId(null);
          setStatusNotice("");
        }}
        title={activeOrder ? `Order ${activeOrder.id}` : "Order"}
        subtitle={
          activeOrder
            ? `${formatDateTime(getOrderDateValue(activeOrder).toISOString())} · ${
                getOrderItemQuantity(activeOrder)
              } item${getOrderItemQuantity(activeOrder) === 1 ? "" : "s"}`
            : ""
        }
        widthClass="sm:max-w-xl"
      >
        {activeOrder ? (
          <div className="flex min-w-0 flex-col gap-5">
            <div className="rounded-2xl border border-[#E6E1D8] bg-[#F7F5F2]/60 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                    Order value
                  </p>
                  <p className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-[#171512]">
                    {formatMoney(activeTotal)}
                  </p>
                </div>
                <Badge tone={(STATUS_META[activeStatus] || STATUS_META.Pending).tone}>
                  {activeStatus}
                </Badge>
              </div>

              <div className="mt-4 grid grid-cols-1 gap-2 border-t border-[#E6E1D8] pt-4 text-xs sm:grid-cols-2">
                <div className="flex items-center gap-2 text-[#756F66]">
                  <FiCreditCard className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{activeOrder.paymentMethod || "Payment pending"}</span>
                </div>
                <div className="flex items-center gap-2 text-[#756F66] sm:justify-end">
                  <FiTruck className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{activeOrder.shipping || "Standard delivery"}</span>
                </div>
              </div>
            </div>

            <div className="min-w-0">
              <label htmlFor="order-status-update" className={labelClass}>
                Update order status
              </label>
              <div className="relative min-w-0">
                <select
                  id="order-status-update"
                  value={activeStatus}
                  onChange={(event) => handleStatusChange(event.target.value)}
                  className={selectClass}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
                <span className="pointer-events-none absolute right-0 top-0 flex h-10 w-9 items-center justify-center text-[#8E877D]">
                  <FiChevronDown className="h-3.5 w-3.5" />
                </span>
              </div>
              {statusNotice ? (
                <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-emerald-700">
                  <FiCheck className="h-3.5 w-3.5" />
                  {statusNotice}
                </p>
              ) : (
                <p className="mt-1.5 text-[10px] text-[#A29B91]">
                  Changes sync instantly with the live storefront archive.
                </p>
              )}
            </div>

            <section className="min-w-0">
              <h3 className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                <FiPackage className="h-3.5 w-3.5" />
                Items
              </h3>
              <div className="mt-3 space-y-2.5">
                {activeItems.length ? (
                  activeItems.map((item, index) => {
                    const product = products.find(
                      (entry) => String(entry.id) === String(item.productId ?? item.id),
                    );
                    const price = Number(item.price) || 0;
                    const quantity = Number(item.quantity) || 0;
                    return (
                      <div
                        key={`${item.id}-${index}`}
                        className="flex min-w-0 items-center gap-3 rounded-xl border border-[#E6E1D8] bg-white p-2.5"
                      >
                        <ProductThumb
                          src={item.image || getProductImage(product)}
                          fallbackSrc={product?.images?.[1] || product?.thumbnail}
                          alt={item.title || "Order item"}
                          className="h-14 w-14"
                        />
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-[#171512]">
                            {item.title || product?.title || "Archive piece"}
                          </p>
                          <p className="mt-0.5 truncate text-[10px] text-[#756F66]">
                            Size {item.size || "M"} · {item.color || "Black"} · Qty {quantity}
                          </p>
                          <p className="mt-1 text-[11px] font-medium text-[#171512]">
                            {formatMoney(price * quantity)}
                          </p>
                        </div>
                      </div>
                    );
                  })
                ) : (
                  <EmptyState
                    icon={FiPackage}
                    title="No item details"
                    description="This order has no saved line items."
                  />
                )}
              </div>
            </section>

            <section className="min-w-0">
              <h3 className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                <FiUser className="h-3.5 w-3.5" />
                Customer
              </h3>
              <div className="mt-3 rounded-2xl border border-[#E6E1D8] p-4">
                <div className="flex min-w-0 items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[#E6E1D8] bg-[#F7F5F2] text-xs font-semibold text-[#171512]">
                    {initialsFor(activeCustomerName)}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[#171512]">
                      {activeCustomerName}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-[#756F66]">
                      {activeCustomerEmail || "No email on file"}
                    </p>
                  </div>
                </div>
                <div className="mt-4 space-y-2 border-t border-[#F0ECE5] pt-3 text-xs text-[#5F5A52]">
                  <p className="flex items-start gap-2">
                    <FiMail className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A29B91]" />
                    <span className="min-w-0 break-words">{activeCustomerEmail || "Not provided"}</span>
                  </p>
                  <p className="flex items-start gap-2">
                    <FiPhone className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A29B91]" />
                    <span className="min-w-0 break-words">
                      {activeCustomer.phone || activeOrder.phone || "Not provided"}
                    </span>
                  </p>
                  <p className="flex items-start gap-2">
                    <FiMapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#A29B91]" />
                    <span className="min-w-0 break-words">{getCustomerAddress(activeOrder)}</span>
                  </p>
                </div>
              </div>
            </section>

            <section className="min-w-0 rounded-2xl border border-[#E6E1D8] p-4">
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Payment summary
              </h3>
              <div className="mt-3 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-3 text-[#756F66]">
                  <span>Subtotal</span>
                  <span className="font-medium text-[#171512]">{formatMoney(activeSubtotal)}</span>
                </div>
                {activeDiscount > 0 ? (
                  <div className="flex items-center justify-between gap-3 text-[#C32929]">
                    <span>
                      Discount{activeOrder.coupon ? ` · ${activeOrder.coupon}` : ""}
                    </span>
                    <span className="font-medium">-{formatMoney(activeDiscount)}</span>
                  </div>
                ) : null}
                <div className="flex items-center justify-between gap-3 text-[#756F66]">
                  <span>Shipping</span>
                  <span className="font-medium text-[#171512]">
                    {activeShippingCost > 0 ? formatMoney(activeShippingCost) : "Complimentary"}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-3 border-t border-[#F0ECE5] pt-2.5 text-sm font-semibold text-[#171512]">
                  <span>Total</span>
                  <span>{formatMoney(activeTotal)}</span>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F7F5F2] px-3 py-2.5 text-[11px]">
                <span className="font-medium text-[#756F66]">Tracking reference</span>
                <span className="break-all font-semibold tracking-[0.06em] text-[#171512]">
                  {activeOrder.trackingId || "Not assigned"}
                </span>
              </div>
            </section>

            <Button
              type="button"
              onClick={() => {
                setActiveOrderId(null);
                setStatusNotice("");
              }}
              className={`${buttonStyles.secondary} w-full`}
              btnText="Close inspector"
            />
          </div>
        ) : null}
      </Drawer>
    </div>
  );
};

export default OrderManager;
