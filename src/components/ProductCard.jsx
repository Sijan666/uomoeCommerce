import React, { useEffect, useState } from "react";
import { FiCheck, FiEye, FiShoppingBag } from "react-icons/fi";
import { IoCloseOutline, IoHeart, IoHeartOutline, IoStar } from "react-icons/io5";
import { Link } from "react-router-dom";
import Button from "./Button";
import Image from "./Image";
import { useShop } from "../context/ShopContext";

const toNumber = (value) => Number(String(value || "").replace(/[^\d.]/g, "")) || 0;
const slugify = (value) =>
  String(value || "product")
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const iconButton =
  "flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-[0_1px_6px_rgba(23,21,18,0.10)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#171512] sm:h-9 sm:w-9";

const ProductCard = ({ product, className = "", ...legacyProps }) => {
  const shop = useShop();
  const item = product
    ? {
        ...product,
        slug: product.slug || `${slugify(product.title)}-${product.id}`,
      }
    : {
        id: legacyProps.productId,
        slug:
          legacyProps.productSlug ||
          `${slugify(legacyProps.productTitle)}-${legacyProps.productId || "piece"}`,
        title: legacyProps.productTitle,
        category: legacyProps.productType,
        price: toNumber(legacyProps.productPrice),
        offerPrice: legacyProps.offerPrice ? toNumber(legacyProps.offerPrice) : undefined,
        thumbnail: legacyProps.productImg,
      };

  const [added, setAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);

  const isWishlisted = shop.wishlist.includes(item.id);
  const rating = Number(item.rating || 4.8);
  const discount = Number(item.discountPercentage) || 0;
  const originalPrice = Number(item.price) || 0;
  const offerPrice = Number(item.offerPrice) || 0;
  const currentPrice =
    offerPrice || (discount ? originalPrice * (1 - discount / 100) : originalPrice);
  const showOriginalPrice = currentPrice < originalPrice;
  const productUrl = `/product/${item.slug}`;
  const image = item.images?.[0] || item.thumbnail || legacyProps.productImg;
  const category = (item.category || legacyProps.productType || "").replaceAll("-", " ");
  const title = item.title || "Product";

  useEffect(() => {
    if (!quickViewOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setQuickViewOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [quickViewOpen]);

  const handleAddToCart = () => {
    shop.addToCart(item, { quantity: 1 });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1400);
  };

  const handleWishlist = () => shop.toggleWishlist(item.id);

  const heartIcon = isWishlisted ? (
    <IoHeart aria-hidden="true" className="h-4 w-4 text-[#9F1D2B]" />
  ) : (
    <IoHeartOutline aria-hidden="true" className="h-4 w-4" />
  );

  const addLabel = (
    <>
      {added ? (
        <FiCheck aria-hidden="true" className="h-3.5 w-3.5" />
      ) : (
        <FiShoppingBag aria-hidden="true" className="h-3.5 w-3.5" />
      )}
      <span className="min-w-0 truncate">{added ? "Added to cart" : "Add to cart"}</span>
    </>
  );

  return (
    <article
      className={`flex min-w-0 flex-col rounded-2xl border border-[#E8E4DD] bg-white p-2 sm:p-2.5 ${className}`}
    >
      {/* Image: no hover effect, no animation */}
      <div className="relative aspect-[4/5] w-full overflow-hidden rounded-xl bg-[#F3F1ED]">
        <Link
          to={productUrl}
          className="flex h-full w-full items-center justify-center p-4 sm:p-6"
          aria-label={`View ${title}`}
        >
          {image && (
            <Image
              imgSrc={image}
              imgAlt={title}
              className="h-full w-full object-contain mix-blend-multiply"
              style={{ width: "100%" }}
            />
          )}
        </Link>

        {discount >= 5 && (
          <span className="absolute left-1.5 top-1.5 rounded-full bg-[#171512] px-1.5 py-0.5 text-[9px] font-medium leading-none text-white sm:left-3 sm:top-3 sm:px-2 sm:py-1 sm:text-[10px]">
            −{Math.round(discount)}%
          </span>
        )}

        <div className="absolute right-2 top-2 flex flex-col gap-1.5 sm:right-3 sm:top-3">
          <Button
            btnText={heartIcon}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isWishlisted}
            onClick={handleWishlist}
            className={`${iconButton} text-[#171512]`}
          />
          <Button
            btnText={<FiEye aria-hidden="true" className="h-4 w-4" />}
            aria-label={`Quick view ${title}`}
            onClick={() => setQuickViewOpen(true)}
            className={`${iconButton} text-[#171512]`}
          />
        </div>
      </div>

      <div className="flex min-w-0 flex-1 flex-col px-1 pb-1 pt-3 sm:px-1.5">
        <div className="flex min-w-0 items-center justify-between gap-2 text-[10px] text-[#756F66] sm:text-[11px]">
          <span className="min-w-0 truncate capitalize">{category}</span>
          <span
            className="flex shrink-0 items-center gap-1"
            aria-label={`Rated ${rating.toFixed(1)} out of 5`}
          >
            <IoStar aria-hidden="true" className="h-3 w-3 text-[#A67C3D]" />
            {rating.toFixed(1)}
          </span>
        </div>

        <Link
          to={productUrl}
          className="mt-1 line-clamp-1 text-[13px] font-medium text-[#171512] sm:text-[15px]"
        >
          {item.title}
        </Link>

        <div className="mt-2 flex flex-wrap items-baseline gap-x-2">
          <p className="text-sm font-semibold text-[#171512] sm:text-base">
            ${currentPrice.toFixed(2)}
          </p>
          {showOriginalPrice && (
            <p className="text-[11px] text-[#9A948B] line-through sm:text-xs">
              ${originalPrice.toFixed(2)}
            </p>
          )}
        </div>

        <Button
          btnText={addLabel}
          onClick={handleAddToCart}
          className={`mt-3 flex w-full min-w-0 items-center justify-center gap-1.5 rounded-full border border-[#171512] px-1.5 py-2 text-[10px] font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#171512] sm:gap-2 sm:py-2.5 sm:text-xs ${
            added ? "bg-white text-[#171512]" : "bg-[#171512] text-white"
          }`}
        />
      </div>

      {quickViewOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#171512]/60 p-4"
          role="presentation"
          onClick={() => setQuickViewOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`quick-view-title-${item.id}`}
            className="relative grid max-h-[90vh] w-full max-w-3xl grid-cols-1 gap-5 overflow-y-auto rounded-3xl bg-white p-4 shadow-2xl sm:grid-cols-2 sm:gap-8 sm:p-6"
            onClick={(event) => event.stopPropagation()}
          >
            <Button
              btnText={<IoCloseOutline aria-hidden="true" className="h-5 w-5" />}
              aria-label="Close quick view"
              onClick={() => setQuickViewOpen(false)}
              className={`${iconButton} absolute right-3 top-3 z-10 text-[#171512]`}
            />

            <div className="flex aspect-[4/5] items-center justify-center rounded-2xl bg-[#F3F1ED] p-6">
              {image && (
                <Image
                  imgSrc={image}
                  imgAlt={title}
                  className="h-full w-full object-contain mix-blend-multiply"
                  style={{ width: "100%" }}
                />
              )}
            </div>

            <div className="min-w-0 self-center sm:pr-4">
              <p className="text-xs capitalize text-[#756F66]">{category}</p>
              <h2
                id={`quick-view-title-${item.id}`}
                className="mt-2 font-sans text-xl font-semibold leading-snug text-[#171512] sm:text-2xl"
              >
                {item.title}
              </h2>

              <p className="mt-2 flex items-center gap-1 text-xs text-[#756F66]">
                <IoStar aria-hidden="true" className="h-3.5 w-3.5 text-[#A67C3D]" />
                {rating.toFixed(1)}
              </p>

              <p className="mt-4 text-xl font-semibold text-[#171512] sm:text-2xl">
                ${currentPrice.toFixed(2)}
                {showOriginalPrice && (
                  <span className="ml-2 text-sm font-normal text-[#9A948B] line-through">
                    ${originalPrice.toFixed(2)}
                  </span>
                )}
              </p>

              <p className="mt-4 line-clamp-3 border-t border-[#E8E4DD] pt-4 text-sm leading-relaxed text-[#57524B]">
                {item.description || "A considered addition to your everyday wardrobe."}
              </p>

              <Button
                btnText={addLabel}
                onClick={handleAddToCart}
                className="mt-5 flex w-full min-w-0 items-center justify-center gap-2 rounded-full bg-[#171512] px-3 py-3 text-xs font-medium text-white"
              />
              <Button
                btnText={
                  <>
                    {heartIcon}
                    <span>{isWishlisted ? "Saved to wishlist" : "Save to wishlist"}</span>
                  </>
                }
                aria-pressed={isWishlisted}
                onClick={handleWishlist}
                className="mt-2 flex w-full min-w-0 items-center justify-center gap-2 rounded-full border border-[#DCD7CF] px-3 py-3 text-xs font-medium text-[#171512]"
              />

              <Link
                to={productUrl}
                onClick={() => setQuickViewOpen(false)}
                className="mt-4 block text-center text-xs font-medium text-[#171512] underline underline-offset-4"
              >
                View full details
              </Link>
            </div>
          </section>
        </div>
      )}
    </article>
  );
};

export default ProductCard;
