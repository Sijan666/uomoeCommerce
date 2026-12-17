import { useMemo } from "react";
import { motion } from "framer-motion";
import {
  FiCreditCard,
  FiPackage,
  FiRefreshCw,
  FiShoppingBag,
  FiTrendingUp,
} from "react-icons/fi";
import { useShop } from "../../context/ShopContext";
import {
  AnimatedNumber,
  Badge,
  Card,
  EmptyState,
  PageHeader,
} from "./DashboardUi";
import {
  ORDER_STATUSES,
  formatMoney,
  formatMoneyCompact,
  getOrderItemQuantity,
  normalizeOrderStatus,
} from "./dashboardUtils";

const CHART_COLORS = ["#C32929", "#171512", "#A98F6B", "#756F66", "#D8D1C6", "#E8E1D7"];

const ORDER_STATUS_META = {
  Pending: { bar: "bg-amber-500" },
  Processing: { bar: "bg-[#C32929]" },
  Shipped: { bar: "bg-sky-500" },
  Delivered: { bar: "bg-emerald-500" },
  Cancelled: { bar: "bg-[#A8A29E]" },
};

const getOrderDate = (order) => {
  const parsed = new Date(order?.createdAt || order?.date || Date.now());
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
};

const AnalyticsView = () => {
  const { products, orders } = useShop();

  const liveOrders = useMemo(
    () => orders.filter((order) => normalizeOrderStatus(order.status) !== "Cancelled"),
    [orders],
  );

  const metrics = useMemo(() => {
    const revenue = liveOrders.reduce((sum, order) => sum + (Number(order.total) || 0), 0);
    const averageOrderValue = liveOrders.length ? revenue / liveOrders.length : 0;
    const cancelledOrders = orders.filter(
      (order) => normalizeOrderStatus(order.status) === "Cancelled",
    ).length;
    const returnRate = orders.length ? (cancelledOrders / orders.length) * 100 : 0;
    const unitsSold = liveOrders.reduce((sum, order) => sum + getOrderItemQuantity(order), 0);
    const grossSubtotal = liveOrders.reduce((sum, order) => sum + (Number(order.subtotal) || 0), 0);
    const totalDiscounts = liveOrders.reduce((sum, order) => sum + (Number(order.discount) || 0), 0);
    const discountShare = grossSubtotal ? (totalDiscounts / grossSubtotal) * 100 : 0;
    const itemsPerOrder = liveOrders.length ? unitsSold / liveOrders.length : 0;
    return {
      revenue,
      averageOrderValue,
      returnRate,
      cancelledOrders,
      unitsSold,
      discountShare,
      itemsPerOrder,
      orderCount: liveOrders.length,
    };
  }, [orders, liveOrders]);

  const kpis = useMemo(
    () => [
      {
        label: "Net revenue",
        value: Number(metrics.revenue.toFixed(2)),
        prefix: "$",
        suffix: "",
        decimals: 2,
        icon: FiTrendingUp,
        trend: metrics.orderCount ? "Live" : "No orders",
        tone: metrics.orderCount ? "success" : "neutral",
        helper: `${metrics.orderCount} confirmed order${metrics.orderCount === 1 ? "" : "s"}`,
      },
      {
        label: "Avg order value",
        value: Number(metrics.averageOrderValue.toFixed(2)),
        prefix: "$",
        suffix: "",
        decimals: 2,
        icon: FiCreditCard,
        trend: "Calculated",
        tone: "neutral",
        helper: "per confirmed order",
      },
      {
        label: "Return & refund rate",
        value: metrics.returnRate,
        prefix: "",
        suffix: "%",
        decimals: 1,
        icon: FiRefreshCw,
        trend:
          metrics.orderCount === 0
            ? "No orders"
            : metrics.returnRate <= 10
              ? "Healthy"
              : "Review",
        tone:
          metrics.orderCount === 0
            ? "neutral"
            : metrics.returnRate <= 10
              ? "success"
              : "warning",
        helper: `${metrics.cancelledOrders} cancelled order${metrics.cancelledOrders === 1 ? "" : "s"}`,
      },
      {
        label: "Units sold",
        value: metrics.unitsSold,
        prefix: "",
        suffix: "",
        decimals: 0,
        icon: FiPackage,
        trend: `${products.length} pieces`,
        tone: "neutral",
        helper: "catalog breadth",
      },
    ],
    [metrics, products.length],
  );

  const monthlyData = useMemo(() => {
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
  }, [liveOrders]);

  const periodRevenue = monthlyData.reduce((sum, item) => sum + item.value, 0);
  const monthlyPeak = Math.max(...monthlyData.map((item) => item.value), 0);
  const previousMonth = monthlyData[monthlyData.length - 2]?.value || 0;
  const latestMonth = monthlyData[monthlyData.length - 1]?.value || 0;
  const hasPriorMonth = previousMonth > 0;
  const monthGrowth = hasPriorMonth ? ((latestMonth - previousMonth) / previousMonth) * 100 : 0;
  const monthlyMax = Math.max(monthlyPeak, 1);

  const barChart = {
    width: 640,
    height: 230,
    top: 18,
    bottom: 14,
  };
  const baseline = barChart.height - barChart.bottom;
  const plotHeight = baseline - barChart.top;
  const barWidth = (barChart.width / monthlyData.length) * 0.54;
  const monthlyBars = monthlyData.map((item, index) => {
    const height =
      item.value > 0 ? Math.max(4, (item.value / monthlyMax) * plotHeight) : 0;
    const centerX = ((index + 0.5) / monthlyData.length) * barChart.width;
    return {
      ...item,
      height,
      x: centerX - barWidth / 2,
      y: baseline - height,
    };
  });
  const gridLines = [0, 0.34, 0.67, 1].map((ratio) => barChart.top + ratio * plotHeight);

  const categoryData = useMemo(() => {
    const productMap = new Map(products.map((product) => [String(product.id), product]));
    const totals = new Map();
    liveOrders.forEach((order) => {
      (Array.isArray(order.items) ? order.items : []).forEach((item) => {
        const product = productMap.get(String(item.productId ?? item.id));
        const category = product?.category || "Archive";
        const revenue = (Number(item.price) || 0) * (Number(item.quantity) || 0);
        totals.set(category, (totals.get(category) || 0) + revenue);
      });
    });
    const sorted = Array.from(totals.entries())
      .map(([name, value]) => ({ name, value }))
      .filter((entry) => entry.value > 0)
      .sort((a, b) => b.value - a.value);
    if (sorted.length <= 5) return sorted;
    const top = sorted.slice(0, 5);
    const otherValue = sorted.slice(5).reduce((sum, entry) => sum + entry.value, 0);
    return [...top, { name: "Other", value: otherValue }];
  }, [liveOrders, products]);

  const categoryTotal = categoryData.reduce((sum, entry) => sum + entry.value, 0);
  const donutRadius = 68;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const donutSlices = (() => {
    let offset = 0;
    return categoryData.map((entry, index) => {
      const rawLength = categoryTotal ? (entry.value / categoryTotal) * donutCircumference : 0;
      const visibleLength = rawLength > 3 ? rawLength - 2.5 : rawLength;
      const slice = {
        ...entry,
        color: CHART_COLORS[index % CHART_COLORS.length],
        percent: categoryTotal ? (entry.value / categoryTotal) * 100 : 0,
        dasharray: `${Math.max(visibleLength, 0)} ${donutCircumference}`,
        dashoffset: -offset,
      };
      offset += rawLength;
      return slice;
    });
  })();

  const statusBreakdown = useMemo(
    () =>
      ORDER_STATUSES.map((status) => {
        const count = orders.filter(
          (order) => normalizeOrderStatus(order.status) === status,
        ).length;
        return {
          status,
          count,
          percent: orders.length ? (count / orders.length) * 100 : 0,
        };
      }),
    [orders],
  );

  const catalogStats = useMemo(() => {
    const total = products.length;
    const active = products.filter(
      (product) => String(product?.status || "Active").toLowerCase() === "active",
    ).length;
    const lowStock = products.filter((product) => {
      const stock = Number(product?.stock) || 0;
      return stock > 0 && stock <= 5;
    }).length;
    const outOfStock = products.filter((product) => (Number(product?.stock) || 0) <= 0).length;
    return { total, active, lowStock, outOfStock };
  }, [products]);

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Intelligence"
        title="Analytics"
        description="Revenue shape, category mix, order economics and catalog signals across the UOMO archive."
        actions={
          <Badge tone="neutral" className="h-8 px-3">
            Live order data
          </Badge>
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
                  <Badge tone={kpi.tone}>{kpi.trend}</Badge>
                  <span className="truncate">{kpi.helper}</span>
                </div>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="min-w-0 p-4 sm:p-5 xl:col-span-2">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Last 6 months
              </p>
              <p className="mt-1.5 text-2xl font-semibold tracking-[-0.04em] text-[#171512] sm:text-[28px]">
                <AnimatedNumber value={Number(periodRevenue.toFixed(2))} prefix="$" decimals={2} />
              </p>
              <p className="mt-1 text-xs text-[#756F66]">Period revenue</p>
            </div>
            <Badge
              tone={!hasPriorMonth ? "neutral" : monthGrowth >= 0 ? "success" : "warning"}
            >
              {hasPriorMonth
                ? `${monthGrowth >= 0 ? "+" : ""}${monthGrowth.toFixed(1)}% MoM`
                : latestMonth > 0
                  ? "New month revenue"
                  : "No prior revenue"}
            </Badge>
          </div>

          <div className="mt-5 min-w-0">
            <svg
              viewBox={`0 0 ${barChart.width} ${barChart.height}`}
              preserveAspectRatio="none"
              className="h-[200px] w-full overflow-visible sm:h-[230px]"
              role="img"
              aria-label="Monthly revenue trend chart"
            >
              {gridLines.map((lineY) => (
                <line
                  key={lineY}
                  x1="0"
                  x2={barChart.width}
                  y1={lineY}
                  y2={lineY}
                  stroke="#EFECE6"
                  strokeDasharray="4 6"
                  strokeWidth="1"
                />
              ))}
              {monthlyBars.map((bar, index) => (
                <motion.rect
                  key={`${bar.fullLabel}-${bar.value}`}
                  x={bar.x}
                  width={barWidth}
                  rx="6"
                  fill={index === monthlyBars.length - 1 ? "#C32929" : "#171512"}
                  initial={{ height: 0, y: baseline }}
                  animate={{ height: bar.height, y: bar.y }}
                  transition={{ duration: 0.7, delay: index * 0.06, ease: "easeOut" }}
                >
                  <title>
                    {bar.fullLabel}: {formatMoney(bar.value)}
                  </title>
                </motion.rect>
              ))}
            </svg>
            <div className="mt-2 flex">
              {monthlyData.map((item) => (
                <span
                  key={item.label}
                  className="flex-1 text-center text-[10px] font-medium uppercase tracking-[0.12em] text-[#A29B91]"
                >
                  {item.label}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0ECE5] pt-3 text-[11px] text-[#756F66]">
              <span>
                Peak month · {monthlyPeak > 0 ? formatMoneyCompact(monthlyPeak) : formatMoney(0)}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#C32929]" />
                Current month
              </span>
            </div>
          </div>
        </Card>

        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Unit economics
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">
                Order economics
              </h2>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F2] text-[#171512]">
              <FiCreditCard className="h-[18px] w-[18px]" />
            </span>
          </div>

          <div className="mt-5 grid min-w-0 grid-cols-2 gap-2.5">
            <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                Avg order value
              </p>
              <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                {formatMoney(metrics.averageOrderValue)}
              </p>
            </div>
            <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                Items per order
              </p>
              <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                {metrics.itemsPerOrder.toFixed(1)}
              </p>
            </div>
            <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                Discount share
              </p>
              <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                {metrics.discountShare.toFixed(1)}%
              </p>
            </div>
            <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
              <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                Return & refund
              </p>
              <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                {metrics.returnRate.toFixed(1)}%
              </p>
            </div>
          </div>

          <div className="mt-5 space-y-3.5">
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-[#756F66]">Discount absorption</span>
                <span className="font-semibold text-[#171512]">
                  {metrics.discountShare.toFixed(1)}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F3F0EB]">
                <div
                  className="h-full rounded-full bg-[#171512]"
                  style={{ width: `${Math.min(100, metrics.discountShare)}%` }}
                />
              </div>
            </div>
            <div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className="text-[#756F66]">Return & refund pressure</span>
                <span className="font-semibold text-[#171512]">
                  {metrics.returnRate.toFixed(1)}%
                </span>
              </div>
              <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F3F0EB]">
                <div
                  className="h-full rounded-full bg-[#C32929]"
                  style={{ width: `${Math.min(100, metrics.returnRate)}%` }}
                />
              </div>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid min-w-0 grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="flex min-w-0 flex-col p-4 sm:p-5">
          <div className="min-w-0">
            <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
              Merchandising
            </p>
            <h2 className="mt-1.5 text-base font-semibold text-[#171512]">
              Category breakdown
            </h2>
          </div>

          {categoryData.length ? (
            <div className="mt-5 flex min-w-0 flex-1 flex-col">
              <div className="relative mx-auto h-44 w-44 sm:h-48 sm:w-48">
                <svg viewBox="0 0 200 200" className="h-full w-full" role="img" aria-label="Revenue by category">
                  <circle
                    cx="100"
                    cy="100"
                    r={donutRadius}
                    fill="none"
                    stroke="#F3F0EB"
                    strokeWidth="24"
                  />
                  {donutSlices.map((slice) => (
                    <motion.circle
                      key={slice.name}
                      cx="100"
                      cy="100"
                      r={donutRadius}
                      fill="none"
                      stroke={slice.color}
                      strokeWidth="24"
                      strokeDasharray={slice.dasharray}
                      strokeDashoffset={slice.dashoffset}
                      transform="rotate(-90 100 100)"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ duration: 0.6 }}
                    >
                      <title>
                        {slice.name}: {formatMoney(slice.value)} ({slice.percent.toFixed(1)}%)
                      </title>
                    </motion.circle>
                  ))}
                </svg>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-[9px] font-semibold uppercase tracking-[0.18em] text-[#A29B91]">
                    Revenue mix
                  </span>
                  <span className="mt-1 text-lg font-semibold text-[#171512]">
                    {categoryTotal > 0 ? formatMoneyCompact(categoryTotal) : formatMoney(0)}
                  </span>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                {donutSlices.map((slice) => (
                  <div key={slice.name} className="flex min-w-0 items-center gap-2.5">
                    <span
                      className="h-2.5 w-2.5 shrink-0 rounded-full"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="min-w-0 flex-1 truncate text-xs font-medium capitalize text-[#171512]">
                      {slice.name}
                    </span>
                    <span className="shrink-0 text-[11px] text-[#756F66]">
                      {slice.percent.toFixed(1)}%
                    </span>
                    <span className="w-16 shrink-0 text-right text-[11px] font-semibold text-[#171512] sm:w-20">
                      {formatMoney(slice.value)}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                icon={FiPackage}
                title="No category revenue yet"
                description="Order lines will populate the category mix as sales arrive."
              />
            </div>
          )}
        </Card>

        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Fulfilment
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Order pipeline</h2>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F2] text-[#171512]">
              <FiShoppingBag className="h-[18px] w-[18px]" />
            </span>
          </div>

          {orders.length ? (
            <div className="mt-5 space-y-4">
              {statusBreakdown.map((entry) => {
                const meta = ORDER_STATUS_META[entry.status] || ORDER_STATUS_META.Pending;
                return (
                  <div key={entry.status} className="min-w-0">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="truncate font-medium text-[#171512]">{entry.status}</span>
                      <span className="shrink-0 text-[11px] text-[#756F66]">
                        {entry.count} · {entry.percent.toFixed(1)}%
                      </span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#F3F0EB]">
                      <div
                        className={`h-full rounded-full ${meta.bar}`}
                        style={{ width: `${entry.percent}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="mt-5">
              <EmptyState
                icon={FiShoppingBag}
                title="No orders yet"
                description="Order statuses will populate this pipeline once customers check out."
              />
            </div>
          )}
        </Card>

        <Card className="min-w-0 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#756F66]">
                Merchandising
              </p>
              <h2 className="mt-1.5 text-base font-semibold text-[#171512]">Catalog health</h2>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F2] text-[#171512]">
              <FiPackage className="h-[18px] w-[18px]" />
            </span>
          </div>

          {catalogStats.total ? (
            <>
              <div className="mt-5 grid min-w-0 grid-cols-2 gap-2.5">
                <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                    Catalog products
                  </p>
                  <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                    {catalogStats.total}
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                    Active listings
                  </p>
                  <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                    {catalogStats.active}
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                    Low stock
                  </p>
                  <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                    {catalogStats.lowStock}
                  </p>
                </div>
                <div className="min-w-0 rounded-xl border border-[#E6E1D8] p-3">
                  <p className="text-[9px] font-semibold uppercase tracking-[0.16em] text-[#A29B91]">
                    Out of stock
                  </p>
                  <p className="mt-1 truncate text-lg font-semibold text-[#171512]">
                    {catalogStats.outOfStock}
                  </p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[#F0ECE5] pt-3 text-[11px] text-[#756F66]">
                <span>
                  {catalogStats.lowStock} low · {catalogStats.outOfStock} out of stock
                </span>
                <Badge
                  tone={
                    catalogStats.outOfStock
                      ? "danger"
                      : catalogStats.lowStock
                        ? "warning"
                        : "success"
                  }
                >
                  {catalogStats.outOfStock
                    ? "Restock needed"
                    : catalogStats.lowStock
                      ? "Watch stock"
                      : "Stock healthy"}
                </Badge>
              </div>
            </>
          ) : (
            <div className="mt-5">
              <EmptyState
                icon={FiPackage}
                title="No products in catalog"
                description="Catalog health signals will appear once products are available."
              />
            </div>
          )}
        </Card>
      </div>
    </div>
  );
};

export default AnalyticsView;
