import React, { useEffect, useMemo, useRef, useState } from "react";
import { FiGrid, FiList, FiSearch } from "react-icons/fi";
import { IoClose, IoHeart, IoHeartOutline } from "react-icons/io5";
import { Link, useSearchParams } from "react-router-dom";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import ProductCard from "../ProductCard";
import { useShop } from "../../context/ShopContext";

const sizeOptions = ["Standard", "S", "M", "L", "XL", "38", "39", "40", "41", "42", "43"];

const normalize = (value) =>
  String(value || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const formatCategory = (category) =>
  String(category || "")
    .replaceAll("-", " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());

const effectivePrice = (product) => Number(product.offerPrice ?? product.price) || 0;

const matchesCategory = (product, categoryQuery) => {
  const category = normalize(product.category);

  if (!categoryQuery) return true;
  if (categoryQuery === "womenswear") return category.startsWith("womens-");
  if (categoryQuery === "menswear") return category.startsWith("mens-");
  if (categoryQuery === "accessories") {
    return ["womens-bags", "mens-watches", "womens-watches", "sunglasses"].includes(category);
  }

  return category === normalize(categoryQuery);
};

const matchesSearch = (product, query) => {
  const normalizedQuery = query.trim().toLowerCase();
  if (!normalizedQuery) return true;

  return [product.title, product.brand, product.category, ...(product.tags || [])]
    .filter(Boolean)
    .some((value) => String(value).toLowerCase().includes(normalizedQuery));
};

const matchesSize = (product, size) => {
  if (size === "All") return true;

  const category = normalize(product.category);
  const values = [...(product.sizes || []), ...(product.tags || [])].map((value) =>
    normalize(value),
  );
  const requested = normalize(size);

  if (values.includes(requested)) return true;
  if (size === "Standard") {
    return (
      values.some((value) => value.includes("standard") || value.includes("one-size")) ||
      /bags|watches|sunglasses|fragrances|beauty/.test(category)
    );
  }

  if (["S", "M", "L", "XL"].includes(size)) {
    return (
      values.includes(requested) ||
      /shirts|dresses|tops|sweatshirts|hoodies|jackets|trousers/.test(category)
    );
  }

  return values.includes(requested) || /shoes|footwear/.test(category);
};

const FilterCards = ({
  products,
  categories,
  brands,
  selectedCategory,
  onSelectCategory,
  minCatalogPrice,
  maxCatalogPrice,
  maxPrice,
  setMaxPrice,
  selectedBrand,
  setSelectedBrand,
  selectedSize,
  setSelectedSize,
  totalCount,
  filteredCount,
  hasFilters,
  resetAllFilters,
}) => (
  <div className="flex flex-col gap-4">
    <section className="rounded-xl border border-[#EAEAEA] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.02)] sm:p-5">
      <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#171512]">
        CATEGORIES
      </h2>
      <ul className="shop-filter-scrollbar max-h-[215px] space-y-0.5 overflow-y-auto pr-1">
        <li>
          <Button
            btnText={
              <>
                <span className="min-w-0 truncate">All Collections</span>
                <span className="shrink-0">{totalCount}</span>
              </>
            }
            onClick={() => onSelectCategory("")}
            aria-pressed={!selectedCategory}
            className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors duration-150 ${
              !selectedCategory
                ? "bg-[#FDF1F1] font-semibold text-[#C32929]"
                : "text-[#3A3631] hover:bg-[#F7F5F2]"
            }`}
          />
        </li>
        {categories.map((category) => {
          const count = products.filter(
            (product) => normalize(product.category) === normalize(category),
          ).length;
          const active = normalize(selectedCategory) === normalize(category);

          return (
            <li key={category}>
              <Button
                btnText={
                  <>
                    <span className="truncate">{formatCategory(category)}</span>
                    <span className="shrink-0">{count}</span>
                  </>
                }
                onClick={() => onSelectCategory(active ? "" : category)}
                aria-pressed={active}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors duration-150 ${
                  active
                    ? "bg-[#FDF1F1] font-semibold text-[#C32929]"
                    : "text-[#3A3631] hover:bg-[#F7F5F2]"
                }`}
              />
            </li>
          );
        })}
      </ul>
    </section>

    <section className="rounded-xl border border-[#EAEAEA] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.02)] sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-[#171512]">
          MAX PRICE
        </h2>
        <span className="rounded-md bg-[#FDF1F1] px-2.5 py-1 text-[11px] font-bold tabular-nums text-[#C32929]">
          ${maxPrice.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
        </span>
      </div>
      <input
        type="range"
        min={minCatalogPrice}
        max={maxCatalogPrice}
        value={maxPrice}
        onChange={(event) => setMaxPrice(Number(event.target.value))}
        aria-label="Maximum price"
        style={{
          background: `linear-gradient(to right, #C32929 ${Math.min(100, (maxPrice / maxCatalogPrice) * 100)}%, #E5E7EB ${Math.min(100, (maxPrice / maxCatalogPrice) * 100)}%)`,
        }}
        className="shop-price-range h-1 w-full cursor-pointer appearance-none rounded-full"
      />
      <div className="mt-2.5 flex items-center justify-between text-[11px] tabular-nums text-[#756F66]">
        <span>$0</span>
        <span>${Math.round(maxCatalogPrice / 2).toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
        <span>${maxCatalogPrice.toLocaleString("en-US", { minimumFractionDigits: 2 })}</span>
      </div>
    </section>

    <section className="rounded-xl border border-[#EAEAEA] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.02)] sm:p-5">
      <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#171512]">
        BRANDS
      </h2>
      <ul className="shop-filter-scrollbar max-h-[205px] space-y-0.5 overflow-y-auto pr-1">
        <li>
          <Button
            btnText={
              <>
                <span className="min-w-0 truncate">All Brands</span>
                <span className="shrink-0">{!selectedBrand ? "✓" : ""}</span>
              </>
            }
            onClick={() => setSelectedBrand("")}
            aria-pressed={!selectedBrand}
            className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors duration-150 ${
              !selectedBrand
                ? "bg-[#FDF1F1] font-semibold text-[#C32929]"
                : "text-[#3A3631] hover:bg-[#F7F5F2]"
            }`}
          />
        </li>
        {brands.map((brand) => {
          const active = selectedBrand === brand;
          const count = products.filter((product) => product.brand === brand).length;

          return (
            <li key={brand}>
              <Button
                btnText={
                  <>
                    <span className="truncate">{brand}</span>
                    <span className="shrink-0">{active ? "✓" : count}</span>
                  </>
                }
                onClick={() => setSelectedBrand(active ? "" : brand)}
                aria-pressed={active}
                className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-xs transition-colors duration-150 ${
                  active
                    ? "bg-[#FDF1F1] font-semibold text-[#C32929]"
                    : "text-[#3A3631] hover:bg-[#F7F5F2]"
                }`}
              />
            </li>
          );
        })}
      </ul>
    </section>

    <section className="rounded-xl border border-[#EAEAEA] bg-white p-4 shadow-[0_1px_3px_rgba(0,0,0,0.02)] sm:p-5">
      <h2 className="mb-3 text-[11px] font-bold uppercase tracking-[0.12em] text-[#171512]">
        SIZES
      </h2>
      <div className="flex flex-wrap gap-2">
        {["All", ...sizeOptions].map((size) => {
          const active = selectedSize === size;

          return (
            <Button
              key={size}
              btnText={size}
              onClick={() => setSelectedSize(size)}
              aria-pressed={active}
              className={`rounded-md border px-3 py-1.5 text-xs transition-colors duration-150 ${
                active
                  ? "border-[#C32929] bg-[#C32929] font-semibold text-white"
                  : "min-w-[38px] border-[#E4E4E7] bg-white px-2.5 text-center text-[#3A3631] hover:border-[#171512]"
              }`}
            />
          );
        })}
      </div>
    </section>

    {hasFilters && (
      <Button
        btnText="RESET ALL FILTERS"
        onClick={resetAllFilters}
        className="border-b border-[#C32929] pb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#C32929]"
      />
    )}
    <p className="sr-only" aria-live="polite">
      {filteredCount} products match your filters.
    </p>
  </div>
);

