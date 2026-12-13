import React, { useMemo } from "react";
import { Link } from "react-router-dom";
import Container from "../Container";
import ProductCard from "../ProductCard";
import { useShop } from "../../context/ShopContext";

const categoryOrder = [
  ["mens-watches", "womens-watches"],
  ["womens-bags"],
  ["fragrances"],
  ["mens-shirts", "womens-dresses", "tops", "sunglasses"],
];

const selectLimitedPieces = (products) => {
  const rankedProducts = [...products].sort(
    (first, second) => Number(second.rating || 0) - Number(first.rating || 0),
  );
  const selected = [];

  categoryOrder.forEach((categories) => {
    const match = rankedProducts.find(
      (product) =>
        categories.includes(product.category) &&
        !selected.some((selectedProduct) => selectedProduct.id === product.id),
    );

    if (match) selected.push(match);
  });

  rankedProducts.forEach((product) => {
    if (selected.length < 4 && !selected.some((item) => item.id === product.id)) {
      selected.push(product);
    }
  });

  return selected.slice(0, 4);
};

const LimitedEdition = () => {
  const { products } = useShop();
  const limitedPieces = useMemo(() => selectLimitedPieces(products), [products]);

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C32929]">
              05 — LIMITED RELEASE
            </p>
            <h2 className="mt-1.5 text-2xl font-medium tracking-tight text-[#171512] sm:text-3xl">
              LIMITED EDITION
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 border-b border-[#171512] pb-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#171512] transition-colors duration-200 hover:border-[#C32929] hover:text-[#C32929]"
          >
            VIEW FULL ARCHIVE →
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-9 sm:gap-5 md:grid-cols-3 lg:grid-cols-4 lg:gap-6">
          {limitedPieces.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </Container>
    </section>
  );
};

export default LimitedEdition;
