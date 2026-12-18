import React, { useEffect } from "react";
import { FiMinus, FiPlus, FiX } from "react-icons/fi";
import { useNavigate } from "react-router-dom";
import Button from "./Button";
import Image from "./Image";
import { useShop } from "../context/ShopContext";

const money = (value) => `$${Number(value || 0).toFixed(2)}`;

const CartDrawer = ({ open, onClose }) => {
  const navigate = useNavigate();
  const {
    cart,
    cartCount,
    subtotal,
    coupon,
    discount,
    shippingCost,
    changeQuantity,
    removeFromCart,
  } = useShop();
  const progress = Math.min(100, (subtotal / 150) * 100);
  const remaining = Math.max(0, 150 - subtotal);

  useEffect(() => {
    if (!open) return undefined;
    const handleEscape = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleEscape);
    return () => window.removeEventListener("keydown", handleEscape);
  }, [open, onClose]);

  if (!open) return null;

  const goTo = (path) => {
    onClose();
    navigate(path);
  };

  return (
    <div
      className="fixed inset-0 z-[130] flex justify-end bg-[#171512]/50 backdrop-blur-[2px]"
      role="presentation"
      onClick={onClose}
    >
      <aside
        aria-label="Shopping bag"
        className="flex h-full min-w-0 w-full max-w-[100vw] flex-col justify-between bg-white shadow-2xl sm:max-w-[420px]"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex min-h-0 flex-1 flex-col">
          <header className="flex items-center justify-between border-b border-[#E6E1D8] bg-[#F7F5F2] px-5 py-4">
            <h2 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#171512]">
              Shopping bag ({cartCount})
            </h2>
            <Button
              btnText={<FiX aria-hidden="true" className="h-4 w-4" />}
              aria-label="Close shopping bag"
              onClick={onClose}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full border border-[#DCD7CF] bg-white p-1.5 text-[#171512]"
            />
          </header>

          <div className="border-b border-[#EAEAEA] bg-[#FAF8F5] px-5 py-3">
            <p className="text-[10px] text-[#57524B]">
              {remaining > 0
                ? `Add ${money(remaining)} more for complimentary standard delivery`
                : "✓ Complimentary standard delivery unlocked"}
            </p>
            <div className="mt-2 h-1 overflow-hidden bg-[#E6E1D8]">
              <div className="h-full bg-[#171512] transition-[width] duration-300" style={{ width: `${progress}%` }} />
            </div>
          </div>

          <div className="flex-1 divide-y divide-[#EAEAEA] overflow-y-auto px-5">
            {cart.length ? (
              cart.map((item) => (
                <article key={`${item.id}-${item.size}-${item.color}`} className="flex min-w-0 gap-3.5 py-4">
                  <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-xl bg-[#F3F1ED] p-2">
                    {item.image && <Image imgSrc={item.image} imgAlt={item.title} className="h-full w-full object-contain mix-blend-multiply" style={{ width: "100%" }} />}
                  </div>
                  <div className="flex min-w-0 flex-1 flex-col justify-between gap-2">
                    <div className="flex min-w-0 items-start justify-between gap-2">
                      <div className="min-w-0">
                        <Button btnText={item.title} onClick={() => goTo(`/product/${item.slug}`)} className="line-clamp-2 text-left text-xs font-medium text-[#171512] hover:text-[#C32929]" />
                        <div className="mt-1.5 flex flex-wrap gap-1 text-[9px] uppercase tracking-[0.1em] text-[#756F66]">
                          {item.size && <span className="rounded-full bg-[#F7F5F2] px-2 py-1">Size · {item.size}</span>}
                          {item.color && <span className="rounded-full bg-[#F7F5F2] px-2 py-1">{item.color}</span>}
                        </div>
                      </div>
                      <Button btnText="Remove" onClick={() => removeFromCart(item.id, item.size, item.color)} className="shrink-0 text-[9px] text-[#8A8A8A] underline underline-offset-2 hover:text-[#C32929]" />
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <div className="inline-flex items-center rounded-full border border-[#DCD7CF] px-1">
                        <Button btnText={<FiMinus aria-hidden="true" />} aria-label="Decrease quantity" onClick={() => changeQuantity(item.id, -1, item.size, item.color)} className="flex h-7 w-7 items-center justify-center text-[#57524B]" />
                        <span className="w-5 text-center text-[10px] tabular-nums">{item.quantity}</span>
                        <Button btnText={<FiPlus aria-hidden="true" />} aria-label="Increase quantity" onClick={() => changeQuantity(item.id, 1, item.size, item.color)} className="flex h-7 w-7 items-center justify-center text-[#57524B]" />
                      </div>
                      <p className="shrink-0 text-xs font-semibold">{money(item.price * item.quantity)}</p>
                    </div>
                    <p className="text-[10px] text-[#8A8A8A]">Unit price · {money(item.price)}</p>
                  </div>
                </article>
              ))
            ) : (
              <div className="my-8 rounded-2xl border border-[#E6E1D8] bg-[#F7F5F2] p-8 text-center">
                <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#756F66]">The archive awaits</p>
                <h3 className="mt-2 text-base font-medium">Your bag is currently empty</h3>
                <Button btnText="Explore collection" onClick={() => goTo("/shop")} className="mt-5 rounded-full bg-[#171512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#C32929]" />
              </div>
            )}
          </div>
        </div>

        {cart.length > 0 && (
          <footer className="space-y-3.5 border-t border-[#E6E1D8] bg-[#FAF8F5] p-5">
            <div className="flex justify-between gap-3 text-xs"><span className="text-[#756F66]">Subtotal</span><span>{money(subtotal)}</span></div>
            {coupon && <div className="flex justify-between gap-3 text-xs text-[#C32929]"><span>Promo savings · {coupon}</span><span>−{money(discount)}</span></div>}
            <div className="flex justify-between gap-3 text-xs"><span className="text-[#756F66]">Delivery</span><span>{shippingCost ? money(shippingCost) : "Complimentary"}</span></div>
            <div className="flex justify-between gap-3 border-t border-[#E6E1D8] pt-3 text-sm font-semibold"><span>Estimated total</span><span>{money(Math.max(0, subtotal - discount + shippingCost))}</span></div>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button btnText="View full bag" onClick={() => goTo("/cart")} className="rounded-full border border-[#171512] bg-white py-3 text-[9px] font-semibold uppercase tracking-[0.12em] text-[#171512] sm:text-[10px] sm:tracking-[0.16em]" />
              <Button btnText="Proceed to checkout" onClick={() => goTo("/checkout")} className="rounded-full bg-[#171512] py-3 text-[9px] font-semibold uppercase tracking-[0.1em] text-white transition-colors hover:bg-[#C32929] sm:text-[10px] sm:tracking-[0.14em]" />
            </div>
          </footer>
        )}
      </aside>
    </div>
  );
};

export default CartDrawer;
