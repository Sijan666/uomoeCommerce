import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiHeart, FiMinus, FiPlus, FiTrash2 } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import { useShop } from "../../context/ShopContext";

const getDeliveryOptions = (subtotal) => [
  {
    label: "Standard Atelier Delivery",
    note: subtotal >= 150 ? "Complimentary" : "$10.00",
  },
  {
    label: "Global Express Courier",
    note: subtotal >= 250 ? "Complimentary" : "$15.00",
  },
  { label: "Private Same-Day Concierge", note: "$25.00" },
];

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const Progress = ({ active }) => (
  <div className="grid min-w-0 grid-cols-3 gap-2 sm:gap-4">
    {[
      ["01. Bag", "01. Shopping bag"],
      ["02. Shipping", "02. Shipping & checkout"],
      ["03. Confirm", "03. Order confirmation"],
    ].map(([shortLabel, fullLabel], index) => (
      <div
        key={fullLabel}
        className={`min-w-0 border-b-2 pb-2 text-[8px] font-medium uppercase leading-relaxed tracking-[0.08em] sm:text-[11px] sm:tracking-[0.16em] ${
          index + 1 === active
            ? "border-[#C32929] text-[#171512]"
            : "border-[#E6E1D8] text-[#9A948B]"
        }`}
      >
        <span className="sm:hidden">{shortLabel}</span>
        <span className="hidden sm:inline">{fullLabel}</span>
      </div>
    ))}
  </div>
);

