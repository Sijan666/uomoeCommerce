import { useId, useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  FiActivity,
  FiChevronRight,
  FiClock,
  FiCreditCard,
  FiPackage,
  FiShoppingBag,
  FiTrendingUp,
} from "react-icons/fi";
import Button from "../Button";
import { useShop } from "../../context/ShopContext";
import {
  AnimatedNumber,
  Badge,
  Card,
  EmptyState,
  PageHeader,
  ProductThumb,
  buttonStyles,
} from "./DashboardUi";
import {
  ACTIVITY_KEY,
  ORDER_STATUSES,
  appendActivity,
  formatMoney,
  formatMoneyCompact,
  getOrderCustomerName,
  getOrderItemQuantity,
  getProductImage,
  normalizeOrderStatus,
  relativeTime,
  useStoredState,
} from "./dashboardUtils";

const STATUS_META = {
  Pending: { dot: "bg-amber-500", bar: "bg-amber-500", tone: "warning" },
  Processing: { dot: "bg-[#C32929]", bar: "bg-[#C32929]", tone: "brand" },
  Shipped: { dot: "bg-sky-500", bar: "bg-sky-500", tone: "info" },
  Delivered: { dot: "bg-emerald-500", bar: "bg-emerald-500", tone: "success" },
  Cancelled: { dot: "bg-[#A8A29E]", bar: "bg-[#A8A29E]", tone: "neutral" },
};