const Shop = () => {
  const { products, categories: shopCategories, wishlist, addToCart, toggleWishlist } = useShop();
  const [searchParams, setSearchParams] = useSearchParams();
  const gridRef = useRef(null);
  const [maxPrice, setMaxPrice] = useState(null);
  const [selectedBrand, setSelectedBrand] = useState("");
  const [selectedSize, setSelectedSize] = useState("All");
  const [sort, setSort] = useState("Default / Featured");
  const [viewMode, setViewMode] = useState("grid");
  const [currentPage, setCurrentPage] = useState(1);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [addedProductId, setAddedProductId] = useState(null);
  const itemsPerPage = 12;
  const categoryQuery = searchParams.get("category") || "";
  const searchQuery = searchParams.get("search") || "";
  const categories = shopCategories.length
    ? shopCategories
    : [...new Set(products.map((product) => product.category).filter(Boolean))];
  const catalogPrices = products.map(effectivePrice).filter((price) => price >= 0);
  const minCatalogPrice = Math.floor(Math.min(...catalogPrices, 0));
  const computedMaxPrice = Math.ceil(Math.max(...catalogPrices, 100));
  const maxCatalogPrice = Math.max(computedMaxPrice, minCatalogPrice + 1);
  const activeMaxPrice = maxPrice == null ? maxCatalogPrice : maxPrice;
  const brands = [...new Set(products.map((product) => product.brand).filter(Boolean))].sort(
    (first, second) => first.localeCompare(second),
  );

  const setCategoryQuery = (category) => {
    const nextParams = new URLSearchParams(searchParams);

    if (category) nextParams.set("category", normalize(category));
    else nextParams.delete("category");

    setSearchParams(nextParams);
  };

  const setSearchQuery = (value) => {
    const nextParams = new URLSearchParams(searchParams);
    const normalizedQuery = value.trim();

    if (normalizedQuery) nextParams.set("search", normalizedQuery);
    else nextParams.delete("search");

    setSearchParams(nextParams, { replace: true });
  };

  const filteredProducts = useMemo(
    () =>
      products.filter(
        (product) =>
          matchesCategory(product, categoryQuery) &&
          matchesSearch(product, searchQuery) &&
          effectivePrice(product) <= activeMaxPrice &&
          (!selectedBrand || product.brand === selectedBrand) &&
          matchesSize(product, selectedSize),
      ),
    [products, categoryQuery, searchQuery, activeMaxPrice, selectedBrand, selectedSize],
  );

  const sortedProducts = useMemo(() => {
    const sorted = [...filteredProducts];

    if (sort === "Price: Low to High") {
      sorted.sort((first, second) => effectivePrice(first) - effectivePrice(second));
    } else if (sort === "Price: High to Low") {
      sorted.sort((first, second) => effectivePrice(second) - effectivePrice(first));
    } else if (sort === "Top Rated") {
      sorted.sort((first, second) => Number(second.rating || 0) - Number(first.rating || 0));
    } else if (sort === "Biggest Discount") {
      sorted.sort(
        (first, second) =>
          Number(second.discountPercentage || 0) - Number(first.discountPercentage || 0),
      );
    } else {
      sorted.sort((first, second) => Number(second.rating || 0) - Number(first.rating || 0));
    }

    return sorted;
  }, [filteredProducts, sort]);

  const totalPages = Math.max(1, Math.ceil(sortedProducts.length / itemsPerPage));
  const page = Math.min(currentPage, totalPages);
  const startItem = sortedProducts.length ? (page - 1) * itemsPerPage + 1 : 0;
  const endItem = Math.min(page * itemsPerPage, sortedProducts.length);
  const pageProducts = sortedProducts.slice(startItem - 1, endItem);
  const hasFilters = Boolean(
    categoryQuery ||
      searchQuery ||
      selectedBrand ||
      selectedSize !== "All" ||
      activeMaxPrice < maxCatalogPrice,
  );

  const resetAllFilters = () => {
    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete("category");
    nextParams.delete("search");
    setSearchParams(nextParams);
    setMaxPrice(null);
    setSelectedBrand("");
    setSelectedSize("All");
    setCurrentPage(1);
  };

  const changePage = (nextPage) => {
    setCurrentPage(nextPage);
    gridRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const addProduct = (product) => {
    addToCart(product, { quantity: 1 });
    setAddedProductId(product.id);
    window.setTimeout(() => setAddedProductId(null), 1400);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [categoryQuery, searchQuery, activeMaxPrice, selectedBrand, selectedSize, sort]);

  useEffect(() => {
    if (!drawerOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [drawerOpen]);

  const filterProps = {
    products,
    categories,
    brands,
    selectedCategory: categoryQuery,
    onSelectCategory: setCategoryQuery,
    minCatalogPrice,
    maxCatalogPrice,
    maxPrice: activeMaxPrice,
    setMaxPrice,
    selectedBrand,
    setSelectedBrand,
    selectedSize,
    setSelectedSize,
    totalCount: products.length,
    filteredCount: filteredProducts.length,
    hasFilters,
    resetAllFilters,
  };

  return (
    <main className="min-h-screen min-w-0 bg-[#F8F9FA] py-6 sm:py-10">
      <style>{`
        .shop-price-range::-webkit-slider-thumb {
          appearance: none;
          width: 15px;
          height: 15px;
          border: 3px solid #ffffff;
          border-radius: 9999px;
          background: #c32929;
          box-shadow: 0 0 0 1px #c32929;
        }
        .shop-price-range::-moz-range-thumb {
          width: 11px;
          height: 11px;
          border: 3px solid #ffffff;
          border-radius: 9999px;
          background: #c32929;
          box-shadow: 0 0 0 1px #c32929;
        }
        .shop-filter-scrollbar {
          scrollbar-width: thin;
          scrollbar-color: #d8d4ce transparent;
        }
        .shop-filter-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .shop-filter-scrollbar::-webkit-scrollbar-thumb {
          border-radius: 9999px;
          background: #d8d4ce;
        }
      `}</style>
      <Container>
        <p className="mb-4 text-[11px] uppercase tracking-[0.18em] text-[#756F66]">
          HOME / SHOP
        </p>
      </Container>

      <Container className="grid grid-cols-1 items-start gap-5 lg:grid-cols-12 lg:gap-6">
        <aside className="hidden self-start lg:col-span-3 lg:flex lg:flex-col lg:gap-4">
          <FilterCards {...filterProps} />
        </aside>

        <section className="min-w-0 lg:col-span-9">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#EAEAEA] bg-white px-3.5 py-2.5 shadow-[0_1px_3px_rgba(0,0,0,0.02)] sm:px-4">
            <div className="flex min-w-0 flex-wrap items-center gap-2.5 sm:gap-3">
              <Button
                btnText="FILTERS"
                onClick={() => setDrawerOpen(true)}
                aria-expanded={drawerOpen}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#171512] lg:hidden"
              />
              <div className="inline-flex items-center rounded-lg border border-[#E4E4E7] bg-white p-0.5">
                <Button
                  btnText={<FiGrid aria-hidden="true" className="h-4 w-4" />}
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  className={`flex items-center justify-center rounded-md p-1.5 ${
                    viewMode === "grid" ? "bg-[#C32929] text-white" : "text-[#756F66]"
                  }`}
                />
                <Button
                  btnText={<FiList aria-hidden="true" className="h-4 w-4" />}
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  className={`flex items-center justify-center rounded-md p-1.5 ${
                    viewMode === "list" ? "bg-[#C32929] text-white" : "text-[#756F66]"
                  }`}
                />
              </div>
              <p className="min-w-0 text-xs text-[#57524B]">
                Showing {startItem}–{endItem} of {filteredProducts.length} products
              </p>
              <label className="flex min-w-0 w-full max-w-full items-center gap-2 border-b border-[#DCD7CF] pb-1 focus-within:border-[#171512] sm:w-auto sm:max-w-[220px]">
                <FiSearch aria-hidden="true" className="h-3.5 w-3.5 shrink-0 text-[#756F66]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(event) => setSearchQuery(event.target.value)}
                  placeholder="Search the archive"
                  aria-label="Search products"
                  className="w-full min-w-0 bg-transparent text-xs outline-none placeholder:text-[#9A948B]"
                />
              </label>
            </div>

            <label className="ml-auto flex min-w-0 items-center gap-2 sm:ml-0">
              <span className="hidden text-xs text-[#756F66] sm:inline">Sort By:</span>
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className="w-full min-w-0 max-w-[min(60vw,220px)] rounded-lg border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#171512] outline-none focus:border-[#171512]"
              >
                {[
                  "Default / Featured",
                  "Price: Low to High",
                  "Price: High to Low",
                  "Top Rated",
                  "Biggest Discount",
                ].map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div ref={gridRef}>
            {pageProducts.length === 0 ? (
              <div className="rounded-2xl border border-[#E6E1D8] bg-white p-10 text-center">
                <h2 className="text-lg font-medium text-[#171512]">No pieces found</h2>
                <p className="mt-2 text-xs text-[#756F66]">
                  Adjust the filters to explore the complete collection.
                </p>
                <Button
                  btnText="CLEAR ALL FILTERS"
                  onClick={resetAllFilters}
                  className="mt-5 rounded-full bg-[#171512] px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors duration-200 hover:bg-[#C32929]"
                />
              </div>
            ) : viewMode === "grid" ? (
              <div className="grid grid-cols-2 gap-3.5 sm:gap-4 md:grid-cols-3 xl:grid-cols-4">
                {pageProducts.map((product) => (
                  <ProductCard key={product.id} product={product} className="h-full" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 gap-3.5">
                {pageProducts.map((product) => {
                  const image = product.images?.[0] || product.thumbnail;
                  const wishlisted = wishlist.includes(product.id);
                  const originalPrice = Number(product.price) || 0;
                  const discountPercentage = Number(product.discountPercentage) || 0;
                  const price = Number(
                    product.offerPrice ??
                      (discountPercentage
                        ? originalPrice * (1 - discountPercentage / 100)
                        : originalPrice),
                  );
                  const hasSavings = price < originalPrice;

                  return (
                    <article
                      key={product.id}
                      className="flex min-w-0 flex-col items-stretch gap-4 rounded-2xl border border-[#EAEAEA] bg-white p-4 sm:flex-row sm:items-center sm:gap-6 sm:p-5"
                    >
                      <div className="relative flex h-44 w-full shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#F3F1ED] p-4 sm:h-40 sm:w-40 md:h-44 md:w-44">
                        <Link
                          to={`/product/${product.slug}`}
                          aria-label={`View ${product.title}`}
                          className="flex h-full w-full items-center justify-center"
                        >
                          {image && (
                            <Image
                              imgSrc={image}
                              imgAlt={product.title}
                              className="h-full w-full object-contain mix-blend-multiply"
                              style={{ width: "100%" }}
                            />
                          )}
                        </Link>
                        {discountPercentage >= 5 && (
                          <span className="absolute left-2.5 top-2.5 rounded-full bg-[#171512] px-2.5 py-0.5 text-[10px] font-medium text-white">
                            −{Math.round(discountPercentage)}%
                          </span>
                        )}
                      </div>

                      <div className="flex min-w-0 flex-1 flex-col justify-between">
                        <div className="flex flex-wrap items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-[#756F66] sm:text-[11px]">
                          <span>{formatCategory(product.category)}</span>
                          <span aria-hidden="true">•</span>
                          <span>{product.brand || "UOMO ARCHIVE"}</span>
                          <span className="font-medium text-[#A67C3D]">
                            ★ {Number(product.rating || 0).toFixed(1)}
                          </span>
                        </div>
                        <Link
                          to={`/product/${product.slug}`}
                          className="mt-1.5 line-clamp-1 text-base font-medium text-[#171512] transition-colors duration-200 hover:text-[#C32929] sm:text-lg"
                        >
                          {product.title}
                        </Link>
                        <p className="mt-2 line-clamp-2 max-w-2xl text-xs leading-relaxed text-[#57524B] sm:text-[13px]">
                          {product.description ||
                            "Crafted with enduring natural materials and refined architectural proportions for everyday permanence."}
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {[product.availabilityStatus || "IN STOCK", "FREE EXPRESS DELIVERY", "14-DAY RETURNS"].map(
                            (assurance) => (
                              <span
                                key={assurance}
                                className="rounded-full border border-[#E6E1D8] bg-[#F7F5F2] px-2.5 py-0.5 text-[10px] uppercase tracking-[0.12em] text-[#57524B]"
                              >
                                {assurance}
                              </span>
                            ),
                          )}
                        </div>
                      </div>

                      <div className="flex shrink-0 flex-col justify-between gap-3 border-t border-[#EAEAEA] pt-3 sm:w-52 sm:border-l sm:border-t-0 sm:pl-6 sm:pt-0">
                        <div>
                          <div className="flex flex-wrap items-baseline gap-2">
                            <p className="text-lg font-semibold text-[#171512] sm:text-xl">
                              ${price.toFixed(2)}
                            </p>
                            {hasSavings && (
                              <p className="text-xs text-[#9A948B] line-through">
                                ${originalPrice.toFixed(2)}
                              </p>
                            )}
                          </div>
                          {hasSavings && (
                            <p className="mt-1 text-[11px] font-medium text-[#C32929]">
                              Save ${(originalPrice - price).toFixed(2)}
                            </p>
                          )}
                        </div>
                        <div className="flex flex-col gap-2">
                        <Button
                          btnText={addedProductId === product.id ? "Added to cart" : "Add to cart"}
                          onClick={() => addProduct(product)}
                          className="flex w-full items-center justify-center gap-2 rounded-full border border-[#171512] bg-[#171512] py-2.5 text-[11px] font-medium text-white transition-colors duration-200 hover:bg-[#C32929]"
                        />
                        <div className="grid grid-cols-2 gap-2">
                          <Button
                            btnText={
                              <span className="flex items-center justify-center gap-1.5">
                                {wishlisted ? (
                                  <IoHeart aria-hidden="true" className="h-3.5 w-3.5 text-[#9F1D2B]" />
                                ) : (
                                  <IoHeartOutline aria-hidden="true" className="h-3.5 w-3.5" />
                                )}
                                <span>{wishlisted ? "Saved" : "Wishlist"}</span>
                              </span>
                            }
                            onClick={() => toggleWishlist(product.id)}
                            aria-pressed={wishlisted}
                            className="flex items-center justify-center rounded-full border border-[#DCD7CF] py-2 text-[11px] font-medium text-[#171512]"
                          />
                          <Link
                            to={`/product/${product.slug}`}
                            className="flex items-center justify-center rounded-full border border-[#DCD7CF] py-2 text-[11px] font-medium text-[#171512]"
                          >
                            Details
                          </Link>
                        </div>
                        </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </div>

          <nav
            aria-label="Product pages"
            className="mt-8 flex flex-wrap items-center justify-center gap-2"
          >
            <Button
              btnText="PREV"
              onClick={() => changePage(Math.max(1, page - 1))}
              disabled={page === 1}
              className="rounded-md border border-[#E4DFD7] bg-white px-3 py-1.5 text-xs text-[#171512] transition-colors duration-150 hover:border-[#171512] disabled:cursor-not-allowed disabled:opacity-40"
            />
            {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
              <Button
                key={pageNumber}
                btnText={pageNumber}
                onClick={() => changePage(pageNumber)}
                aria-current={page === pageNumber ? "page" : undefined}
                className={`rounded-md border px-3 py-1.5 text-xs transition-colors duration-150 ${
                  page === pageNumber
                    ? "border-[#C32929] bg-[#C32929] text-white"
                    : "border-[#E4DFD7] bg-white text-[#171512]"
                }`}
              />
            ))}
            <Button
              btnText="NEXT"
              onClick={() => changePage(Math.min(totalPages, page + 1))}
              disabled={page === totalPages}
              className="rounded-md border border-[#E4DFD7] bg-white px-3 py-1.5 text-xs text-[#171512] transition-colors duration-150 hover:border-[#171512] disabled:cursor-not-allowed disabled:opacity-40"
            />
          </nav>
        </section>
      </Container>

      <div
        className={`fixed inset-0 z-50 flex justify-end lg:hidden ${
          drawerOpen ? "visible" : "invisible pointer-events-none"
        }`}
        role="presentation"
      >
        <div
          className={`absolute inset-0 bg-[#171512]/50 transition-opacity duration-300 ${
            drawerOpen ? "opacity-100" : "opacity-0"
          }`}
          onClick={() => setDrawerOpen(false)}
        />
          <aside
            role="dialog"
            aria-modal="true"
            aria-labelledby="mobile-filter-title"
            className={`relative flex h-full min-w-0 w-full max-w-full flex-col overflow-y-auto bg-[#F8F9FA] p-4 sm:max-w-sm sm:p-5 transition-transform duration-300 ${
              drawerOpen ? "translate-x-0" : "translate-x-full"
            }`}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between gap-4">
              <h2
                id="mobile-filter-title"
                className="text-xs font-bold uppercase tracking-[0.16em] text-[#171512]"
              >
                FILTER ARCHIVE
              </h2>
              <Button
                btnText={<IoClose aria-hidden="true" className="h-5 w-5" />}
                onClick={() => setDrawerOpen(false)}
                aria-label="Close filters"
                className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E4DFD7] bg-white text-[#171512]"
              />
            </div>
            <FilterCards {...filterProps} />
            <div className="sticky bottom-0 mt-auto bg-[#F7F5F2] pt-5">
              <Button
                btnText={`SHOW ${filteredProducts.length} PRODUCTS`}
                onClick={() => setDrawerOpen(false)}
                className="w-full rounded-full bg-[#171512] py-3 text-xs font-semibold uppercase tracking-[0.18em] text-white"
              />
            </div>
          </aside>
      </div>
    </main>
  );
};

export default Shop;
