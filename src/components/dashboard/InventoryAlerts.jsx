import { useEffect, useMemo, useState } from "react";
import {
  FiAlertTriangle,
  FiCheck,
  FiCheckCircle,
  FiCreditCard,
  FiPackage,
  FiPlus,
  FiSearch,
  FiXCircle,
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
} from "./DashboardUi";
import {
  appendActivity,
  formatMoney,
  getProductImage,
} from "./dashboardUtils";

const LOW_STOCK_THRESHOLD = 5;

const InventoryAlerts = ({ onNavigate }) => {
  const { products, adminUpdateProduct } = useShop();
  const [search, setSearch] = useState("");
  const [alertFilter, setAlertFilter] = useState("all");
  const [restockTarget, setRestockTarget] = useState(null);
  const [restockAmount, setRestockAmount] = useState("15");
  const [restockError, setRestockError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(""), 3200);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const alerts = useMemo(
    () =>
      products
        .filter((product) => Number(product.stock) <= LOW_STOCK_THRESHOLD)
        .sort((a, b) => Number(a.stock) - Number(b.stock)),
    [products],
  );

  const outOfStockCount = alerts.filter((product) => Number(product.stock) <= 0).length;
  const lowStockCount = alerts.filter((product) => {
    const stock = Number(product.stock) || 0;
    return stock > 0 && stock <= LOW_STOCK_THRESHOLD;
  }).length;

  const filteredAlerts = useMemo(() => {
    const needle = search.trim().toLowerCase();
    return alerts.filter((product) => {
      const stock = Number(product.stock) || 0;
      const matchesFilter =
        alertFilter === "all" ||
        (alertFilter === "out" && stock <= 0) ||
        (alertFilter === "low" && stock > 0);
      const matchesSearch = needle
        ? [product.title, product.category, product.brand, product.slug]
            .filter(Boolean)
            .some((field) => String(field).toLowerCase().includes(needle))
        : true;
      return matchesFilter && matchesSearch;
    });
  }, [alerts, search, alertFilter]);

  const unitsOnHand = useMemo(
    () => products.reduce((sum, product) => sum + (Number(product.stock) || 0), 0),
    [products],
  );
  const inventoryValue = useMemo(
    () =>
      products.reduce(
        (sum, product) =>
          sum +
          (Number(product.stock) || 0) *
            (Number(product.offerPrice ?? product.price) || 0),
        0,
      ),
    [products],
  );

  const restockProduct = (product, amount) => {
    const current = products.find((entry) => String(entry.id) === String(product.id)) || product;
    const nextStock = Math.max(0, Math.floor(Number(current.stock) || 0) + amount);
    adminUpdateProduct(current.id, { stock: nextStock });
    appendActivity(
      "Inventory restocked",
      `${current.title} +${amount} units (now ${nextStock} on hand)`,
    );
    setNotice(`${current.title} restocked with +${amount} units.`);
  };

  const openRestock = (product) => {
    setRestockTarget(product);
    setRestockAmount("15");
    setRestockError("");
  };

  const closeRestock = () => {
    setRestockTarget(null);
    setRestockError("");
  };

  const handleCustomRestock = (event) => {
    event.preventDefault();
    if (!restockTarget) return;
    const amount = Number(restockAmount);
    if (!Number.isFinite(amount) || amount < 1 || Math.floor(amount) !== amount) {
      setRestockError("Enter a whole number of units greater than zero.");
      return;
    }
    restockProduct(restockTarget, amount);
    closeRestock();
  };

  const currentRestockStock = restockTarget
    ? Number(
        products.find((entry) => String(entry.id) === String(restockTarget.id))?.stock ??
          restockTarget.stock,
      ) || 0
    : 0;

  return (
    <div className="space-y-5 sm:space-y-6">
      <PageHeader
        eyebrow="Stockroom"
        title="Inventory Alerts"
        description={`Pieces at or below ${LOW_STOCK_THRESHOLD} units surface here so you can replenish before they sell through.`}
        actions={
          <>
            <Badge tone={alerts.length ? "warning" : "success"} className="h-8 px-3">
              {alerts.length ? `${alerts.length} alerts` : "All healthy"}
            </Badge>
            <Button
              type="button"
              onClick={() => onNavigate?.("products")}
              className={buttonStyles.secondary}
              btnText="Open catalog"
            />
          </>
        }
      />

      {notice ? (
        <div
          role="status"
          className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-3 text-xs font-medium text-emerald-800"
        >
          <FiCheck className="h-4 w-4 shrink-0" />
          <span className="break-words">{notice}</span>
        </div>
      ) : null}

      <div className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2 sm:gap-4 xl:grid-cols-4">
        <Card className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#756F66]">
                Low stock alerts
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#171512]">
                {alerts.length}
              </p>
              <p className="mt-1 text-[11px] text-[#756F66]">
                {lowStockCount} low · {outOfStockCount} out
              </p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
              <FiAlertTriangle className="h-[18px] w-[18px]" />
            </span>
          </div>
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#756F66]">
                Stockout risk
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#171512]">
                {outOfStockCount}
              </p>
              <p className="mt-1 text-[11px] text-[#756F66]">pieces unavailable</p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-red-50 text-red-600">
              <FiXCircle className="h-[18px] w-[18px]" />
            </span>
          </div>
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#756F66]">
                Units on hand
              </p>
              <p className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-[#171512]">
                {unitsOnHand.toLocaleString("en-US")}
              </p>
              <p className="mt-1 text-[11px] text-[#756F66]">across the archive</p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F2] text-[#171512]">
              <FiPackage className="h-[18px] w-[18px]" />
            </span>
          </div>
        </Card>
        <Card className="p-4 sm:p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#756F66]">
                Inventory value
              </p>
              <p className="mt-2 truncate text-2xl font-semibold tracking-[-0.04em] text-[#171512]">
                {formatMoney(Math.round(inventoryValue))}
              </p>
              <p className="mt-1 text-[11px] text-[#756F66]">at selling price</p>
            </div>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#F7F5F2] text-[#171512]">
              <FiCreditCard className="h-[18px] w-[18px]" />
            </span>
          </div>
        </Card>
      </div>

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
              aria-label="Search inventory alerts"
              placeholder="Search low-stock pieces..."
              onChange={(event) => setSearch(event.target.value)}
              className={`${inputClass} pl-9`}
            />
          </div>

          <div className="-mx-1 mt-3 flex gap-2 overflow-x-auto px-1 pb-1">
            {[
              { key: "all", label: "All alerts", count: alerts.length },
              { key: "out", label: "Out of stock", count: outOfStockCount },
              { key: "low", label: "Low stock", count: lowStockCount },
            ].map((tab) => {
              const isActive = alertFilter === tab.key;
              return (
                <Button
                  key={tab.key}
                  type="button"
                  onClick={() => setAlertFilter(tab.key)}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border px-3 text-[10px] font-semibold uppercase tracking-[0.12em] transition-colors ${
                    isActive
                      ? "border-[#171512] bg-[#171512] text-white"
                      : "border-[#E6E1D8] bg-white text-[#756F66] hover:border-[#171512] hover:text-[#171512]"
                  }`}
                  btnText={
                    <>
                      {tab.label}
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[9px] leading-none ${
                          isActive ? "bg-white/15 text-white" : "bg-[#F7F5F2] text-[#756F66]"
                        }`}
                      >
                        {tab.count}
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
                <th className="py-3 pl-4 pr-4 font-semibold">Product</th>
                <th className="py-3 pr-4 font-semibold">Status</th>
                <th className="py-3 pr-4 font-semibold">On hand</th>
                <th className="py-3 pr-4 font-semibold">Stock value</th>
                <th className="py-3 pr-4 text-right font-semibold">Quick restock</th>
              </tr>
            </thead>
            <tbody>
              {filteredAlerts.length ? (
                filteredAlerts.map((product) => {
                  const stock = Number(product.stock) || 0;
                  const price = Number(product.offerPrice ?? product.price) || 0;
                  return (
                    <tr
                      key={product.id}
                      className="border-b border-[#F0ECE5] text-xs transition-colors last:border-b-0 hover:bg-[#F7F5F2]/50"
                    >
                      <td className="max-w-[320px] py-3 pl-4 pr-4">
                        <div className="flex min-w-0 items-center gap-3">
                          <ProductThumb
                            src={getProductImage(product)}
                            fallbackSrc={product.images?.[1] || product.thumbnail}
                            alt={product.title}
                            className="h-12 w-12"
                          />
                          <div className="min-w-0">
                            <p className="truncate text-[13px] font-semibold text-[#171512]">
                              {product.title}
                            </p>
                            <p className="mt-0.5 truncate text-[11px] text-[#756F66]">
                              {product.category || "Archive"} · {product.brand || "UOMO"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4">
                        {stock <= 0 ? (
                          <Badge tone="danger">Out of stock</Badge>
                        ) : (
                          <Badge tone="warning">Low stock</Badge>
                        )}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4">
                        <span className="text-sm font-semibold text-[#171512]">{stock}</span>
                        <span className="ml-1 text-[10px] text-[#756F66]">units</span>
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 font-medium text-[#171512]">
                        {formatMoney(stock * price)}
                      </td>
                      <td className="whitespace-nowrap py-3 pr-4 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Button
                            type="button"
                            aria-label={`Add 10 units to ${product.title}`}
                            onClick={() => restockProduct(product, 10)}
                            className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#E6E1D8] bg-white px-2.5 text-[10px] font-semibold text-[#171512] transition-colors hover:border-[#171512] hover:bg-[#F7F5F2]"
                            btnText={
                              <>
                                <FiPlus className="h-3 w-3" />
                                10
                              </>
                            }
                          />
                          <Button
                            type="button"
                            aria-label={`Add 25 units to ${product.title}`}
                            onClick={() => restockProduct(product, 25)}
                            className="inline-flex h-8 items-center justify-center gap-1 rounded-lg border border-[#E6E1D8] bg-white px-2.5 text-[10px] font-semibold text-[#171512] transition-colors hover:border-[#171512] hover:bg-[#F7F5F2]"
                            btnText={
                              <>
                                <FiPlus className="h-3 w-3" />
                                25
                              </>
                            }
                          />
                          <Button
                            type="button"
                            aria-label={`Custom restock for ${product.title}`}
                            onClick={() => openRestock(product)}
                            className="inline-flex h-8 items-center justify-center rounded-lg bg-[#171512] px-3 text-[10px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#C32929]"
                            btnText="Custom"
                          />
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={5} className="px-4 py-8">
                    <EmptyState
                      icon={alerts.length ? FiAlertTriangle : FiCheckCircle}
                      title={
                        alerts.length
                          ? "No alerts match"
                          : "Inventory looks healthy"
                      }
                      description={
                        alerts.length
                          ? "Try a different search term or reset the alert filter."
                          : `No pieces are at or below ${LOW_STOCK_THRESHOLD} units. Restock alerts appear here automatically.`
                      }
                      action={
                        alerts.length ? (
                          <Button
                            type="button"
                            onClick={() => {
                              setSearch("");
                              setAlertFilter("all");
                            }}
                            className={buttonStyles.secondary}
                            btnText="Reset filters"
                          />
                        ) : (
                          <Button
                            type="button"
                            onClick={() => onNavigate?.("products")}
                            className={buttonStyles.secondary}
                            btnText="Open catalog"
                          />
                        )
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
        open={Boolean(restockTarget)}
        onClose={closeRestock}
        title="Custom restock"
        subtitle={restockTarget ? restockTarget.title : ""}
        widthClass="sm:max-w-md"
      >
        {restockTarget ? (
          <form onSubmit={handleCustomRestock} noValidate className="flex min-w-0 flex-col gap-5">
            <div className="flex min-w-0 items-center gap-3 rounded-2xl border border-[#E6E1D8] bg-[#F7F5F2]/60 p-3">
              <ProductThumb
                src={getProductImage(restockTarget)}
                fallbackSrc={restockTarget.images?.[1] || restockTarget.thumbnail}
                alt={restockTarget.title}
                className="h-16 w-16"
              />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-[#171512]">
                  {restockTarget.title}
                </p>
                <p className="mt-0.5 truncate text-[11px] text-[#756F66]">
                  {restockTarget.category || "Archive"} · {restockTarget.brand || "UOMO"}
                </p>
                <p className="mt-1 text-[11px] font-medium text-[#171512]">
                  {currentRestockStock} units on hand
                </p>
              </div>
            </div>

            <div className="min-w-0">
              <label htmlFor="restock-amount" className={labelClass}>
                Units to add
              </label>
              <input
                id="restock-amount"
                type="number"
                min="1"
                step="1"
                value={restockAmount}
                aria-invalid={Boolean(restockError)}
                onChange={(event) => {
                  setRestockAmount(event.target.value);
                  if (restockError) setRestockError("");
                }}
                className={inputClass}
              />
              {restockError ? (
                <p className="mt-1 text-[11px] text-[#C32929]">{restockError}</p>
              ) : null}
              <div className="mt-2.5 flex flex-wrap gap-2">
                {[10, 25, 50].map((preset) => (
                  <Button
                    key={preset}
                    type="button"
                    onClick={() => {
                      setRestockAmount(String(preset));
                      if (restockError) setRestockError("");
                    }}
                    className={`inline-flex h-8 items-center justify-center rounded-lg border px-3 text-[10px] font-semibold transition-colors ${
                      restockAmount === String(preset)
                        ? "border-[#171512] bg-[#171512] text-white"
                        : "border-[#E6E1D8] bg-white text-[#171512] hover:border-[#171512]"
                    }`}
                    btnText={`+${preset} units`}
                  />
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[#E6E1D8] px-3.5 py-3 text-xs text-[#756F66]">
              New stock level after restock:{" "}
              <span className="font-semibold text-[#171512]">
                {currentRestockStock +
                  Math.max(0, Math.floor(Number(restockAmount) || 0))}{" "}
                units
              </span>
            </div>

            <div className="flex flex-col-reverse gap-2 border-t border-[#E6E1D8] pt-4 min-[420px]:flex-row min-[420px]:justify-end">
              <Button
                type="button"
                onClick={closeRestock}
                className={`${buttonStyles.secondary} w-full min-[420px]:w-auto`}
                btnText="Cancel"
              />
              <Button
                type="submit"
                className={`${buttonStyles.primary} w-full min-[420px]:w-auto`}
                btnText="Add stock"
              />
            </div>
          </form>
        ) : null}
      </Drawer>
    </div>
  );
};

export default InventoryAlerts;