const getOrderDate = (order) => {
  const parsed = new Date(order?.createdAt || order?.date || Date.now());
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

const chartWidth = 640;
const chartHeight = 220;
const chartTop = 20;
const chartBottom = 20;

const DashboardOverview = ({ onNavigate, onAddProduct }) => {
  const { products, orders } = useShop();
  const [activities] = useStoredState(ACTIVITY_KEY, []);
  const [chartMode, setChartMode] = useState("weekly");
  const [hoveredIndex, setHoveredIndex] = useState(null);
  const rawGradientId = useId();
  const gradientId = `revenue-${rawGradientId.replace(/[^a-zA-Z0-9_-]/g, "")}`;

  const liveOrders = useMemo(
    () =>
      orders.filter((order) => {
        const status = normalizeOrderStatus(order.status);
        return status !== "Cancelled";
      }),
    [orders],
  );

  const metrics = useMemo(() => {
    const netRevenue = liveOrders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
    const orderCount = orders.length;
    const averageOrderValue = liveOrders.length ? netRevenue / liveOrders.length : 0;
    const deliveredCount = orders.filter(
      (order) => normalizeOrderStatus(order.status) === "Delivered",
    ).length;
    const fulfillmentRate = orderCount ? (deliveredCount / orderCount) * 100 : 0;
    const unitsSold = liveOrders.reduce((sum, order) => sum + getOrderItemQuantity(order), 0);
    return {
      netRevenue,
      orderCount,
      averageOrderValue,
      fulfillmentRate,
      deliveredCount,
      unitsSold,
    };
  }, [orders, liveOrders]);

  const kpis = useMemo(
    () => [
      {
        label: "Net revenue",
        value: Number(metrics.netRevenue.toFixed(2)),
        prefix: "$",
        suffix: "",
        decimals: 2,
        icon: FiTrendingUp,
        trend: metrics.orderCount ? "Live" : "No orders",
        trendTone: metrics.orderCount ? "success" : "neutral",
        helper: "excluding cancelled orders",
      },
      {
        label: "Orders",
        value: metrics.orderCount,
        prefix: "",
        suffix: "",
        decimals: 0,
        icon: FiShoppingBag,
        trend: `${metrics.unitsSold} units`,
        trendTone: "neutral",
        helper: "in the order archive",
      },
      {
        label: "Avg order value",
        value: Number(metrics.averageOrderValue.toFixed(2)),
        prefix: "$",
        suffix: "",
        decimals: 2,
        icon: FiCreditCard,
        trend: "Calculated",
        trendTone: "neutral",
        helper: "per confirmed order",
      },
      {
        label: "Fulfilment rate",
        value: metrics.fulfillmentRate,
        prefix: "",
        suffix: "%",
        decimals: 1,
        icon: FiActivity,
        trend: `${metrics.deliveredCount} delivered`,
        trendTone: metrics.deliveredCount ? "success" : "neutral",
        helper: `${metrics.orderCount} total order${metrics.orderCount === 1 ? "" : "s"}`,
      },
    ],
    [metrics],
  );

  const chartData = useMemo(() => {
    if (chartMode === "weekly") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      start.setDate(start.getDate() - 6);
      return Array.from({ length: 7 }, (_, index) => {
        const day = new Date(start);
        day.setDate(start.getDate() + index);
        const nextDay = new Date(day);
        nextDay.setDate(day.getDate() + 1);
        const actual = liveOrders
          .filter((order) => {
            const date = getOrderDate(order);
            return date >= day && date < nextDay;
          })
          .reduce((sum, order) => sum + (Number(order.total) || 0), 0);
        return {
          label: day.toLocaleDateString("en-US", { weekday: "short" }),
          fullLabel: day.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          value: Number(actual.toFixed(2)),
        };
      });
    }

    const monthStart = new Date();
    monthStart.setHours(0, 0, 0, 0);
    monthStart.setDate(1);
    monthStart.setMonth(monthStart.getMonth() - 5);
    return Array.from({ length: 6 }, (_, index) => {
      const monthDate = new Date(monthStart.getFullYear(), monthStart.getMonth() + index, 1);
      const nextMonth = new Date(monthStart.getFullYear(), monthStart.getMonth() + index + 1, 1);
      const actual = liveOrders
        .filter((order) => {
          const date = getOrderDate(order);
          return date >= monthDate && date < nextMonth;
        })
        .reduce((sum, order) => sum + (Number(order.total) || 0), 0);
      return {
        label: monthDate.toLocaleDateString("en-US", { month: "short" }),
        fullLabel: monthDate.toLocaleDateString("en-US", { month: "long", year: "numeric" }),
        value: Number(actual.toFixed(2)),
      };
    });
  }, [chartMode, liveOrders]);

  const chartPeak = Math.max(...chartData.map((item) => item.value), 0);
  const chartMax = Math.max(chartPeak, 1);
  const chartTotal = chartData.reduce((sum, item) => sum + item.value, 0);
  const chartPoints = chartData.map((item, index) => ({
    x: ((index + 0.5) / chartData.length) * chartWidth,
    y: chartHeight - chartBottom - (item.value / chartMax) * (chartHeight - chartTop - chartBottom),
  }));
  const linePath = chartPoints
    .map((point, index) => `${index === 0 ? "M" : "L"} ${point.x.toFixed(2)} ${point.y.toFixed(2)}`)
    .join(" ");
  const areaPath = `${linePath} L ${chartPoints[chartPoints.length - 1].x.toFixed(2)} ${
    chartHeight - chartBottom
  } L ${chartPoints[0].x.toFixed(2)} ${chartHeight - chartBottom} Z`;
  const gridLines = [0, 0.34, 0.67, 1].map(
    (ratio) => chartTop + ratio * (chartHeight - chartTop - chartBottom),
  );
  const hoveredPoint =
    hoveredIndex !== null && chartData[hoveredIndex] ? chartPoints[hoveredIndex] : null;

  const statusBreakdown = useMemo(
    () =>
      ORDER_STATUSES.map((status) => ({
        status,
        count: orders.filter((order) => normalizeOrderStatus(order.status) === status).length,
      })).map((entry) => ({
        ...entry,
        percent: orders.length ? Math.round((entry.count / orders.length) * 100) : 0,
      })),
    [orders],
  );

  const topSellers = useMemo(() => {
    const productMap = new Map(products.map((product) => [String(product.id), product]));
    const sellerMap = new Map();
    liveOrders.forEach((order) => {
      (Array.isArray(order.items) ? order.items : []).forEach((item) => {
        const key = String(item.productId ?? item.id);
        const product = productMap.get(String(item.productId ?? item.id));
        const quantity = Number(item.quantity) || 0;
        const price = Number(item.price ?? product?.offerPrice ?? product?.price) || 0;
        const existing =
          sellerMap.get(key) ||
          {
            key,
            title: item.title || product?.title || "Archive piece",
            category: product?.category || "Archive",
            image: item.image || getProductImage(product),
            fallback: product?.images?.[1] || product?.thumbnail,
            units: 0,
            revenue: 0,
          };
        existing.units += quantity;
        existing.revenue += quantity * price;
        sellerMap.set(key, existing);
      });
    });
    return Array.from(sellerMap.values())
      .sort((a, b) => b.units - a.units || b.revenue - a.revenue)
      .slice(0, 5);
  }, [liveOrders, products]);

  const maxSellerUnits = Math.max(...topSellers.map((item) => item.units), 1);
  const recentOrders = orders.slice(0, 5);

  const handleLogActivity = () => {
    appendActivity("Overview reviewed", "Command center pulse refreshed by admin");
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Command center"
        title="Overview"
        description="A live pulse of the UOMO archive — revenue, orders, inventory signals and customer demand."
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Badge tone="success" className="h-8 px-3">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
              Live archive
            </Badge>
            <Button
              type="button"
              onClick={onAddProduct}
              className={buttonStyles.primary}
              btnText="Add product"
            />
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        {kpis.map((kpi, index) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
              className="min-w-0"
            >
              <Card className="h-full p-4 sm:p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#756F66]">
                      {kpi.label}
                    </p>
                    <p className="mt-2 truncate text-2xl font-semibold tracking-[-0.04em] text-[#171512] sm:text-[28px]">
                      <AnimatedNumber
                        value={kpi.value}
                        prefix={kpi.prefix}
                        suffix={kpi.suffix}
                        decimals={kpi.decimals}
                      />
                    </p>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F2] text-[#171512]">
                    <Icon className="h-[18px] w-[18px]" />
                  </span>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-[#756F66]">
                  <Badge tone={kpi.trendTone}>{kpi.trend}</Badge>
                  <span className="truncate">{kpi.helper}</span>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="min-w-0 p-4 sm:p-5 xl:col-span-2">
          <div className="flex min-w-0 flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Revenue pulse
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-[-0.04em] text-[#171512] sm:text-[28px]">
                <AnimatedNumber value={Number(chartTotal.toFixed(2))} prefix="$" decimals={2} />
              </p>
              <p className="mt-1 text-xs text-[#756F66]">
                {chartMode === "weekly" ? "Last 7 days" : "Last 6 months"} · live order archive
              </p>
            </div>
            <div className="inline-flex self-start rounded-xl border border-[#E6E1D8] bg-[#F7F5F2] p-1">
              {["weekly", "monthly"].map((mode) => (
                <Button
                  key={mode}
                  type="button"
                  onClick={() => {
                    setChartMode(mode);
                    setHoveredIndex(null);
                  }}
                  className={`h-8 rounded-lg px-3 text-[10px] font-semibold uppercase tracking-[0.14em] transition-colors ${
                    chartMode === mode
                      ? "bg-[#171512] text-white"
                      : "text-[#756F66] hover:text-[#171512]"
                  }`}
                  btnText={mode}
                />
              ))}
            </div>
          </div>

          <div className="mt-6 min-w-0">
            <div className="relative aspect-[640/220] w-full">
              <svg
                viewBox={`0 0 ${chartWidth} ${chartHeight}`}
                preserveAspectRatio="none"
                className="absolute inset-0 h-full w-full overflow-visible"
                role="img"
                aria-label="Revenue trend chart"
              >
                <defs>
                  <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#C32929" stopOpacity="0.24" />
                    <stop offset="100%" stopColor="#C32929" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {gridLines.map((lineY) => (
                  <line
                    key={lineY}
                    x1="0"
                    x2={chartWidth}
                    y1={lineY}
                    y2={lineY}
                    stroke="#EFECE6"
                    strokeDasharray="4 6"
                    strokeWidth="1"
                  />
                ))}
                <motion.path
                  key={`${chartMode}-area`}
                  d={areaPath}
                  fill={`url(#${gradientId})`}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6 }}
                />
                <motion.path
                  key={`${chartMode}-line`}
                  d={linePath}
                  fill="none"
                  stroke="#C32929"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{ pathLength: 1, opacity: 1 }}
                  transition={{ duration: 1, ease: "easeOut" }}
                />
                {chartPoints.map((point, index) => (
                  <circle
                    key={`${chartMode}-point-${index}`}
                    cx={point.x}
                    cy={point.y}
                    r={hoveredIndex === index ? 5.5 : 4}
                    fill={hoveredIndex === index ? "#C32929" : "#FFFFFF"}
                    stroke="#C32929"
                    strokeWidth="2"
                    vectorEffect="non-scaling-stroke"
                  />
                ))}
              </svg>

              <div className="absolute inset-0 flex" onMouseLeave={() => setHoveredIndex(null)}>
                {chartData.map((item, index) => (
                  <Button
                    key={`${chartMode}-hover-${item.label}`}
                    type="button"
                    aria-label={`${item.fullLabel}: ${formatMoney(item.value)}`}
                    onMouseEnter={() => setHoveredIndex(index)}
                    onFocus={() => setHoveredIndex(index)}
                    onClick={() => setHoveredIndex(index)}
                    className="h-full min-w-0 flex-1 rounded-none focus-visible:outline focus-visible:outline-1 focus-visible:outline-[#C32929]"
                  />
                ))}
              </div>

              {hoveredPoint ? (
                <div
                  className="pointer-events-none absolute z-20"
                  style={{
                    left: `${(hoveredPoint.x / chartWidth) * 100}%`,
                    top: `${(hoveredPoint.y / chartHeight) * 100}%`,
                  }}
                >
                  <div
                    className={`absolute bottom-3 w-max max-w-[160px] rounded-lg bg-[#171512] px-2.5 py-1.5 text-[10px] leading-snug text-white shadow-lg ${
                      hoveredIndex < 2
                        ? "left-0"
                        : hoveredIndex > chartData.length - 3
                          ? "right-0"
                          : "left-1/2 -translate-x-1/2"
                    }`}
                  >
                    <span className="block text-[9px] uppercase tracking-[0.14em] text-white/55">
                      {chartData[hoveredIndex].fullLabel}
                    </span>
                    <span className="mt-0.5 block font-semibold">
                      {formatMoney(chartData[hoveredIndex].value)}
                    </span>
                  </div>
                </div>
              ) : null}
            </div>

            <div className="mt-2 flex">
              {chartData.map((item) => (
                <span
                  key={`${chartMode}-label-${item.label}`}
                  className="flex-1 text-center text-[10px] font-medium uppercase tracking-[0.12em] text-[#A29B91]"
                >
                  {item.label}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0ECE5] pt-3 text-[11px] text-[#756F66]">
              <span>
                Peak · {chartPeak > 0 ? formatMoneyCompact(chartPeak) : formatMoney(0)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C32929]" />
                Confirmed revenue includes live orders
              </span>
            </div>
          </div>
        </Card>

        <Card className="flex min-w-0 flex-col p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Order mix
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Status breakdown</h2>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F2] text-[#171512]">
              <FiShoppingBag className="h-[18px] w-[18px]" />
            </span>
          </div>

          <div className="mt-5 space-y-4">
            {statusBreakdown.map((entry) => {
              const meta = STATUS_META[entry.status];
              return (
                <div key={entry.status} className="min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <span className={`h-2 w-2 shrink-0 rounded-full ${meta.dot}`} />
                      <span className="truncate text-xs font-medium text-[#171512]">
                        {entry.status}
                      </span>
                    </div>
                    <div className="flex shrink-0 items-center gap-2 text-[11px] text-[#756F66]">
                      <span>{entry.count}</span>
                      <span className="w-8 text-right font-medium text-[#171512]">
                        {entry.percent}%
                      </span>
                    </div>
                  </div>
                  <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#F3F0EB]">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${entry.percent}%` }}
                      transition={{ duration: 0.7, ease: "easeOut" }}
                      className={`h-full rounded-full ${meta.bar}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#F0ECE5] pt-4 text-xs text-[#756F66]">
            <span>{orders.length} total orders in archive</span>
            <Button
              type="button"
              onClick={() => onNavigate?.("orders")}
              className={buttonStyles.ghost}
              btnText={
                <>
                  Manage
                  <FiChevronRight className="h-3.5 w-3.5" />
                </>
              }
            />
          </div>
        </Card>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-5">
        <Card className="min-w-0 p-4 sm:p-5 xl:col-span-2">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Most wanted
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Top sellers</h2>
            </div>
            <Button
              type="button"
              onClick={() => onNavigate?.("products")}
              className={buttonStyles.ghost}
              btnText={
                <>
                  Catalog
                  <FiChevronRight className="h-3.5 w-3.5" />
                </>
              }
            />
          </div>

          {topSellers.length ? (
            <div className="mt-5 space-y-4">
              {topSellers.map((seller, index) => (
                <div key={seller.key} className="flex min-w-0 items-center gap-3">
                  <span className="w-5 shrink-0 text-[10px] font-semibold tracking-[0.08em] text-[#A29B91]">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <ProductThumb
                    src={seller.image}
                    fallbackSrc={seller.fallback}
                    alt={seller.title}
                    className="h-12 w-12"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#171512]">
                          {seller.title}
                        </p>
                        <p className="mt-0.5 truncate text-[11px] text-[#756F66]">
                          {seller.category} · {seller.units} unit{seller.units === 1 ? "" : "s"}
                        </p>
                      </div>
                      <p className="shrink-0 text-xs font-semibold text-[#171512]">
                        {formatMoney(seller.revenue)}
                      </p>
                    </div>
                    <div className="mt-2 h-1 overflow-hidden rounded-full bg-[#F3F0EB]">
                      <div
                        className="h-full rounded-full bg-[#171512]"
                        style={{
                          width: `${Math.max(8, Math.round((seller.units / maxSellerUnits) * 100))}%`,
                        }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                icon={FiPackage}
                title="No sales data yet"
                description="Top-selling archive pieces will appear here as orders arrive."
              />
            </div>
          )}
        </Card>

        <Card className="min-w-0 p-4 sm:p-5 xl:col-span-3">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Latest activity
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Recent orders</h2>
            </div>
            <Button
              type="button"
              onClick={() => onNavigate?.("orders")}
              className={buttonStyles.secondary}
              btnText="All orders"
            />
          </div>

          {recentOrders.length ? (
            <div className="mt-4 w-full overflow-x-auto">
              <table className="w-full min-w-[600px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-[#E6E1D8] text-[9px] font-semibold uppercase tracking-[0.18em] text-[#A29B91]">
                    <th className="py-2.5 pr-3 font-semibold">Order</th>
                    <th className="py-2.5 pr-3 font-semibold">Customer</th>
                    <th className="py-2.5 pr-3 font-semibold">Date</th>
                    <th className="py-2.5 pr-3 font-semibold">Status</th>
                    <th className="py-2.5 pr-3 text-right font-semibold">Total</th>
                    <th className="py-2.5 text-right font-semibold">Open</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const status = normalizeOrderStatus(order.status);
                    const meta = STATUS_META[status] || STATUS_META.Pending;
                    return (
                      <tr
                        key={order.id}
                        className="border-b border-[#F0ECE5] text-xs last:border-b-0"
                      >
                        <td className="py-3 pr-3 font-semibold text-[#171512]">{order.id}</td>
                        <td className="max-w-[170px] truncate py-3 pr-3 text-[#5F5A52]">
                          {getOrderCustomerName(order)}
                        </td>
                        <td className="whitespace-nowrap py-3 pr-3 text-[#756F66]">
                          {getOrderDate(order).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })}
                        </td>
                        <td className="py-3 pr-3">
                          <Badge tone={meta.tone}>{status}</Badge>
                        </td>
                        <td className="whitespace-nowrap py-3 pr-3 text-right font-semibold text-[#171512]">
                          {formatMoney(order.total)}
                        </td>
                        <td className="py-3 text-right">
                          <Button
                            type="button"
                            aria-label={`Open order ${order.id}`}
                            onClick={() => onNavigate?.("orders")}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E6E1D8] text-[#171512] transition-colors hover:border-[#171512] hover:bg-[#F7F5F2]"
                            btnText={<FiChevronRight className="h-3.5 w-3.5" />}
                          />
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                icon={FiShoppingBag}
                title="No orders yet"
                description="New storefront orders will appear here the moment they are placed."
              />
            </div>
          )}
        </Card>
      </div>

      <Card className="min-w-0 p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
              Signal log
            </p>
            <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Activity feed</h2>
          </div>
          <Button
            type="button"
            onClick={handleLogActivity}
            className={buttonStyles.ghost}
            btnText={
              <>
                <FiClock className="h-3.5 w-3.5" />
                Log pulse
              </>
            }
          />
        </div>

        {activities.length ? (
          <div className="mt-5 grid grid-cols-1 gap-x-6 gap-y-5 sm:grid-cols-2 xl:grid-cols-3">
            {activities.slice(0, 6).map((activity) => (
              <div key={activity.id} className="flex min-w-0 gap-3">
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#C32929]" />
                <div className="min-w-0 flex-1 border-b border-[#F0ECE5] pb-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-x-2 gap-y-0.5">
                    <p className="text-xs font-semibold text-[#171512]">{activity.action}</p>
                    <span className="whitespace-nowrap text-[10px] text-[#A29B91]">
                      {relativeTime(activity.time)}
                    </span>
                  </div>
                  <p className="mt-1 break-words text-xs leading-relaxed text-[#756F66]">
                    {activity.detail}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="mt-5">
            <EmptyState
              icon={FiActivity}
              title="No activity yet"
              description="Admin actions and storefront events will be recorded here."
            />
          </div>
        )}
      </Card>
    </div>
  );
};

export default DashboardOverview;