const Cart = () => {
  const {
    cart,
    changeQuantity,
    removeFromCart,
    applyCoupon,
    coupon,
    subtotal,
    discount,
    shipping,
    setShipping,
    shippingCost,
    total,
    wishlist,
    toggleWishlist,
  } = useShop();
  const [code, setCode] = useState(coupon || "");
  const [couponMessage, setCouponMessage] = useState("");
  const shippingProgress = Math.min(100, (subtotal / 150) * 100);
  const remainingForShipping = Math.max(0, 150 - subtotal);

  const moveToWishlist = (item) => {
    if (!wishlist.includes(item.id)) toggleWishlist(item.id);
    removeFromCart(item.id, item.size, item.color);
  };

  const handleCoupon = (event) => {
    event.preventDefault();
    const success = applyCoupon(code);
    setCouponMessage(success ? `${code.trim().toUpperCase()} applied to your order.` : "Enter UOMO15 or UOMO20 to apply a private offer.");
  };

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-7 sm:py-10">
        <Container>
          <Progress active={1} />
          <div className="mt-5 max-w-2xl">
            <p className="text-xs text-[#756F66]">
              {remainingForShipping > 0
                ? `Add ${money(remainingForShipping)} more for complimentary express delivery.`
                : "✓ Your order qualifies for complimentary global express delivery."}
            </p>
            <div
              className="mt-2 h-1.5 overflow-hidden rounded-full bg-[#E6E1D8]"
              role="progressbar"
              aria-label="Complimentary express delivery progress"
              aria-valuemin={0}
              aria-valuemax={150}
              aria-valuenow={Math.min(subtotal, 150)}
            >
              <div className="h-full bg-[#171512]" style={{ width: `${shippingProgress}%` }} />
            </div>
          </div>
        </Container>
      </header>

      <Container className="grid min-w-0 grid-cols-1 items-start gap-8 py-8 sm:py-10 lg:grid-cols-12">
        <section className="min-w-0 lg:col-span-8">
          <div className="mb-5 flex min-w-0 flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">Your selection</p>
              <h1 className="mt-1 text-2xl font-medium tracking-tight sm:text-3xl">Shopping bag</h1>
            </div>
            <span className="text-xs text-[#756F66]">{cart.reduce((count, item) => count + item.quantity, 0)} pieces</span>
          </div>

          {cart.length ? (
            <div className="divide-y divide-[#EAEAEA] overflow-hidden rounded-2xl border border-[#EAEAEA] bg-white">
              {cart.map((item) => (
                <article key={`${item.id}-${item.size}-${item.color}`} className="flex min-w-0 flex-col gap-4 p-4 sm:flex-row sm:items-center sm:gap-5 sm:p-5">
                  <Link to={`/product/${item.slug}`} className="flex h-28 w-24 shrink-0 items-center justify-center rounded-xl bg-[#F3F1ED] p-3 sm:h-32 sm:w-28">
                    {item.image && <Image imgSrc={item.image} imgAlt={item.title} className="h-full w-full object-contain mix-blend-multiply" style={{ width: "100%" }} />}
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-3 sm:min-h-28">
                    <div className="flex min-w-0 items-start justify-between gap-3">
                      <div className="min-w-0">
                        <Link to={`/product/${item.slug}`} className="line-clamp-2 text-sm font-medium text-[#171512] hover:text-[#C32929]">
                          {item.title}
                        </Link>
                        <div className="mt-2 flex flex-wrap gap-1.5 text-[10px] uppercase tracking-[0.1em] text-[#756F66]">
                          {item.size && <span className="rounded-full bg-[#F7F5F2] px-2.5 py-1">Size · {item.size}</span>}
                          {item.color && <span className="rounded-full bg-[#F7F5F2] px-2.5 py-1">Finish · {item.color}</span>}
                        </div>
                      </div>
                      <Button
                        btnText={<FiTrash2 aria-hidden="true" className="h-4 w-4" />}
                        aria-label={`Remove ${item.title} from bag`}
                        onClick={() => removeFromCart(item.id, item.size, item.color)}
                        className="shrink-0 p-1 text-[#756F66] transition-colors hover:text-[#C32929]"
                      />
                    </div>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center rounded-full border border-[#DCD7CF] px-1.5">
                        <Button btnText={<FiMinus aria-hidden="true" />} aria-label="Decrease quantity" onClick={() => changeQuantity(item.id, -1, item.size, item.color)} className="flex h-8 w-8 items-center justify-center text-[#57524B]" />
                        <span className="w-6 text-center text-xs tabular-nums">{item.quantity}</span>
                        <Button btnText={<FiPlus aria-hidden="true" />} aria-label="Increase quantity" onClick={() => changeQuantity(item.id, 1, item.size, item.color)} className="flex h-8 w-8 items-center justify-center text-[#57524B]" />
                      </div>
                      <p className="text-sm font-semibold">{money(item.price * item.quantity)}</p>
                    </div>
                    <Button
                      btnText={<><FiHeart aria-hidden="true" /> Move to wishlist</>}
                      onClick={() => moveToWishlist(item)}
                      className="inline-flex items-center gap-1.5 self-start text-[10px] font-medium uppercase tracking-[0.13em] text-[#756F66] transition-colors hover:text-[#C32929]"
                    />
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-12 text-center sm:py-16">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">A considered collection</p>
              <h2 className="mt-2 text-xl font-medium">Your shopping bag is empty</h2>
              <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[#756F66]">Explore the archive and discover pieces selected for everyday permanence.</p>
              <Link to="/shop" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#171512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#C32929]">
                Continue exploring <FiArrowRight aria-hidden="true" />
              </Link>
            </div>
          )}
        </section>

        <aside className="min-w-0 space-y-5 rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] p-5 sm:p-6 lg:sticky lg:top-6 lg:col-span-4">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xs font-semibold uppercase tracking-[0.16em]">Order summary</h2>
            {coupon && (
              <Button btnText="Remove offer" onClick={() => { applyCoupon(""); setCouponMessage(""); }} className="text-[10px] text-[#C32929] underline underline-offset-2" />
            )}
          </div>

          <form onSubmit={handleCoupon} className="flex min-w-0 gap-2">
            <input value={code} onChange={(event) => setCode(event.target.value)} aria-label="Promo code" placeholder="Promo code" className="min-w-0 flex-1 rounded-full border border-[#DCD7CF] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#171512]" />
            <Button type="submit" btnText="Apply" className="shrink-0 rounded-full border border-[#171512] px-4 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em]" />
          </form>
          {couponMessage && <p role="status" className={`text-[11px] ${coupon ? "text-[#756F66]" : "text-[#C32929]"}`}>{couponMessage}</p>}
          {coupon && <p className="inline-flex rounded-full bg-white px-3 py-1 text-[10px] font-medium uppercase tracking-[0.12em] text-[#C32929]">{coupon} applied</p>}

          <fieldset className="space-y-2 border-t border-[#E6E1D8] pt-4">
            <legend className="mb-2 text-[10px] font-semibold uppercase tracking-[0.16em]">Delivery method</legend>
            {getDeliveryOptions(subtotal).map((option) => (
              <label key={option.label} className="flex min-w-0 cursor-pointer items-center gap-2.5 text-xs">
                <input type="radio" name="delivery" checked={shipping === option.label} onChange={() => setShipping(option.label)} className="accent-[#171512]" />
                <span className="min-w-0 flex-1">{option.label}</span>
                <span className="shrink-0 text-[#756F66]">{option.note}</span>
              </label>
            ))}
          </fieldset>

          <div className="space-y-3 border-t border-[#E6E1D8] pt-4 text-xs">
            <div className="flex justify-between gap-3"><span className="text-[#756F66]">Subtotal</span><span>{money(subtotal)}</span></div>
            {coupon && <div className="flex justify-between gap-3 text-[#C32929]"><span>Promo savings · {coupon}</span><span>−{money(discount)}</span></div>}
            <div className="flex justify-between gap-3"><span className="text-[#756F66]">Delivery</span><span>{shippingCost ? money(shippingCost) : "Complimentary"}</span></div>
            <div className="flex justify-between gap-3 border-t border-[#E6E1D8] pt-3 text-sm font-semibold"><span>Estimated total</span><span>{money(total)}</span></div>
          </div>

          {cart.length > 0 ? (
            <Link to="/checkout" className="flex w-full items-center justify-center rounded-full bg-[#171512] px-4 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#C32929]">
              Proceed to checkout <FiArrowRight aria-hidden="true" className="ml-2" />
            </Link>
          ) : (
            <Link to="/shop" className="flex w-full items-center justify-center rounded-full border border-[#171512] px-4 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#171512]">Continue shopping</Link>
          )}
        </aside>
      </Container>
    </main>
  );
};

export default Cart;
