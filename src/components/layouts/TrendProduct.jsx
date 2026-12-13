import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import Button from "../Button";
import Container from "../Container";
import ProductforTrendy from "../ProductforTrendy";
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
  "tops",
  "womens-shoes",
  "mens-shoes",
  "womens-watches",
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
    rankedProducts.filter((product) => product.category === category)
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
    [products, activeTab]
  );

  return (
    <section id="trendyProduct">
      <div className="py-12 sm:py-16 lg:pb-25 lg:pt-[94px]">
        <Container>
          <div className="text-center">
            <p className="mb-2 text-[10px] font-medium uppercase tracking-[0.2em] text-[#767676] sm:text-[11px]">
              02 — CURATED SELECTION
            </p>
            <h2 className="font-Jost text-xl text-[#222222] sm:text-2xl lg:text-[35px]">
              OUR TRENDY <span className="font-bold">PRODUCTS</span>
            </h2>
          </div>

          <div className="mt-6 sm:mt-[29px]">
            <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 sm:gap-5">
              {tabs.map((tab) => (
                <Button
                  key={tab}
                  btnText={tab}
                  onClick={() => setActiveTab(tab)}
                  aria-pressed={activeTab === tab}
                  className={`border-b-2 pb-1 text-xs font-medium transition-colors sm:text-sm ${
                    activeTab === tab
                      ? "border-[#222222] text-[#222222]"
                      : "border-transparent text-[#767676] hover:text-[#222222]"
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="mt-7 sm:mt-[41px]">
            <div className="grid grid-cols-2 gap-2.5 sm:gap-4 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
              {featuredProducts.map((product) => (
                <ProductforTrendy key={product.id} product={product} />
              ))}
            </div>

            <div className="mt-8 text-center sm:mt-[42px]">
              <Link
                to="/shop"
                className="group inline-flex flex-col items-center font-Jost text-xs font-medium text-[#222222] transition-colors hover:text-[#C32929] sm:text-sm"
              >
                <span>EXPLORE ALL PRODUCTS →</span>
                <span className="mt-1 h-px w-10 bg-current transition-all duration-300 group-hover:w-full" />
              </Link>
            </div>
          </div>
        </Container>
      </div>
    </section>
  );
};

export default TrendProduct;
