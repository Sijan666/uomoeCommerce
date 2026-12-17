import { Link, useNavigate } from "react-router-dom";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import { useShop } from "../../context/ShopContext";

const FeaturedCollections = () => {
  const { products = [] } = useShop();
  const navigate = useNavigate();

  const departments = [
    {
      id: "womenswear",
      label: "WOMENSWEAR",
      categories: ["womens-dresses", "tops"],
      href: "/shop?category=womens-dresses",
      action: "SHOP WOMEN →",
      surface: "bg-[#F6F3EE]",
    },
    {
      id: "menswear",
      label: "MENSWEAR",
      categories: ["mens-shirts", "mens-shoes"],
      href: "/shop?category=mens-shirts",
      action: "SHOP MEN →",
      surface: "bg-[#F2EFE9]",
    },
    {
      id: "accessories",
      label: "ACCESSORIES",
      categories: ["womens-bags", "mens-watches", "womens-watches"],
      href: "/shop?category=womens-bags",
      action: "SHOP ACCESSORIES →",
      surface: "bg-[#F6F3EE]",
    },
  ];

  const collections = departments.map((department) => {
    const matchingProducts = products.filter((product) =>
      department.categories.includes(product.category),
    );
    const featuredProduct = [...matchingProducts].sort(
      (first, second) => (second.rating || 0) - (first.rating || 0),
    )[0];
    const prices = matchingProducts
      .map((product) => Number(product.offerPrice ?? product.price))
      .filter((price) => Number.isFinite(price) && price > 0);

    return {
      ...department,
      count: matchingProducts.length,
      featuredProduct,
      minPrice: prices.length ? Math.min(...prices) : null,
    };
  });

  const money = (price) =>
    price == null ? "—" : `$${Number(price).toFixed(0)}`;

  const renderAction = (label, href, light = false) => (
    <Button
      btnText={
        <span
          className={`group inline-flex min-w-0 flex-col items-start gap-1 text-left font-sans text-[9px] font-medium uppercase tracking-[0.08em] sm:text-xs sm:tracking-[0.12em] ${light ? "text-[#D6B89C]" : "text-[#222222]"}`}
        >
          {label}
          <span
            className={`h-[2px] w-8 transition-all duration-300 group-hover:w-20 ${light ? "bg-[#D6B89C]" : "bg-[#222222]"}`}
          />
        </span>
      }
      onClick={() => navigate(href)}
      className="border-0 bg-transparent p-0"
      aria-label={label}
    />
  );

  return (
    <section className="overflow-hidden py-12 sm:py-16 lg:py-20">
      <Container>
        <header className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="font-sans text-[11px] font-medium uppercase tracking-[0.24em] text-[#C32929]">
              01 — CURATED DEPARTMENTS
            </p>
            <h2 className="mt-2 font-sans text-2xl font-medium tracking-tight text-[#222222] sm:text-3xl">
              SHOP BY EDIT
            </h2>
          </div>
          <Link
            to="/shop"
            className="group inline-flex min-h-10 flex-col justify-center gap-1 font-sans text-[10px] font-medium uppercase tracking-[0.14em] text-[#222222] transition-colors hover:text-[#8C756A]"
          >
            EXPLORE FULL CATALOG →
            <span className="h-[2px] w-8 bg-[#222222] transition-all duration-300 group-hover:w-20" />
          </Link>
        </header>

        <div className="mt-7 grid grid-cols-2 gap-2.5 overflow-hidden sm:mt-9 sm:gap-4 lg:grid-cols-4 lg:gap-5">
          {collections.map((collection, index) => (
            <article
              key={collection.id}
              className={`group flex min-h-[215px] min-w-0 flex-col overflow-hidden border border-[#E6E0D8] p-2.5 transition-colors duration-300 hover:border-[#222222] sm:min-h-[260px] sm:p-4 lg:min-h-[380px] lg:p-6 ${collection.surface}`}
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-sans text-[8px] font-medium uppercase tracking-[0.1em] text-[#756C66] sm:text-[10px] sm:tracking-[0.2em]">
                  0{index + 1} / EDITION
                </p>
                <p className="shrink-0 font-sans text-[8px] uppercase tracking-[0.06em] text-[#756C66] sm:text-[9px] sm:tracking-[0.12em]">
                  {collection.count} PIECES
                </p>
              </div>

              <div className="relative flex h-20 shrink-0 items-center justify-center overflow-hidden sm:h-28 lg:h-40">
                {collection.featuredProduct ? (
                  <>
                    <span className="absolute bottom-2 h-3 w-3/5 rounded-[50%] bg-[#8D796E]/15 blur-md" />
                    <Image
                      imgSrc={
                        collection.featuredProduct.images?.[0] ||
                        collection.featuredProduct.thumbnail
                      }
                      imgAlt={collection.featuredProduct.title}
                      className="relative !h-full !w-full object-contain"
                    />
                  </>
                ) : (
                  <p className="font-sans text-[10px] uppercase tracking-[0.16em] text-[#8C756A]">
                    NEW SEASON
                  </p>
                )}
              </div>

              <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-4">
                <div className="min-w-0">
                  <h3 className="line-clamp-2 min-w-0 font-sans text-xs font-medium uppercase leading-snug tracking-[0.03em] text-[#222222] sm:text-base lg:text-lg">
                    {collection.label}
                  </h3>
                  <p className="mt-1 font-sans text-[10px] uppercase tracking-[0.1em] text-[#756C66] sm:text-xs sm:tracking-[0.13em]">
                    FROM {money(collection.minPrice)}
                  </p>
                </div>
                {renderAction(collection.action, collection.href)}
              </div>
            </article>
          ))}

          <article className="relative min-h-[215px] min-w-0 overflow-hidden bg-[#1A1A1A] p-2.5 text-white sm:min-h-[260px] sm:p-4 lg:min-h-[380px] lg:p-6">
            <div className="pointer-events-none absolute inset-2 border border-white/15 sm:inset-3" />
            <div className="relative z-[1] flex h-full flex-col justify-between p-1 sm:p-2">
              <div>
                <p className="font-sans text-[8px] font-medium uppercase tracking-[0.1em] text-[#D6B89C] sm:text-[10px] sm:tracking-[0.2em]">
                  04 / PRIVATE GIFTING
                </p>
                <h3 className="mt-2 line-clamp-2 font-sans text-xs font-medium uppercase leading-snug tracking-[0.04em] text-white sm:mt-3 sm:text-base lg:text-lg">
                  UOMO GIFT EDITION
                </h3>
                <p className="mb-2 mt-1 line-clamp-2 font-sans text-[10px] leading-snug text-white/75 sm:mb-3 sm:mt-2 sm:text-xs sm:leading-5">
                  Curated digital &amp; physical gift cards for every occasion.
                </p>
              </div>
              <div className="flex flex-wrap items-end justify-between gap-3">
                <span className="border border-[#D6B89C]/50 px-1.5 py-0.5 font-sans text-[9px] tracking-[0.1em] text-[#D6B89C] sm:px-2 sm:py-1 sm:tracking-[0.14em]">
                  CODE: UOMO20
                </span>
                {renderAction("DISCOVER MORE →", "/shop", true)}
              </div>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
};

export default FeaturedCollections;
