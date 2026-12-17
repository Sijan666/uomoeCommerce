import React, { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiCheck,
  FiCreditCard,
  FiGift,
  FiLock,
  FiShield,
} from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import { useShop } from "../../context/ShopContext";

const money = (value) => `$${Number(value || 0).toFixed(2)}`;
const fieldClass =
  "w-full min-w-0 rounded-xl border border-[#E4DFD7] bg-white px-3.5 py-2.5 text-xs text-[#171512] outline-none transition-colors focus:border-[#171512] sm:text-sm";
const countries = [
  "United States",
  "United Kingdom",
  "Bangladesh",
  "Italy",
  "France",
  "Japan",
  "United Arab Emirates",
];
const deliveryOptions = [
  {
    id: "Standard Atelier Delivery",
    detail: "3–5 business days",
    price: (subtotal) => (subtotal >= 150 ? 0 : 10),
    note: (subtotal) => (subtotal >= 150 ? "Complimentary" : "$10.00"),
  },
  {
    id: "Global Express Courier",
    detail: "1–2 business days · DHL Express",
    price: (subtotal) => (subtotal >= 250 ? 0 : 15),
    note: (subtotal) => (subtotal >= 250 ? "Complimentary" : "$15.00"),
  },
  {
    id: "Private Same-Day Concierge",
    detail: "Scheduled white-glove delivery",
    price: () => 25,
    note: () => "$25.00",
  },
];
const paymentOptions = ["Credit / Debit Card", "Apple Pay / Express", "Cash on Delivery"];

const Field = ({ label, error, className = "", ...props }) => (
  <label className={`block min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66] ${className}`}>
    {label}
    <input {...props} className={`${fieldClass} mt-1.5 block normal-case tracking-normal`} />
    {error && <span role="alert" className="mt-1 block text-[11px] normal-case tracking-normal text-[#C32929]">{error}</span>}
  </label>
);

const SectionHeading = ({ number, title, accessory }) => (
  <div className="flex flex-wrap items-center justify-between gap-2">
    <h2 className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#171512]">
      <span className="mr-2 text-[#C32929]">{number}.</span>{title}
    </h2>
    {accessory}
  </div>
);

