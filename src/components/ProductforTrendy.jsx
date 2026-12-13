import React, { useEffect, useState } from "react";
import {
  IoBagHandleOutline,
  IoCheckmark,
  IoCloseOutline,
  IoHeart,
  IoHeartOutline,
  IoSearchOutline,
  IoStar,
} from "react-icons/io5";
import { Link } from "react-router-dom";
import Button from "./Button";
import Image from "./Image";
import { useShop } from "../context/ShopContext";

const ProductforTrendy = ({
  className = "",
  productImg,
  imgClassName = "",
  productType,
  productTitle,
  productPrice,
  offerPrice,
  productId,
  product,
}) => {
  const shop = useShop();
  const item =
    product ||
    shop.products.find((entry) => entry.id === productId || entry.title === productTitle) || {
      id: productId,
      title: productTitle,
      category: productType,
      price: Number(String(productPrice || "").replace(/[^\d.]/g, "")) || 0,
      offerPrice: offerPrice
        ? Number(String(offerPrice).replace(/[^\d.]/g, ""))
        : undefined,
      thumbnail: productImg,
    };
  const [added, setAdded] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const isWishlisted = shop.wishlist.includes(item.id);
  const rating = Number(item.rating || 4.5);
  const discount = Number(item.discountPercentage) || 0;
  const originalPrice = Number(item.price ?? productPrice) || 0;
  const listedOfferPrice = Number(item.offerPrice ?? offerPrice) || 0;
  const currentPrice =
    listedOfferPrice ||
    (discount ? originalPrice * (1 - discount / 100) : originalPrice);
  const showOriginalPrice = currentPrice < originalPrice;
  const productUrl = item.slug ? `/product/${item.slug}` : `/product/${item.id}`;
  const image = item.images?.[0] || item.thumbnail || productImg;
  const reviewCount =
    item.reviews?.length || Math.max(3, Math.round(Number(item.rating || 4.5) * 4));
  const cardClassName = [
    "group min-w-0 rounded-xl border border-[#E8E5DF] bg-white p-2.5",
    "transition-colors duration-300 hover:border-[#222222] sm:p-3",
    className,
  ].join(" ");
  const actionButtonClassName = [
    "flex h-9 w-9 items-center justify-center rounded-full bg-white text-[#222222]",
    "opacity-100 shadow-md transition-[opacity,background-color,color] duration-200",
    "hover:bg-[#C32929] hover:text-white sm:h-10 sm:w-10 max-[374px]:h-7",
    "max-[374px]:w-7 lg:opacity-0 lg:group-hover:opacity-100",
    "lg:group-focus-within:opacity-100",
  ].join(" ");
  const imageStageClassName = [
    "relative flex aspect-square w-full items-center justify-center overflow-hidden",
    "rounded-lg bg-[#F6F4F0] p-4 sm:p-5",
  ].join(" ");
  const overlayClassName = [
    "pointer-events-none absolute inset-0 bg-black/15 opacity-0",
    "transition-opacity duration-300 lg:group-hover:opacity-100",
    "lg:group-focus-within:opacity-100",
  ].join(" ");
  const actionRowClassName = [
    "absolute inset-x-0 bottom-2.5 z-10 flex items-center justify-center gap-2.5",
    "lg:inset-0 lg:bottom-auto lg:pointer-events-none",
    "lg:group-hover:pointer-events-auto lg:group-focus-within:pointer-events-auto",
  ].join(" ");
  const discountPillClassName = [
    "shrink-0 rounded-full bg-[#C32929] px-2.5 py-0.5",
    "text-[10px] font-medium text-white sm:text-[11px]",
  ].join(" ");
  const titleLinkClassName = [
    "mt-2 block min-w-0 text-xs font-semibold text-[#222222]",
    "transition-colors hover:text-[#C32929] sm:text-sm",
  ].join(" ");
  const quickViewDialogClassName = [
    "relative max-h-[90vh] w-full max-w-2xl overflow-y-auto",
    "rounded-xl bg-white p-5 sm:p-7",
  ].join(" ");
  const quickViewAddButtonClassName = [
    "mt-5 w-full bg-[#222222] px-4 py-3 text-xs font-medium uppercase",
    "tracking-[0.16em] text-white transition-colors hover:bg-[#C32929]",
  ].join(" ");
  const quickViewLinkClassName = [
    "mt-4 inline-block text-xs font-medium uppercase tracking-[0.12em]",
    "text-[#222222] underline underline-offset-4",
  ].join(" ");
  const quickViewCloseButtonClassName = [
    "absolute right-3 top-3 flex h-9 w-9 items-center justify-center",
    "text-[#222222]",
  ].join(" ");
  const quickViewImageStageClassName = [
    "flex aspect-square items-center justify-center rounded-lg",
    "bg-[#F6F4F0] p-5",
  ].join(" ");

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

  return (
    <article className={cardClassName}>
      <div className={imageStageClassName}>
        <Link
          to={productUrl}
          className="flex h-full w-full items-center justify-center"
          aria-label={`View ${item.title || productTitle}`}
        >
          {image && (
            <Image
              imgSrc={image}
              imgAlt={item.title || productTitle || "Product"}
              className={`h-full w-full object-contain ${imgClassName}`}
            />
          )}
        </Link>

        <div
          aria-hidden="true"
          className={overlayClassName}
        />

        <div className={actionRowClassName}>
          <Button
            btnText={
              added ? (
                <IoCheckmark aria-hidden="true" />
              ) : (
                <IoBagHandleOutline aria-hidden="true" />
              )
            }
            aria-label={added ? "Added to bag" : "Add to bag"}
            onClick={handleAddToCart}
            className={`${actionButtonClassName} lg:delay-0`}
          />
          <Button
            btnText={
              isWishlisted ? (
                <IoHeart aria-hidden="true" className="text-[#C32929]" />
              ) : (
                <IoHeartOutline aria-hidden="true" />
              )
            }
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            aria-pressed={isWishlisted}
            onClick={() => shop.toggleWishlist(item.id)}
            className={`${actionButtonClassName} lg:delay-75`}
          />
          <Button
            btnText={<IoSearchOutline aria-hidden="true" />}
            aria-label={`Quick view ${item.title || productTitle}`}
            onClick={() => setQuickViewOpen(true)}
            className={`${actionButtonClassName} lg:delay-150`}
          />
        </div>
      </div>

      <div className="min-w-0 px-0.5 pb-1 pt-3">
        <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
          <div
            className="flex items-center gap-0.5"
            aria-label={`Rated ${rating.toFixed(1)} out of 5`}
          >
            {Array.from({ length: 5 }, (_, index) => (
              <IoStar
                key={index}
                aria-hidden="true"
                className={`h-3 w-3 ${
                  rating >= index + 1 ? "text-[#F59E0B]" : "text-[#D8D5CF]"
                }`}
              />
            ))}
            <span className="ml-1 rounded bg-[#F5F4F1] px-1.5 py-0.5 text-[11px] text-[#767676]">
              ({reviewCount})
            </span>
          </div>
          {discount >= 1 && (
            <span className={discountPillClassName}>
              -{Math.round(discount)}%
            </span>
          )}
        </div>

        <Link
          to={productUrl}
          className={titleLinkClassName}
        >
          <h3 className="line-clamp-1">{item.title || productTitle}</h3>
        </Link>

        <div className="mt-1.5 flex min-w-0 items-center gap-2">
          <p className="shrink-0 text-sm font-bold text-[#222222] sm:text-[15px]">
            ${currentPrice.toFixed(2)}
          </p>
          {showOriginalPrice && (
            <p className="truncate text-xs font-medium text-[#9A9A9A] line-through">
              ${originalPrice.toFixed(2)}
            </p>
          )}
        </div>
      </div>

      {quickViewOpen && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/45 p-4"
          role="presentation"
          onClick={() => setQuickViewOpen(false)}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby={`quick-view-title-${item.id}`}
            className={quickViewDialogClassName}
            onClick={(event) => event.stopPropagation()}
          >
            <Button
              btnText={
                <IoCloseOutline aria-hidden="true" className="h-6 w-6" />
              }
              aria-label="Close quick view"
              onClick={() => setQuickViewOpen(false)}
              className={quickViewCloseButtonClassName}
            />
            <div className="grid gap-5 sm:grid-cols-2 sm:items-center">
              <div className={quickViewImageStageClassName}>
                {image && (
                  <Image
                    imgSrc={image}
                    imgAlt={item.title || productTitle || "Product"}
                    className="h-full w-full object-contain"
                  />
                )}
              </div>
              <div className="min-w-0 pt-7 sm:pt-0">
                <p className="text-[10px] uppercase tracking-[0.18em] text-[#767676]">
                  {(item.category || productType || "").replaceAll("-", " ")}
                </p>
                <h2
                  id={`quick-view-title-${item.id}`}
                  className="mt-2 text-lg font-semibold text-[#222222] sm:text-xl"
                >
                  {item.title || productTitle}
                </h2>
                <p className="mt-2 text-sm text-[#767676]">★ {rating.toFixed(1)} / 5</p>
                <p className="mt-3 text-base font-semibold text-[#222222]">
                  ${currentPrice.toFixed(2)}
                  {showOriginalPrice && (
                    <span className="ml-2 text-sm font-normal text-[#9A9A9A] line-through">
                      ${originalPrice.toFixed(2)}
                    </span>
                  )}
                </p>
                <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#555555]">
                  {item.description || "A considered addition to your everyday wardrobe."}
                </p>
                <Button
                  btnText={added ? "ADDED ✓" : "ADD TO BAG"}
                  onClick={handleAddToCart}
                  className={quickViewAddButtonClassName}
                />
                <Link
                  to={productUrl}
                  className={quickViewLinkClassName}
                >
                  View full details
                </Link>
              </div>
            </div>
          </section>
        </div>
      )}
    </article>
  );
};

export default ProductforTrendy;
