import React, { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { FiCheck, FiCopy } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import { useShop } from "../../context/ShopContext";

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const ReceivedOrder = () => {
  const { orders, findOrder } = useShop();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [copied, setCopied] = useState(false);
  const order = location.state?.order || findOrder(searchParams.get("orderId")) || orders[0];
  const shippingAddress = order?.shippingAddress || {};
  const address = [shippingAddress.street, shippingAddress.city, shippingAddress.postalCode, shippingAddress.country]
    .filter(Boolean)
    .join(", ");

  useEffect(() => {
    if (!copied) return undefined;
    const timeout = window.setTimeout(() => setCopied(false), 1500);
    return () => window.clearTimeout(timeout);
  }, [copied]);

  const copyOrderId = async () => {
    if (!order?.id) return;
    try {
      await navigator.clipboard.writeText(order.id);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-7 sm:py-10">
        <Container>
          <div className="grid min-w-0 grid-cols-3 gap-2 sm:gap-4">
            {[
              ["01. Bag", "01. Shopping bag"],
              ["02. Shipping", "02. Shipping & checkout"],
              ["03. Confirm", "03. Order confirmation"],
            ].map(([shortLabel, fullLabel], index) => (
              <div
                key={fullLabel}
                className={`min-w-0 border-b-2 pb-2 text-[8px] font-medium uppercase leading-relaxed tracking-[0.08em] sm:text-[11px] sm:tracking-[0.16em] ${index === 2 ? "border-[#C32929] text-[#171512]" : "border-[#171512] text-[#171512]"}`}
              >
                <span className="sm:hidden">{shortLabel}</span>
                <span className="hidden sm:inline">{fullLabel}</span>
              </div>
            ))}
          </div>
          <div className="mt-6 text-center">
            <span className="mx-auto flex h-11 w-11 items-center justify-center rounded-full bg-[#171512] text-white"><FiCheck aria-hidden="true" /></span>
            <p className="mt-3 text-[10px] font-medium uppercase tracking-[0.22em] text-[#C32929]">UOMO Atelier</p>
            <h1 className="mt-1 text-2xl font-medium tracking-tight sm:text-3xl">Order received</h1>
            <p className="mt-2 text-xs text-[#756F66]">Thank you. Your selection is now being prepared with care.</p>
          </div>
        </Container>
      </header>

      <Container className="max-w-4xl py-8 sm:py-12">
        {order ? (
          <>
            <section className="rounded-2xl border border-[#E6E1D8] bg-white p-5 sm:p-8">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#E8E4DD] pb-5">
                <div className="min-w-0">
                  <p className="text-[10px] uppercase tracking-[0.18em] text-[#756F66]">Your order reference</p>
                  <p className="mt-1 break-all text-lg font-semibold tracking-[0.08em] sm:text-xl">{order.id}</p>
                </div>
                <Button
                  btnText={copied ? <><FiCheck aria-hidden="true" /> Copied</> : <><FiCopy aria-hidden="true" /> Copy ID</>}
                  onClick={copyOrderId}
                  className="inline-flex shrink-0 items-center gap-2 rounded-full border border-[#DCD7CF] px-3.5 py-2 text-[10px] font-medium uppercase tracking-[0.12em] transition-colors hover:border-[#171512]"
                />
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 text-xs sm:grid-cols-3">
                <div><p className="text-[10px] uppercase tracking-[0.14em] text-[#756F66]">Order date</p><p className="mt-1 font-medium">{new Date(order.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })}</p></div>
                <div><p className="text-[10px] uppercase tracking-[0.14em] text-[#756F66]">Delivering to</p><p className="mt-1 break-words font-medium">{address || order.fullName || "Address on file"}</p></div>
                <div><p className="text-[10px] uppercase tracking-[0.14em] text-[#756F66]">Payment</p><p className="mt-1 font-medium">{order.paymentMethod || "—"}</p></div>
              </div>
            </section>

            <section className="mt-5 rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] p-5 sm:p-8">
              <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">Order details</h2>
              <div className="mt-4 divide-y divide-[#E6E1D8] border-y border-[#E6E1D8]">
                {(order.items || []).map((item) => (
                  <div key={`${item.id}-${item.size}-${item.color}`} className="flex min-w-0 items-center gap-3 py-3">
                    <div className="flex h-14 w-12 shrink-0 items-center justify-center rounded-lg bg-white p-1.5">
                      {item.image && <Image imgSrc={item.image} imgAlt={item.title} className="h-full w-full object-contain" style={{ width: "100%" }} />}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="line-clamp-2 text-xs font-medium">{item.title}</p>
                      <p className="mt-1 text-[10px] text-[#756F66]">Qty {item.quantity}{item.size ? ` · ${item.size}` : ""}{item.color ? ` · ${item.color}` : ""}</p>
                    </div>
                    <p className="shrink-0 text-xs font-medium">{money(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 w-full max-w-xs space-y-2 text-xs sm:ml-auto">
                <div className="flex justify-between gap-4"><span className="text-[#756F66]">Subtotal</span><span>{money(order.subtotal)}</span></div>
                {order.coupon && <div className="flex justify-between gap-4 text-[#C32929]"><span>Offer · {order.coupon}</span><span>−{money(order.discount)}</span></div>}
                <div className="flex justify-between gap-4"><span className="text-[#756F66]">{order.shipping || "Delivery"}</span><span>{Number(order.shippingCost) ? money(order.shippingCost) : "Complimentary"}</span></div>
                <div className="flex justify-between gap-4 border-t border-[#E6E1D8] pt-3 text-sm font-semibold"><span>Order total</span><span>{money(order.total)}</span></div>
              </div>
            </section>

            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <Link to={`/tracking?orderId=${encodeURIComponent(order.id)}&email=${encodeURIComponent(order.email || "")}`} className="inline-flex items-center justify-center rounded-full bg-[#171512] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#C32929]">
                Track this order
              </Link>
              <Link to="/shop" className="inline-flex items-center justify-center rounded-full border border-[#DCD7CF] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171512] transition-colors hover:border-[#171512]">
                Continue exploring
              </Link>
            </div>
          </>
        ) : (
          <div className="rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-12 text-center">
            <p className="text-xs text-[#756F66]">No recent order is available in this browser.</p>
            <Link to="/shop" className="mt-5 inline-flex rounded-full bg-[#171512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white">Explore the archive</Link>
          </div>
        )}
      </Container>
    </main>
  );
};

export default ReceivedOrder;
