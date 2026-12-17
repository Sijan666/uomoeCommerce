import React, { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { FiCheck, FiPackage, FiSearch } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import { useShop } from "../../context/ShopContext";

const stages = [
  "Order confirmed",
  "Atelier quality inspection",
  "Express courier dispatched",
  "Delivered",
];

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const Tracking = () => {
  const { orders, findOrder } = useShop();
  const [searchParams] = useSearchParams();
  const [orderId, setOrderId] = useState(searchParams.get("orderId") || "");
  const [email, setEmail] = useState(searchParams.get("email") || "");
  const [result, setResult] = useState(null);
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    const id = searchParams.get("orderId");
    const address = searchParams.get("email");
    if (!id || !address) return;
    const order = findOrder(id);
    if (order && order.email?.toLowerCase() === address.toLowerCase()) {
      setResult(order);
      setSearched(true);
    }
  }, [findOrder, searchParams]);

  const showOrder = (order) => {
    setOrderId(order.id);
    setEmail(order.email || "");
    setResult(order);
    setSearched(true);
  };

  const submitLookup = (event) => {
    event.preventDefault();
    const order = findOrder(orderId);
    const matchesEmail = order?.email?.trim().toLowerCase() === email.trim().toLowerCase();
    setResult(order && matchesEmail ? order : null);
    setSearched(true);
  };

  const status = String(result?.status || "Order Confirmed").toLowerCase();
  const activeStage = status.includes("deliver")
    ? 4
    : status.includes("dispatch") || status.includes("courier")
      ? 3
      : status.includes("inspection") || status.includes("atelier")
        ? 2
        : 1;
  const address = result?.shippingAddress || {};
  const addressText = [address.street, address.city, address.postalCode, address.country]
    .filter(Boolean)
    .join(", ");

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-8 sm:py-12">
        <Container>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C32929]">UOMO client service</p>
          <h1 className="mt-1.5 text-2xl font-medium tracking-tight sm:text-3xl">Order tracking</h1>
          <p className="mt-2 max-w-lg text-xs leading-relaxed text-[#756F66]">Follow your order from confirmation through atelier inspection and final delivery.</p>
        </Container>
      </header>

      <Container className="grid min-w-0 grid-cols-1 items-start gap-6 py-8 sm:py-10 lg:grid-cols-12">
        <section className="min-w-0 rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-7 lg:col-span-5">
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">Find an order</h2>
          <form onSubmit={submitLookup} className="mt-4 space-y-3">
            <label className="block text-[10px] uppercase tracking-[0.12em] text-[#756F66]">
              Order ID
              <input required value={orderId} onChange={(event) => setOrderId(event.target.value)} placeholder="UOMO-XXXXXX" className="mt-1.5 w-full min-w-0 rounded-xl border border-[#DCD7CF] px-3.5 py-3 text-xs uppercase outline-none focus:border-[#171512]" />
            </label>
            <label className="block text-[10px] uppercase tracking-[0.12em] text-[#756F66]">
              Checkout email
              <input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" className="mt-1.5 w-full min-w-0 rounded-xl border border-[#DCD7CF] px-3.5 py-3 text-xs outline-none focus:border-[#171512]" />
            </label>
            <Button type="submit" btnText={<><FiSearch aria-hidden="true" /> Find order</>} className="flex w-full items-center justify-center gap-2 rounded-full bg-[#171512] py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#C32929]" />
          </form>
          {searched && !result && <p role="alert" className="mt-4 text-xs text-[#C32929]">No order matched those details. Check the order ID and checkout email.</p>}

          {orders.length > 0 && (
            <div className="mt-6 border-t border-[#E8E4DD] pt-5">
              <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#756F66]">Recent orders</h3>
              <div className="mt-3 space-y-2">
                {orders.slice(0, 4).map((order) => (
                  <Button
                    key={order.id}
                    btnText={<><span className="min-w-0 truncate text-left">{order.id}</span><span className="shrink-0 text-[#756F66]">{money(order.total)}</span></>}
                    onClick={() => showOrder(order)}
                    className={`flex w-full min-w-0 items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-xs transition-colors ${result?.id === order.id ? "border-[#171512] bg-[#F7F5F2]" : "border-[#E6E1D8] hover:border-[#171512]"}`}
                  />
                ))}
              </div>
            </div>
          )}
        </section>

        <section className="min-w-0 lg:col-span-7">
          {result ? (
            <div className="rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] p-5 sm:p-7">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.16em] text-[#756F66]">Tracking reference</p>
                  <h2 className="mt-1 break-all text-lg font-semibold tracking-[0.08em]">{result.id}</h2>
                </div>
                <span className="inline-flex max-w-full shrink-0 items-center gap-1.5 whitespace-normal rounded-full bg-white px-3 py-1.5 text-[10px] font-medium uppercase tracking-[0.1em]"><FiPackage aria-hidden="true" className="shrink-0" /> {result.status || "Order confirmed"}</span>
              </div>

              <ol className="mt-7 space-y-0">
                {stages.map((stage, index) => {
                  const complete = index + 1 <= activeStage;
                  return (
                    <li key={stage} className="relative flex gap-3 pb-6 last:pb-0">
                      {index < stages.length - 1 && <span className={`absolute bottom-0 left-[15px] top-8 w-px ${complete && index + 1 < activeStage ? "bg-[#171512]" : "bg-[#DCD7CF]"}`} />}
                      <span className={`z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs ${complete ? "border-[#171512] bg-[#171512] text-white" : "border-[#DCD7CF] bg-white text-[#9A948B]"}`}>
                        {complete ? <FiCheck aria-hidden="true" /> : `0${index + 1}`}
                      </span>
                      <div className="min-w-0 pt-1">
                        <h3 className={`text-xs font-medium uppercase tracking-[0.1em] ${complete ? "text-[#171512]" : "text-[#9A948B]"}`}>{stage}</h3>
                        {index === 0 && <p className="mt-1 text-[11px] text-[#756F66]">Placed {new Date(result.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</p>}
                        {index === activeStage - 1 && <p className="mt-1 text-[11px] text-[#C32929]">Current order status</p>}
                      </div>
                    </li>
                  );
                })}
              </ol>

              <div className="mt-7 border-t border-[#E6E1D8] pt-5">
                <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em]">Delivery & pieces</h3>
                {addressText && <p className="mt-2 break-words text-xs text-[#756F66]">{addressText}</p>}
                <div className="mt-3 divide-y divide-[#E6E1D8]">
                  {(result.items || []).map((item) => (
                    <div key={`${item.id}-${item.size}-${item.color}`} className="flex min-w-0 items-center gap-3 py-3">
                      <div className="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
                        {item.image && <Image imgSrc={item.image} imgAlt={item.title} className="h-full w-full object-contain" style={{ width: "100%" }} />}
                      </div>
                      <p className="min-w-0 flex-1 text-xs"><span className="font-medium">{item.title}</span><span className="text-[#756F66]"> · {item.quantity} × {money(item.price)}</span></p>
                      <p className="shrink-0 text-xs font-medium">{money(item.price * item.quantity)}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 flex justify-between gap-3 border-t border-[#E6E1D8] pt-3 text-sm font-semibold"><span>Order total</span><span>{money(result.total)}</span></div>
              </div>
            </div>
          ) : (
            <div className="flex min-h-56 flex-col items-center justify-center rounded-2xl border border-dashed border-[#DCD7CF] bg-[#FAF8F5] p-6 text-center">
              <FiPackage aria-hidden="true" className="h-6 w-6 text-[#9A948B]" />
              <p className="mt-3 max-w-sm text-xs leading-relaxed text-[#756F66]">Enter your order reference and checkout email, or select a recent order to view its fulfillment timeline.</p>
            </div>
          )}
        </section>
      </Container>
    </main>
  );
};

export default Tracking;
