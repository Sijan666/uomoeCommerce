import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../Button";
import Container from "../Container";
import ProductCard from "../ProductCard";
import { useShop } from "../../context/ShopContext";

const tabs = ["ALL", "NEW ARRIVALS", "BEST SELLERS", "TOP RATED"];
const fashionCategories = [
  "womens-dresses",
  "mens-shirts",
  "womens-bags",
  "mens-watches",
  "sunglasses",
  "fragrances",
  "beauty",
];

const sortForTab = (products, tab) => {
  const copy = [...products];

  if (tab === "NEW ARRIVALS") {
    return copy.sort((a, b) => Number(b.id) - Number(a.id));
  }

  if (tab === "BEST SELLERS") {
    return copy.sort((a, b) => {
      const scoreA = Number(a.rating || 0) + Number(a.discountPercentage || 0) / 100;
      const scoreB = Number(b.rating || 0) + Number(b.discountPercentage || 0) / 100;
      return scoreB - scoreA;
    });
  }

  if (tab === "TOP RATED") {
    return copy.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
  }

  return copy;
};

const selectCuratedProducts = (products, tab) => {
  const rankedProducts = sortForTab(products, tab);
  const categoryGroups = fashionCategories.map((category) =>
    rankedProducts.filter((product) => product.category === category),
  );
  const selected = [];
  let index = 0;

  while (selected.length < 8 && categoryGroups.some((group) => group[index])) {
    categoryGroups.forEach((group) => {
      if (group[index] && selected.length < 8) selected.push(group[index]);
    });
    index += 1;
  }

  if (selected.length < 8) {
    rankedProducts.forEach((product) => {
      if (selected.length < 8 && !selected.some((item) => item.id === product.id)) {
        selected.push(product);
      }
    });
  }

  return selected;
};

const TrendProduct = () => {
  const { products } = useShop();
  const [activeTab, setActiveTab] = useState("ALL");
  const featuredProducts = useMemo(
    () => selectCuratedProducts(products, activeTab),
    [products, activeTab],
  );

  return (
    <section id="trendyProduct" className="py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="flex min-w-0 flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C32929]">
              02 — CURATED SELECTION
            </p>
            <h2 className="mt-1.5 text-2xl font-medium tracking-tight text-[#171512] sm:text-3xl">
              TRENDY EDIT
            </h2>
          </div>

          <div className="flex min-w-0 flex-wrap gap-2 lg:justify-end">
            {tabs.map((tab) => (
              <Button
                key={tab}
                btnText={tab}
                onClick={() => setActiveTab(tab)}
                aria-pressed={activeTab === tab}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 text-[11px] font-medium uppercase tracking-[0.14em] transition-colors duration-200 ${
                  activeTab === tab
                    ? "border-[#171512] bg-[#171512] text-white"
                    : "border-[#E4DFD7] bg-transparent text-[#57524B] hover:border-[#171512] hover:text-[#171512]"
                }`}
              />
            ))}
          </div>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-9 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {featuredProducts.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-[#E8E4DD] pt-6 sm:mt-10 sm:flex-row sm:items-center">
          <p className="text-xs text-[#756F66]">
            Showing curated seasonal highlights across womenswear, menswear &amp; accessories.
          </p>
          <Link
            to="/shop"
            className="shrink-0 border-b border-[#171512] pb-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#171512] transition-colors duration-200 hover:border-[#C32929] hover:text-[#C32929]"
          >
            VIEW ALL PRODUCTS →
          </Link>
        </div>
      </Container>
    </section>
  );
};

export default TrendProduct;
