import React, { useEffect, useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import { FiCheck, FiChevronLeft, FiChevronRight, FiShare2 } from "react-icons/fi";
import { IoHeart, IoHeartOutline, IoStar } from "react-icons/io5";
import { useShop } from "../../context/ShopContext";
import { fetchProductById } from "../../services/productApi";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import Loader from "../Loader";
import ProductCard from "../ProductCard";

const readReviews = (key) => {
  try {
    return JSON.parse(localStorage.getItem(key) || "[]");
  } catch {
    return [];
  }
};

const ProductDetails = () => {
  const { slug } = useParams();
  const { products, addToCart, toggleWishlist, wishlist } = useShop();
  const [fallbackProduct, setFallbackProduct] = useState(null);
  const [isLoadingProduct, setIsLoadingProduct] = useState(false);
  const product =
    products.find((item) => item.slug === slug) ||
    products.find((item) => String(item.id) === slug) ||
    (fallbackProduct &&
    (fallbackProduct.slug === slug || String(fallbackProduct.id) === slug)
      ? fallbackProduct
      : slug
        ? null
        : products[0]);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [selectedSize, setSelectedSize] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [activeTab, setActiveTab] = useState("description");
  const [added, setAdded] = useState(false);
  const [shareCopied, setShareCopied] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewForm, setReviewForm] = useState({ name: "", headline: "", comment: "" });
  const [savedReviews, setSavedReviews] = useState([]);
  const gallery = useMemo(() => {
    if (!product) return [];
    const images = (product.images || []).filter(Boolean);
    return images.length ? images : [product.thumbnail || product.image].filter(Boolean);
  }, [product]);
  const reviewKey = product ? `uomo_reviews_${product.id}` : "";
  const productReviews = Array.isArray(product?.reviews) ? product.reviews : [];
  const allReviews = [...productReviews, ...savedReviews];
  const averageRating = allReviews.length
    ? allReviews.reduce((sum, review) => sum + Number(review.rating || 0), 0) / allReviews.length
    : Number(product?.rating || 4.8);
  const isWishlisted = Boolean(product && wishlist.includes(product.id));
  const category = String(product?.category || "Collection").replaceAll("-", " ");
  const originalPrice = Number(product?.price || 0);
  const currentPrice = Number(product?.offerPrice ?? originalPrice);
  const isOneSizeCategory = /bags|watches|fragrances|beauty|sunglasses|jewellery|jewelry|accessories/i.test(
    category,
  );
  const sizes = isOneSizeCategory
    ? ["Standard"]
    : product?.sizes?.length
      ? product.sizes
      : ["XS", "S", "M", "L", "XL"];
  const colors = product?.colors?.length ? product.colors : ["Obsidian", "Warm Ivory", "Sandstone"];
  const relatedProducts = products
    .filter((item) => item.id !== product?.id && item.category === product?.category)
    .slice(0, 4);

  useEffect(() => {
    let active = true;
    const idFromSlug = slug?.match(/-(\d+)$/)?.[1] || (slug && /^\d+$/.test(slug) ? slug : null);
    if (!slug || product || !idFromSlug) {
      setIsLoadingProduct(false);
      return () => {
        active = false;
      };
    }

    setIsLoadingProduct(true);
    fetchProductById(idFromSlug)
      .then((item) => {
        if (active) setFallbackProduct(item);
      })
      .catch(() => {
        if (active) setFallbackProduct(null);
      })
      .finally(() => {
        if (active) setIsLoadingProduct(false);
      });

    return () => {
      active = false;
    };
  }, [slug, product]);

  useEffect(() => {
    setActiveImageIndex(0);
    setQuantity(1);
    setSelectedSize(product?.sizes?.[0] || "Standard");
    setSelectedColor(product?.colors?.[0] || "Obsidian");
    setSavedReviews(product ? readReviews(`uomo_reviews_${product.id}`) : []);
  }, [product?.id]);

  useEffect(() => {
    if (reviewKey) {
      try {
        localStorage.setItem(reviewKey, JSON.stringify(savedReviews));
      } catch {
        // suppress quota errors
      }
    }
  }, [reviewKey, savedReviews]);

  const handleAddToCart = () => {
    if (!product) return;
    addToCart(product, { size: selectedSize, color: selectedColor, quantity });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1500);
  };

  const handleShare = async () => {
    const url = window.location.href;
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("textarea");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setShareCopied(true);
    window.setTimeout(() => setShareCopied(false), 1500);
  };

  const handleReviewSubmit = (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const name = String(formData.get("name") || "").trim();
    const headline = String(formData.get("headline") || "").trim();
    const comment = String(formData.get("comment") || "").trim();
    if (!name || !comment) return;

    setSavedReviews((current) => [
      {
        id: `${Date.now()}`,
        reviewerName: name,
        headline,
        comment,
        rating: reviewRating,
        date: new Date().toISOString(),
      },
      ...current,
    ]);
    setReviewForm({ name: "", headline: "", comment: "" });
    event.currentTarget.reset();
  };

  if (isLoadingProduct) return <Loader />;

  if (product?.slug && slug !== product.slug) {
    return <Navigate replace to={`/product/${product.slug}`} />;
  }

  if (!product) {
    return (
      <Container className="py-16 text-center sm:py-24">
        <p className="text-[11px] tracking-[0.2em] uppercase text-[#C32929]">UOMO Archive</p>
        <h1 className="mt-2 text-2xl font-medium text-[#171512]">Piece not found</h1>
        <Link className="mt-5 inline-block text-xs underline underline-offset-4" to="/shop">
          Return to the archive
        </Link>
      </Container>
    );
  }

  const productUrl = `/product/${product.slug}`;
  const setOption = (setter, value) => setter(value);
  const formatReviewDate = (date) => {
    const parsed = new Date(date);
    return Number.isNaN(parsed.getTime())
      ? "UOMO client"
      : parsed.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  };

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <div className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-3.5">
        <Container>
          <nav
            aria-label="Breadcrumb"
            className="flex min-w-0 items-center gap-2 overflow-hidden text-[10px] uppercase tracking-[0.18em] text-[#756F66] sm:text-[11px]"
          >
            <Link className="shrink-0 hover:text-[#171512]" to="/">
              Home
            </Link>
            <span>/</span>
            <Link className="shrink-0 hover:text-[#171512]" to="/shop">
              Shop
            </Link>
            <span>/</span>
            <span className="min-w-0 truncate">{category} / {product.title}</span>
          </nav>
        </Container>
      </div>

      <Container className="grid min-w-0 grid-cols-1 items-start gap-8 py-8 sm:py-12 lg:grid-cols-12 lg:gap-12">
        <section
          aria-label="Product gallery"
          className="flex min-w-0 flex-col-reverse gap-3.5 sm:flex-row sm:gap-4 lg:col-span-7"
        >
          <div className="flex w-full max-w-full shrink-0 gap-2.5 overflow-x-auto pb-1 sm:w-auto sm:max-w-none sm:flex-col sm:overflow-visible sm:pb-0">
            {gallery.map((image, index) => (
              <Button
                key={`${image}-${index}`}
                btnText={
                  <Image
                    imgSrc={image}
                    imgAlt={`${product.title}, view ${index + 1}`}
                    className="h-full w-full object-contain mix-blend-multiply"
                    style={{ width: "100%" }}
                  />
                }
                aria-label={`Show product image ${index + 1}`}
                aria-pressed={activeImageIndex === index}
                onClick={() => setActiveImageIndex(index)}
                className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl border bg-[#F3F1ED] p-2 sm:h-20 sm:w-20 ${
                  activeImageIndex === index ? "border-[#171512]" : "border-[#E6E1D8]"
                }`}
              />
            ))}
          </div>

          <div className="relative flex aspect-square min-w-0 flex-1 items-center justify-center overflow-hidden rounded-2xl border border-[#E6E1D8] bg-[#F3F1ED] p-6 sm:p-10">
            {gallery[activeImageIndex] && (
              <Image
                imgSrc={gallery[activeImageIndex]}
                imgAlt={product.title}
                className="max-h-full max-w-full object-contain mix-blend-multiply"
                style={{ width: "100%" }}
              />
            )}
            {Number(product.discountPercentage) >= 5 && (
              <span className="absolute left-3 top-3 rounded-full bg-[#171512] px-3 py-1 text-[11px] font-medium text-white">
                −{Math.round(Number(product.discountPercentage))}%
              </span>
            )}
            <span className="absolute right-3 top-3 rounded-full border border-[#E6E1D8] bg-white/90 px-3 py-1 text-[10px] tracking-[0.14em] text-[#57524B]">
              {gallery.length ? activeImageIndex + 1 : 0} / {gallery.length}
            </span>
            {gallery.length > 1 && (
              <div className="absolute inset-x-3 inset-y-0 flex items-center justify-between">
                <Button
                  btnText={<FiChevronLeft aria-hidden="true" className="h-4 w-4" />}
                  aria-label="Previous image"
                  onClick={() => setActiveImageIndex((activeImageIndex - 1 + gallery.length) % gallery.length)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DFD7] bg-white text-[#171512]"
                />
                <Button
                  btnText={<FiChevronRight aria-hidden="true" className="h-4 w-4" />}
                  aria-label="Next image"
                  onClick={() => setActiveImageIndex((activeImageIndex + 1) % gallery.length)}
                  className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DFD7] bg-white text-[#171512]"
                />
              </div>
            )}
          </div>
        </section>

        <section className="min-w-0 space-y-5 lg:sticky lg:top-6 lg:col-span-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <p className="text-[11px] font-medium uppercase tracking-[0.22em] text-[#C32929]">
              {product.brand || "UOMO ATELIER"} <span className="text-[#A39E96]">•</span> {category}
            </p>
            <a
              href="#product-reviews"
              onClick={(event) => {
                event.preventDefault();
                document.getElementById("product-reviews")?.scrollIntoView({ behavior: "smooth" });
                setActiveTab("reviews");
              }}
              className="inline-flex shrink-0 items-center gap-1 text-xs text-[#57524B] hover:text-[#C32929]"
            >
              <IoStar aria-hidden="true" className="text-[#A67C3D]" />
              {averageRating.toFixed(1)} ({allReviews.length} reviews)
            </a>
          </div>

          <div>
            <h1 className="text-2xl font-medium leading-snug tracking-tight text-[#171512] sm:text-3xl">
              {product.title}
            </h1>
            <div className="mt-3 flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <span className="text-2xl font-semibold text-[#171512]">${currentPrice.toFixed(2)}</span>
              {currentPrice < originalPrice && (
                <span className="text-sm text-[#9A948B] line-through">${originalPrice.toFixed(2)}</span>
              )}
              <span className="rounded-full border border-[#E6E1D8] bg-[#F7F5F2] px-3 py-0.5 text-[10px] uppercase tracking-[0.14em] text-[#171512]">
                In stock ({product.stock || 24} ready)
              </span>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[#57524B] sm:text-sm">
            {product.description || "A considered piece, shaped with enduring materials and refined proportions."}
          </p>

          <div className="space-y-4 border-y border-[#E8E4DD] py-4">
            <fieldset>
              <legend className="mb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#756F66]">
                Size / Format
              </legend>
              <div className="flex flex-wrap gap-2">
                {sizes.map((size) => (
                  <Button
                    key={size}
                    btnText={size}
                    aria-pressed={selectedSize === size}
                    onClick={() => setOption(setSelectedSize, size)}
                    className={`min-w-10 rounded-full border px-3 py-2 text-xs transition-colors duration-200 ${
                      selectedSize === size
                        ? "border-[#171512] bg-[#171512] text-white"
                        : "border-[#E4DFD7] bg-white text-[#171512]"
                    }`}
                  />
                ))}
              </div>
            </fieldset>

            <fieldset>
              <legend className="mb-2 text-[10px] font-medium uppercase tracking-[0.18em] text-[#756F66]">
                Finish
              </legend>
              <div className="flex flex-wrap gap-2">
                {colors.map((color) => (
                  <Button
                    key={color}
                    btnText={color}
                    aria-pressed={selectedColor === color}
                    onClick={() => setOption(setSelectedColor, color)}
                    className={`rounded-full border px-3 py-2 text-xs transition-colors duration-200 ${
                      selectedColor === color
                        ? "border-[#171512] bg-[#171512] text-white"
                        : "border-[#E4DFD7] bg-white text-[#171512]"
                    }`}
                  />
                ))}
              </div>
            </fieldset>
            <p className="text-[11px] leading-relaxed text-[#756F66]">
              Complimentary express dispatch on orders over $150. Order within 4 hours for today’s
              dispatch.
            </p>
          </div>

          <div className="space-y-3 pt-1">
            <div className="flex items-stretch gap-3">
              <div className="flex shrink-0 items-center rounded-full border border-[#DCD7CF] px-2">
                <Button
                  btnText="−"
                  aria-label="Decrease quantity"
                  onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                  className="h-10 w-8 text-lg text-[#57524B]"
                />
                <span className="w-6 text-center text-xs tabular-nums">{quantity}</span>
                <Button
                  btnText="+"
                  aria-label="Increase quantity"
                  onClick={() => setQuantity((current) => Math.min(Number(product.stock) || 99, current + 1))}
                  className="h-10 w-8 text-lg text-[#57524B]"
                />
              </div>
              <Button
                btnText={added ? <>Added to cart <FiCheck aria-hidden="true" /></> : "Add to cart"}
                onClick={handleAddToCart}
                className="flex min-w-0 flex-1 items-center justify-center gap-2 rounded-full bg-[#171512] px-3 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors duration-200 hover:bg-[#C32929] sm:text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <Button
                btnText={
                  <>
                    {isWishlisted ? (
                      <IoHeart aria-hidden="true" className="text-[#9F1D2B]" />
                    ) : (
                      <IoHeartOutline aria-hidden="true" />
                    )}
                    {isWishlisted ? "Saved in wishlist" : "Add to wishlist"}
                  </>
                }
                aria-pressed={isWishlisted}
                onClick={() => toggleWishlist(product.id)}
                className="flex min-w-0 items-center justify-center gap-2 rounded-full border border-[#DCD7CF] px-2 py-3 text-[10px] font-medium text-[#171512] sm:text-xs"
              />
              <Button
                btnText={shareCopied ? "Link copied ✓" : <><FiShare2 aria-hidden="true" /> Share piece</>}
                onClick={handleShare}
                className="flex min-w-0 items-center justify-center gap-2 rounded-full border border-[#DCD7CF] px-2 py-3 text-[10px] font-medium text-[#171512] sm:text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2 border-t border-[#E8E4DD] pt-4 text-center">
            {["Complimentary shipping $150+", "14-day easy returns", "2-year authenticity warranty"].map(
              (assurance) => (
                <p key={assurance} className="text-[9px] uppercase leading-relaxed tracking-[0.12em] text-[#57524B] sm:text-[10px]">
                  {assurance}
                </p>
              ),
            )}
          </div>
        </section>
      </Container>

      <section className="border-t border-[#E8E4DD] py-8 sm:py-12">
        <Container>
          <div className="flex w-full max-w-full gap-5 overflow-x-auto border-b border-[#E8E4DD] pb-3 sm:gap-8">
            {[
              ["description", "Description & craft"],
              ["specifications", "Specifications & care"],
              ["reviews", `Client reviews (${allReviews.length})`],
            ].map(([id, label]) => (
              <Button
                key={id}
                btnText={label}
                aria-pressed={activeTab === id}
                onClick={() => setActiveTab(id)}
                className={`shrink-0 border-b pb-3 text-[10px] font-medium uppercase tracking-[0.14em] transition-colors duration-200 sm:text-xs ${
                  activeTab === id
                    ? "border-[#171512] text-[#171512]"
                    : "border-transparent text-[#756F66] hover:text-[#C32929]"
                }`}
              />
            ))}
          </div>

          {activeTab === "description" && (
            <div className="max-w-3xl py-6">
              <p className="text-xs leading-7 text-[#57524B] sm:text-sm">
                {product.description || "A considered piece from the UOMO archive, selected for its enduring materials and precise proportions."}
              </p>
              <h2 className="mt-6 text-sm font-medium text-[#171512]">A considered everyday piece</h2>
              <p className="mt-2 text-xs leading-7 text-[#57524B] sm:text-sm">
                Designed to move easily through the wardrobe, this piece balances thoughtful detail,
                lasting construction, and a quiet point of view.
              </p>
            </div>
          )}

          {activeTab === "specifications" && (
            <dl className="grid max-w-3xl grid-cols-1 divide-y divide-[#E8E4DD] py-3 sm:grid-cols-2 sm:gap-x-10 sm:divide-y-0">
              {[
                ["Brand", product.brand || "UOMO Archive"],
                ["Category", category],
                ["Reference", product.sku || product.id || "UOMO-ARCHIVE"],
                ["Weight", product.weight ? `${product.weight} g` : "See product label"],
                ["Dimensions", product.dimensions ? Object.values(product.dimensions).join(" × ") : "Designed for daily use"],
                ["Warranty & returns", "2-year authenticity warranty · 14-day returns"],
              ].map(([label, value]) => (
                <div key={label} className="flex min-w-0 justify-between gap-4 border-b border-[#E8E4DD] py-3 text-xs">
                  <dt className="shrink-0 text-[#756F66]">{label}</dt>
                  <dd className="min-w-0 break-words text-right capitalize text-[#171512]">{String(value)}</dd>
                </div>
              ))}
            </dl>
          )}

          {activeTab === "reviews" && (
            <div id="product-reviews" className="grid min-w-0 gap-8 py-6 lg:grid-cols-2">
              <div className="min-w-0">
                <div className="mb-5 flex items-center justify-between gap-3">
                  <h2 className="text-base font-medium text-[#171512]">Client reviews</h2>
                  <p className="shrink-0 text-xs text-[#756F66]">
                    <span className="text-[#A67C3D]">★</span> {averageRating.toFixed(1)} / 5
                  </p>
                </div>
                {allReviews.length ? (
                  <div className="space-y-5">
                    {allReviews.map((review, index) => (
                      <article key={review.id || `${review.reviewerName}-${index}`} className="border-b border-[#E8E4DD] pb-5">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <h3 className="text-sm font-medium text-[#171512]">
                              {review.headline || review.title || review.reviewerName || review.name || "Verified client"}
                            </h3>
                            <p className="mt-1 text-[11px] text-[#756F66]">
                              {review.reviewerName || review.name || "UOMO client"} · {formatReviewDate(review.date)}
                            </p>
                          </div>
                          <p className="shrink-0 text-xs text-[#A67C3D]" aria-label={`${review.rating || 5} out of 5 stars`}>
                            {"★".repeat(Math.min(5, Math.max(1, Number(review.rating) || 5)))}
                          </p>
                        </div>
                        <p className="mt-3 text-xs leading-relaxed text-[#57524B]">
                          {review.comment || review.body || "A considered addition to my wardrobe."}
                        </p>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs leading-relaxed text-[#756F66]">Be the first to share your experience with this piece.</p>
                )}
              </div>

              <form onSubmit={handleReviewSubmit} className="min-w-0 space-y-3">
                <h2 className="text-base font-medium text-[#171512]">Write a review</h2>
                <div>
                  <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#756F66]">Your rating</p>
                  <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((rating) => (
                      <Button
                        key={rating}
                        btnText={<IoStar aria-hidden="true" />}
                        aria-label={`Rate ${rating} out of 5`}
                        aria-pressed={reviewRating === rating}
                        onClick={() => setReviewRating(rating)}
                        className={`p-1 text-lg ${rating <= reviewRating ? "text-[#A67C3D]" : "text-[#DCD7CF]"}`}
                      />
                    ))}
                  </div>
                </div>
                <input
                  name="name"
                  required
                  autoComplete="name"
                  placeholder="Your name"
                  value={reviewForm.name}
                  onChange={(event) => setReviewForm({ ...reviewForm, name: event.target.value })}
                  className="w-full min-w-0 border border-[#DCD7CF] px-3 py-2.5 text-xs outline-none focus:border-[#171512]"
                />
                <input
                  name="headline"
                  placeholder="Review headline (optional)"
                  value={reviewForm.headline}
                  onChange={(event) => setReviewForm({ ...reviewForm, headline: event.target.value })}
                  className="w-full min-w-0 border border-[#DCD7CF] px-3 py-2.5 text-xs outline-none focus:border-[#171512]"
                />
                <textarea
                  name="comment"
                  required
                  rows={4}
                  placeholder="Share your thoughts on the piece"
                  value={reviewForm.comment}
                  onChange={(event) => setReviewForm({ ...reviewForm, comment: event.target.value })}
                  className="w-full min-w-0 resize-y border border-[#DCD7CF] px-3 py-2.5 text-xs leading-relaxed outline-none focus:border-[#171512]"
                />
                <Button
                  type="submit"
                  btnText="Submit review"
                  className="rounded-full bg-[#171512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors duration-200 hover:bg-[#C32929]"
                />
              </form>
            </div>
          )}
        </Container>
      </section>

      {relatedProducts.length > 0 && (
        <section className="border-t border-[#E8E4DD] py-10 sm:py-14">
          <Container>
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">Curated pairings</p>
                <h2 className="mt-1.5 text-xl font-medium text-[#171512] sm:text-2xl">You may also appreciate</h2>
              </div>
              <Link to="/shop" className="border-b border-[#171512] pb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] hover:border-[#C32929] hover:text-[#C32929]">
                View the archive →
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {relatedProducts.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </Container>
        </section>
      )}
    </main>
  );
};

export default ProductDetails;