const Checkout = () => {
  const navigate = useNavigate();
  const {
    cart,
    subtotal,
    discount,
    coupon,
    shipping,
    setShipping,
    user,
    updateProfile,
    applyCoupon,
    placeOrder,
  } = useShop();
  const [contact, setContact] = useState({
    fullName: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
  });
  const [address, setAddress] = useState({
    street: user?.address || "",
    apartment: "",
    city: user?.city || "",
    postalCode: user?.postalCode || "",
    country: user?.country || "",
  });
  useEffect(() => {
    setContact({
      fullName: user?.name || "",
      email: user?.email || "",
      phone: user?.phone || "",
    });
    setAddress({
      street: user?.address || "",
      apartment: "",
      city: user?.city || "",
      postalCode: user?.postalCode || "",
      country: user?.country || "",
    });
  }, [
    user?.email,
    user?.name,
    user?.phone,
    user?.address,
    user?.city,
    user?.postalCode,
    user?.country,
  ]);
  const initialDelivery =
    shipping === "Global Express Courier" || shipping === "Express Courier"
      ? "Global Express Courier"
      : shipping === "Private Same-Day Concierge" || shipping === "Same-Day Concierge"
        ? "Private Same-Day Concierge"
        : "Standard Atelier Delivery";
  const [deliveryMethod, setDeliveryMethod] = useState(initialDelivery);
  const [paymentMethod, setPaymentMethod] = useState(paymentOptions[0]);
  const [paymentInfo, setPaymentInfo] = useState({ cardholder: "", cardNumber: "", expiry: "", cvc: "" });
  const [fieldErrors, setFieldErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [promoCode, setPromoCode] = useState(coupon || "");
  const [promoMessage, setPromoMessage] = useState("");
  const [giftPackaging, setGiftPackaging] = useState(false);
  const [giftNote, setGiftNote] = useState("");
  const [saveAddress, setSaveAddress] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const selectedDelivery = deliveryOptions.find((option) => option.id === deliveryMethod);
  const deliveryFee = selectedDelivery?.price(subtotal) || 0;
  const finalTotal = Math.max(0, subtotal - discount + deliveryFee);
  const totalItems = cart.reduce((total, item) => total + Number(item.quantity || 0), 0);
  const hasSavedAddress = Boolean(
    user && (user.address || user.city || user.postalCode || user.country),
  );

  useEffect(() => {
    setShipping(deliveryMethod);
  }, [deliveryMethod, setShipping]);

  if (!cart.length) return <Navigate replace to="/cart" />;

  const updateContact = (key, value) => {
    setContact((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: "" }));
  };

  const updateAddress = (key, value) => {
    setAddress((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: "" }));
  };

  const updatePaymentInfo = (key, value) => {
    setPaymentInfo((current) => ({ ...current, [key]: value }));
    setFieldErrors((current) => ({ ...current, [key]: "" }));
  };

  const useSavedAddress = () => {
    if (!user) return;
    setAddress({
      street: user.address || "",
      apartment: "",
      city: user.city || "",
      postalCode: user.postalCode || "",
      country: user.country || "",
    });
    if (user.phone) updateContact("phone", user.phone);
  };

  const applyPromo = () => {
    const applied = applyCoupon(promoCode);
    setPromoMessage(
      applied
        ? `${promoCode.trim().toUpperCase()} has been applied.`
        : "Enter UOMO15 or UOMO20 to apply a private client offer.",
    );
  };

  const removePromo = () => {
    applyCoupon("");
    setPromoCode("");
    setPromoMessage("Your offer has been removed.");
  };

  const validate = () => {
    const errors = {};
    if (!contact.fullName.trim()) errors.fullName = "Enter the name for this delivery.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) errors.email = "Enter a valid email address.";
    if (contact.phone.replace(/\D/g, "").length < 7) errors.phone = "Enter a valid contact number.";
    if (!address.street.trim()) errors.street = "Enter a street address.";
    if (!address.city.trim()) errors.city = "Enter a city.";
    if (!address.postalCode.trim()) errors.postalCode = "Enter a postal or ZIP code.";
    if (!address.country) errors.country = "Select a country.";

    if (paymentMethod === "Credit / Debit Card") {
      const digits = paymentInfo.cardNumber.replace(/\D/g, "");
      const [monthText, yearText] = paymentInfo.expiry.split("/");
      const month = Number(monthText);
      const year = Number(yearText);
      const now = new Date();
      const expiryValid =
        /^\d{2}\/\d{2}$/.test(paymentInfo.expiry) &&
        month >= 1 && month <= 12 &&
        (year > now.getFullYear() % 100 || (year === now.getFullYear() % 100 && month >= now.getMonth() + 1));
      if (paymentInfo.cardholder.trim().length < 2) errors.cardholder = "Enter the name shown on the card.";
      if (digits.length !== 16) errors.cardNumber = "Enter all 16 digits on the card.";
      if (!expiryValid) errors.expiry = "Enter a valid future date in MM/YY format.";
      if (!/^\d{3,4}$/.test(paymentInfo.cvc)) errors.cvc = "Enter the 3- or 4-digit security code.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const submitOrder = (event) => {
    event.preventDefault();
    setFormError("");
    if (isSubmitting) return;
    if (!validate()) {
      setFormError("Review the highlighted details before placing your order.");
      return;
    }

    setIsSubmitting(true);
    window.setTimeout(() => {
      const shippingAddress = {
        ...address,
        phone: contact.phone.trim(),
        fullName: contact.fullName.trim(),
      };
      if (saveAddress && user?.email) {
        updateProfile({
          address: shippingAddress.street.trim(),
          city: shippingAddress.city.trim(),
          postalCode: shippingAddress.postalCode.trim(),
          country: shippingAddress.country.trim(),
        });
      }

      const order = placeOrder({
        fullName: contact.fullName.trim(),
        email: contact.email.trim().toLowerCase(),
        phone: contact.phone.trim(),
        shippingAddress,
        deliveryMethod,
        paymentMethod,
        giftPackaging,
        giftNote: giftPackaging ? giftNote.trim() : "",
        merchandiseSubtotal: subtotal,
        coupon,
        promoSavings: discount,
        estimatedTax: 0,
        shipping: deliveryMethod,
        shippingCost: deliveryFee,
        total: finalTotal,
      });

      if (!order) {
        setIsSubmitting(false);
        setFormError("We could not place the order. Please review your bag and try again.");
        return;
      }

      navigate("/receivedOrder", { state: { order } });
    }, 650);
  };

  const formatCardNumber = (value) =>
    value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 ");
  const formatExpiry = (value) => {
    const digits = value.replace(/\D/g, "").slice(0, 4);
    return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits;
  };

  return (
    <main className="min-w-0 overflow-x-clip bg-[#F8F9FA] text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-6 sm:py-8">
        <Container>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <Link to="/cart" className="inline-flex cursor-pointer items-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#57524B] transition-colors hover:text-[#171512] sm:text-[11px]">
              <FiArrowLeft aria-hidden="true" /> Return to bag
            </Link>
            <p className="inline-flex items-center gap-1.5 text-[9px] uppercase tracking-[0.14em] text-[#756F66] sm:text-[10px] sm:tracking-[0.18em]">
              <FiShield aria-hidden="true" /> 256-bit encrypted checkout
            </p>
          </div>
          <nav aria-label="Checkout progress" className="grid w-full max-w-2xl grid-cols-3 gap-2 sm:gap-4">
            <Link to="/cart" className="flex min-w-0 cursor-pointer items-center gap-1 border-b-2 border-[#171512] pb-2 text-[8px] font-medium uppercase leading-relaxed tracking-[0.06em] text-[#57524B] sm:gap-2 sm:text-[10px] sm:tracking-[0.14em]">
              <FiCheck aria-hidden="true" className="shrink-0 text-[#C32929]" />
              <span className="min-w-0">
                <span className="sm:hidden">01. Bag</span>
                <span className="hidden sm:inline">01. Shopping bag</span>
              </span>
            </Link>
            <div aria-current="step" className="min-w-0 border-b-2 border-[#171512] pb-2 text-[8px] font-semibold uppercase leading-relaxed tracking-[0.06em] text-[#171512] sm:text-[10px] sm:tracking-[0.14em]">
              <span className="sm:hidden">02. Shipping</span>
              <span className="hidden sm:inline">02. Shipping &amp; payment</span>
            </div>
            <div className="min-w-0 border-b-2 border-[#E6E1D8] pb-2 text-[8px] font-medium uppercase leading-relaxed tracking-[0.06em] text-[#9A948B] sm:text-[10px] sm:tracking-[0.14em]">
              <span className="sm:hidden">03. Confirm</span>
              <span className="hidden sm:inline">03. Order confirmation</span>
            </div>
          </nav>
        </Container>
      </header>

      <Container className="grid min-w-0 grid-cols-1 items-start gap-6 py-8 sm:py-12 lg:grid-cols-12 lg:gap-8">
        <form id="checkout-form" noValidate onSubmit={submitOrder} className="contents">
          <div className="min-w-0 space-y-5 lg:col-span-7">
          <section className="space-y-4 rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <SectionHeading
              number="01"
              title="Client contact"
              accessory={user ? (
                <span className="max-w-full truncate rounded-full bg-[#F7F5F2] px-3 py-1.5 text-[9px] text-[#756F66]">Signed in as {user.email}</span>
              ) : (
                <Link to="/login" state={{ from: "/checkout" }} className="cursor-pointer text-[9px] font-medium text-[#756F66] underline underline-offset-2 hover:text-[#171512]">Sign in for faster checkout</Link>
              )}
            />
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Full name" name="fullName" autoComplete="name" value={contact.fullName} onChange={(event) => updateContact("fullName", event.target.value)} error={fieldErrors.fullName} />
              <Field label="Email address" name="email" type="email" autoComplete="email" value={contact.email} onChange={(event) => updateContact("email", event.target.value)} error={fieldErrors.email} />
              <Field label="Phone number" name="phone" type="tel" autoComplete="tel" value={contact.phone} onChange={(event) => updateContact("phone", event.target.value)} error={fieldErrors.phone} className="sm:col-span-2" />
            </div>
          </section>

          <section className="space-y-4 rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <SectionHeading
              number="02"
              title="Shipping destination"
              accessory={hasSavedAddress && (
                <Button btnText="Use saved profile address" onClick={useSavedAddress} className="text-[9px] font-medium text-[#756F66] underline underline-offset-2 transition-colors hover:text-[#171512]" />
              )}
            />
            <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <Field label="Street address" name="street" autoComplete="address-line1" value={address.street} onChange={(event) => updateAddress("street", event.target.value)} error={fieldErrors.street} className="sm:col-span-2" />
              <Field label="Apartment / suite (optional)" name="apartment" autoComplete="address-line2" value={address.apartment} onChange={(event) => updateAddress("apartment", event.target.value)} className="sm:col-span-2" />
              <Field label="City" name="city" autoComplete="address-level2" value={address.city} onChange={(event) => updateAddress("city", event.target.value)} error={fieldErrors.city} />
              <Field label="Postal / ZIP code" name="postalCode" autoComplete="postal-code" value={address.postalCode} onChange={(event) => updateAddress("postalCode", event.target.value)} error={fieldErrors.postalCode} />
              <label className="block min-w-0 text-[10px] font-medium uppercase tracking-[0.12em] text-[#756F66] sm:col-span-2">
                Country
                <select value={address.country} onChange={(event) => updateAddress("country", event.target.value)} autoComplete="country-name" className={`${fieldClass} mt-1.5 block`}>
                  {!countries.includes(address.country) && address.country && <option>{address.country}</option>}
                  <option value="">Select country</option>
                  {countries.map((country) => <option key={country} value={country}>{country}</option>)}
                </select>
                {fieldErrors.country && <span role="alert" className="mt-1 block text-[11px] normal-case tracking-normal text-[#C32929]">{fieldErrors.country}</span>}
              </label>
            </div>
            <label className="flex items-start gap-2.5 text-xs text-[#57524B]">
              <input type="checkbox" checked={saveAddress} onChange={(event) => setSaveAddress(event.target.checked)} className="mt-0.5 accent-[#171512]" />
              <span>Save this address to my profile</span>
            </label>
          </section>

          <section className="space-y-3 rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <SectionHeading number="03" title="Delivery method" />
            {deliveryOptions.map((option) => (
              <label key={option.id} className={`flex min-w-0 cursor-pointer items-center justify-between gap-3 rounded-xl border p-3.5 transition-colors sm:p-4 ${deliveryMethod === option.id ? "border-[#171512] bg-[#FAF8F5]" : "border-[#EAEAEA] bg-white"}`}>
                <span className="flex min-w-0 items-start gap-2.5">
                  <input type="radio" name="deliveryMethod" value={option.id} checked={deliveryMethod === option.id} onChange={() => setDeliveryMethod(option.id)} className="mt-0.5 shrink-0 accent-[#171512]" />
                  <span className="min-w-0"><span className="block text-xs font-medium">{option.id}</span><span className="mt-1 block text-[10px] leading-relaxed text-[#756F66]">{option.detail}</span></span>
                </span>
                <span className="shrink-0 text-[10px] font-medium text-[#171512] sm:text-xs">{option.note(subtotal)}</span>
              </label>
            ))}
          </section>

          <section className="space-y-4 rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-7">
            <SectionHeading number="04" title="Payment method" />
            <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-3">
              {paymentOptions.map((method) => (
                <label key={method} className={`flex min-h-11 cursor-pointer items-center gap-2 rounded-xl border px-3 py-2.5 text-[10px] transition-colors ${paymentMethod === method ? "border-[#171512] bg-[#FAF8F5]" : "border-[#EAEAEA] bg-white"}`}>
                  <input type="radio" name="paymentMethod" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} className="shrink-0 accent-[#171512]" />
                  <span>{method}</span>
                </label>
              ))}
            </div>

            {paymentMethod === "Credit / Debit Card" && (
              <div className="grid min-w-0 grid-cols-1 gap-3 border-t border-[#E8E4DD] pt-4 sm:grid-cols-2">
                <Field label="Cardholder name" autoComplete="cc-name" value={paymentInfo.cardholder} onChange={(event) => updatePaymentInfo("cardholder", event.target.value)} error={fieldErrors.cardholder} className="sm:col-span-2" />
                <Field label="Card number" inputMode="numeric" autoComplete="cc-number" placeholder="•••• •••• •••• ••••" value={paymentInfo.cardNumber} onChange={(event) => updatePaymentInfo("cardNumber", formatCardNumber(event.target.value))} error={fieldErrors.cardNumber} className="sm:col-span-2" />
                <Field label="Expiry · MM/YY" inputMode="numeric" autoComplete="cc-exp" placeholder="MM/YY" value={paymentInfo.expiry} onChange={(event) => updatePaymentInfo("expiry", formatExpiry(event.target.value))} error={fieldErrors.expiry} />
                <Field label="Security code" inputMode="numeric" autoComplete="cc-csc" placeholder="CVC" value={paymentInfo.cvc} onChange={(event) => updatePaymentInfo("cvc", event.target.value.replace(/\D/g, "").slice(0, 4))} error={fieldErrors.cvc} />
                <p className="flex items-center gap-1.5 text-[10px] leading-relaxed text-[#756F66] sm:col-span-2"><FiLock aria-hidden="true" className="shrink-0" /> Card details are used only for this local checkout demonstration and are never saved to your profile or order.</p>
              </div>
            )}
            {paymentMethod === "Apple Pay / Express" && <p className="rounded-xl bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#57524B]">Apple Pay / Express authorization is simulated for this storefront preview. Your order will be recorded locally without payment credentials.</p>}
            {paymentMethod === "Cash on Delivery" && <p className="rounded-xl bg-[#FAF8F5] p-3.5 text-xs leading-relaxed text-[#57524B]">Payment is collected at the delivery address. Please ensure the recipient can verify the order at the door.</p>}
          </section>
          </div>

        <aside className="min-w-0 space-y-5 rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] p-5 sm:p-7 lg:sticky lg:top-6 lg:col-span-5">
          <div className="flex items-center justify-between gap-3">
            <h2 className="min-w-0 truncate text-[10px] font-semibold uppercase tracking-[0.1em] sm:text-xs sm:tracking-[0.16em]">Order summary ({totalItems} pieces)</h2>
            <Link to="/cart" className="shrink-0 cursor-pointer border-b border-[#171512] pb-0.5 text-[9px] font-medium uppercase tracking-[0.13em] hover:text-[#C32929]">Edit bag</Link>
          </div>

          <div className="max-h-[260px] divide-y divide-[#E6E1D8] overflow-y-auto pr-1">
            {cart.map((item) => (
              <div key={`${item.id}-${item.size}-${item.color}`} className="flex min-w-0 items-center gap-3 py-3">
                <div className="relative flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-[#F3F1ED] p-1.5">
                  {item.image && <Image imgSrc={item.image} imgAlt={item.title} className="h-full w-full object-contain mix-blend-multiply" style={{ width: "100%" }} />}
                  <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#171512] px-1 text-[8px] text-white">×{item.quantity}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="line-clamp-2 text-xs font-medium">{item.title}</p>
                  <p className="mt-1 text-[9px] text-[#756F66]">{item.size} · {item.color}</p>
                </div>
                <p className="shrink-0 text-xs font-medium">{money(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[#E6E1D8] bg-white p-3.5">
            <label className="flex cursor-pointer items-start gap-2.5 text-xs">
              <input type="checkbox" checked={giftPackaging} onChange={(event) => setGiftPackaging(event.target.checked)} className="mt-0.5 accent-[#171512]" />
              <span className="flex min-w-0 items-start gap-2"><FiGift aria-hidden="true" className="mt-0.5 shrink-0 text-[#C32929]" /> Complimentary UOMO signature gift box & ribbon</span>
            </label>
            {giftPackaging && <input value={giftNote} onChange={(event) => setGiftNote(event.target.value)} maxLength={180} placeholder="Personal gift note (optional)" className="mt-3 w-full min-w-0 border-b border-[#DCD7CF] py-2 text-xs outline-none focus:border-[#171512]" />}
          </div>

          <div className="space-y-2.5">
            <div className="flex min-w-0 gap-2">
              <input value={promoCode} onChange={(event) => setPromoCode(event.target.value)} placeholder="Promo code" aria-label="Promo code" className="min-w-0 flex-1 rounded-full border border-[#DCD7CF] bg-white px-3.5 py-2.5 text-xs outline-none focus:border-[#171512]" />
              {coupon ? (
                <Button btnText="Remove" onClick={removePromo} className="shrink-0 rounded-full border border-[#DCD7CF] px-3.5 py-2 text-[9px] font-semibold uppercase tracking-[0.12em]" />
              ) : (
                <Button btnText="Apply" onClick={applyPromo} className="shrink-0 rounded-full bg-[#171512] px-4 py-2 text-[9px] font-semibold uppercase tracking-[0.12em] text-white" />
              )}
            </div>
            {promoMessage && <p role="status" className={`text-[10px] ${coupon ? "text-[#756F66]" : "text-[#C32929]"}`}>{promoMessage}</p>}
            {coupon && <span className="inline-flex rounded-full bg-white px-3 py-1 text-[9px] font-medium uppercase tracking-[0.12em] text-[#C32929]">{coupon} applied</span>}
          </div>

          <div className="space-y-2.5 border-t border-[#E6E1D8] pt-4 text-xs">
            <div className="flex justify-between gap-3"><span className="text-[#756F66]">Merchandise subtotal</span><span>{money(subtotal)}</span></div>
            {coupon && <div className="flex justify-between gap-3 text-[#C32929]"><span>Promo savings · {coupon}</span><span>−{money(discount)}</span></div>}
            <div className="flex justify-between gap-3"><span className="min-w-0 text-[#756F66]">{deliveryMethod}</span><span className="shrink-0">{deliveryFee ? money(deliveryFee) : "FREE"}</span></div>
            <div className="flex justify-between gap-3"><span className="text-[#756F66]">Estimated tax · Duties included</span><span>{money(0)}</span></div>
            <div className="flex justify-between gap-3 border-t border-[#E6E1D8] pt-3 text-lg font-semibold sm:text-xl"><span>Order total</span><span>{money(finalTotal)}</span></div>
          </div>

          {formError && <p role="alert" className="text-[11px] leading-relaxed text-[#C32929]">{formError}</p>}
          <Button
            type="submit"
            btnText={isSubmitting ? "Processing order…" : `Place order • ${money(finalTotal)}`}
            disabled={isSubmitting}
            className="w-full rounded-full bg-[#171512] py-4 text-[10px] font-semibold uppercase tracking-[0.14em] text-white transition-colors hover:bg-[#C32929] disabled:cursor-wait disabled:opacity-70 sm:text-xs sm:tracking-[0.18em]"
          />
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#E6E1D8] pt-3 text-[9px] uppercase tracking-[0.12em] text-[#756F66]">
            <span>14-day free returns</span><span>Authenticity guaranteed</span>
          </div>
        </aside>
        </form>
      </Container>
    </main>
  );
};

export default Checkout;
