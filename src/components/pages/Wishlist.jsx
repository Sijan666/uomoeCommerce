import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiShoppingBag } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import ProductCard from "../ProductCard";
import { useShop } from "../../context/ShopContext";

const Wishlist = () => {
  const { products, wishlist, moveWishlistToCart } = useShop();
  const savedProducts = wishlist
    .map((id) => products.find((product) => product.id === id))
    .filter(Boolean);

  const moveAllToBag = () => wishlist.forEach((id) => moveWishlistToCart(id));

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-8 sm:py-12">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C32929]">Saved archive • {wishlist.length} pieces</p>
              <h1 className="mt-1.5 text-2xl font-medium tracking-tight sm:text-3xl">Your wishlist</h1>
              <p className="mt-2 text-xs text-[#756F66]">A personal edit of pieces worth returning to.</p>
            </div>
            {savedProducts.length > 0 && (
              <Button
                btnText={<><FiShoppingBag aria-hidden="true" /> Move all to bag</>}
                onClick={moveAllToBag}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#171512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.15em] text-white transition-colors hover:bg-[#C32929]"
              />
            )}
          </div>
        </Container>
      </header>

      <Container className="py-8 sm:py-12">
        {savedProducts.length ? (
          <div className="grid min-w-0 grid-cols-2 gap-3.5 sm:gap-5 md:grid-cols-3 lg:grid-cols-4">
            {savedProducts.map((product) => <ProductCard key={product.id} product={product} />)}
          </div>
        ) : (
          <div className="rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] px-5 py-12 text-center sm:py-16">
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">Saved archive • 0 pieces</p>
            <h2 className="mt-2 text-xl font-medium">Your edit is waiting to take shape</h2>
            <p className="mx-auto mt-2 max-w-sm text-xs leading-relaxed text-[#756F66]">Save pieces from the collection and they will be kept here for your next visit.</p>
            <Link to="/shop" className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#171512] px-5 py-3 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#C32929]">
              Explore the archive <FiArrowRight aria-hidden="true" />
            </Link>
          </div>
        )}
      </Container>
    </main>
  );
};

export default Wishlist;
