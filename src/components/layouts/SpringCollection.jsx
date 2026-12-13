import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Container from "../Container";
import Image from "../Image";
import { useShop } from "../../context/ShopContext";
import springImage from "../../assets/springImage.png";

const DROP_INTERVAL = 14 * 24 * 60 * 60 * 1000;
const countdownUnits = [
  { label: "DAYS", duration: 24 * 60 * 60 * 1000 },
  { label: "HOURS", duration: 60 * 60 * 1000 },
  { label: "MINS", duration: 60 * 1000 },
  { label: "SECS", duration: 1000 },
];

const getCountdown = (now) => {
  const nextDrop = (Math.floor(now / DROP_INTERVAL) + 1) * DROP_INTERVAL;
  const remaining = Math.max(0, nextDrop - now);

  return countdownUnits.map(({ label, duration }, index) => {
    const value = Math.floor(remaining / duration);
    const unitValue = index === 0 ? value : value % (duration === 1000 ? 60 : duration === 60000 ? 60 : 24);

    return {
      label,
      value: String(unitValue).padStart(2, "0"),
    };
  });
};

const SpringCollection = () => {
  const { products } = useShop();
  const [now, setNow] = useState(() => Date.now());
  const featuredProduct =
    products.find((product) => product.category === "womens-dresses") ||
    products.find((product) => product.category === "sunglasses");
  const productImage = featuredProduct?.thumbnail || featuredProduct?.images?.[0] || springImage;
  const productTitle = featuredProduct?.title || "Spring / Summer 2026";
  const productPrice = Number(featuredProduct?.offerPrice ?? featuredProduct?.price);
  const productUrl = featuredProduct ? `/product/${featuredProduct.slug}` : "/shop";
  const countdown = getCountdown(now);

  useEffect(() => {
    const interval = window.setInterval(() => setNow(Date.now()), 1000);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section id="spring-collection" className="py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="grid grid-cols-1 overflow-hidden border border-[#E6E1D8] bg-[#F7F5F2] lg:grid-cols-12">
          <div className="flex flex-col justify-between p-4 sm:p-10 lg:col-span-7 lg:p-14">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C32929]">
                03 — LIMITED SEASONAL RELEASE
              </p>
              <h2 className="mt-2 text-2xl font-medium leading-[1.1] tracking-tight text-[#171512] sm:text-4xl lg:text-[42px]">
                SPRING / SUMMER 2026
              </h2>
              <p className="mt-3 max-w-md text-xs leading-relaxed text-[#57524B] sm:text-sm">
                Tailored silhouettes, lightweight linen layers, and architectural accessories
                crafted for the warmer season.
              </p>
            </div>

            <div className="mt-7 grid max-w-md grid-cols-4 gap-1.5 sm:mt-9 sm:gap-3.5">
              {countdown.map(({ label, value }) => (
                <div
                  key={label}
                  className="border border-[#E6E1D8] bg-white px-1.5 py-2.5 text-center sm:py-3.5"
                >
                  <p className="tabular-nums text-lg font-semibold tracking-tight text-[#171512] sm:text-2xl">
                    {value}
                  </p>
                  <p className="mt-1 text-[9px] uppercase tracking-[0.18em] text-[#756F66] sm:text-[10px]">
                    {label}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-[#E6E1D8] pt-6 sm:mt-9">
              <Link
                to="/shop"
                className="inline-flex items-center gap-2 border-b border-[#171512] pb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-[#171512] transition-colors duration-200 hover:border-[#C32929] hover:text-[#C32929] sm:text-xs"
              >
                SHOP SPRING EDIT →
              </Link>
              <p className="text-[10px] uppercase tracking-[0.14em] text-[#756F66]">
                COMPLIMENTARY EXPRESS DELIVERY ON ORDERS $150+
              </p>
            </div>
          </div>

          <div className="flex min-h-[280px] flex-col justify-between border-t border-[#E6E1D8] bg-[#EFECE6] p-6 sm:min-h-[360px] sm:p-8 lg:col-span-5 lg:border-l lg:border-t-0">
            <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.2em] text-[#756F66]">
              <span>CAPSULE 03</span>
              <span>IN STOCK</span>
            </div>

            <Image
              imgSrc={productImage}
              imgAlt={productTitle}
              className="mx-auto my-4 max-h-[220px] w-auto object-contain mix-blend-multiply sm:max-h-[270px]"
            />

            <div className="flex items-center justify-between gap-3 border-t border-[#E2DDD4] pt-4">
              <div className="min-w-0">
                <p className="truncate text-xs font-medium text-[#171512]">{productTitle}</p>
                {Number.isFinite(productPrice) && productPrice > 0 && (
                  <p className="mt-1 text-[11px] text-[#756F66]">${productPrice.toFixed(2)}</p>
                )}
              </div>
              <Link
                to={productUrl}
                className="shrink-0 border-b border-[#171512] pb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#171512] transition-colors duration-200 hover:border-[#C32929] hover:text-[#C32929]"
              >
                VIEW PIECE →
              </Link>
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default SpringCollection;
