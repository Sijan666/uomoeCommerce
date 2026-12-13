import { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Heart, Plus } from "lucide-react";
import { Link } from "react-router-dom";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import { useShop } from "../../context/ShopContext";

const motionEase = [0.22, 1, 0.36, 1];

const Banner = () => {
  const {
    products = [],
    wishlist = [],
    addToCart,
    toggleWishlist,
  } = useShop();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const priorityCategories = [
    "womens-dresses",
    "mens-shirts",
    "tops",
    "womens-bags",
    "womens-watches",
    "mens-watches",
    "sunglasses",
    "fragrances",
    "womens-shoes",
    "mens-shoes",
    "beauty",
  ];

  const looks = useMemo(() => {
    const rankedProducts = [...products]
      .filter((product) => product.images?.[0] || product.thumbnail)
      .sort((first, second) => (second.rating || 0) - (first.rating || 0));
    const categoryGroups = new Map();

    rankedProducts.forEach((product) => {
      const category = product.category || "featured";
      const matchingProducts = categoryGroups.get(category) || [];
      matchingProducts.push(product);
      categoryGroups.set(category, matchingProducts);
    });

    return [...categoryGroups.entries()]
      .filter(([, matchingProducts]) => matchingProducts.length >= 2)
      .sort(([firstCategory], [secondCategory]) => {
        const firstPriority = priorityCategories.indexOf(firstCategory);
        const secondPriority = priorityCategories.indexOf(secondCategory);
        const firstRank = firstPriority < 0 ? priorityCategories.length : firstPriority;
        const secondRank = secondPriority < 0 ? priorityCategories.length : secondPriority;
        return firstRank - secondRank;
      })
      .slice(0, 8)
      .map(([category, matchingProducts]) => ({
        id: category,
        category,
        title: `${category.replaceAll("-", " ")} edit`,
        hero: matchingProducts[0],
        pieces: matchingProducts.slice(0, 3),
      }));
  }, [products]);

  const currentIndex = Math.min(activeIndex, Math.max(looks.length - 1, 0));
  const activeLook = looks[currentIndex];
  const activeProduct = activeLook?.hero;
  const activeImage =
    activeProduct?.images?.[0] || activeProduct?.thumbnail || "";

  useEffect(() => {
    if (isPaused || looks.length < 2) return undefined;

    const timer = window.setInterval(() => {
      setActiveIndex((index) => (index + 1) % looks.length);
    }, 5000);

    return () => window.clearInterval(timer);
  }, [isPaused, looks.length]);

  const selectLook = (index) => {
    if (!looks.length) return;
    setActiveIndex((index + looks.length) % looks.length);
  };

  const goPrevious = () => selectLook(currentIndex - 1);
  const goNext = () => selectLook(currentIndex + 1);

  const handleStageKeyDown = (event) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      goPrevious();
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      goNext();
    }
  };

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -60) goNext();
    if (info.offset.x > 60) goPrevious();
  };

  const money = (item) =>
    `$${Number(item.offerPrice ?? item.price ?? 0).toFixed(2)}`;

  return (
    <section
      id="banner"
      tabIndex={0}
      onKeyDown={handleStageKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full overflow-hidden bg-[#F6F2EC] outline-none"
    >
      <Container>
        <div className="grid min-w-0 grid-cols-1 gap-3 overflow-hidden py-5 sm:gap-4 sm:py-7 lg:grid-cols-12 lg:gap-8 lg:py-12 xl:gap-12 xl:py-16">
          <aside className="order-2 min-w-0 lg:order-1 lg:col-span-3">
            <div className="mb-3 flex items-end justify-between sm:mb-4 lg:mb-7">
              <div className="relative">
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeLook?.id || "loading"}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.55, ease: motionEase }}
                  >
                    <p className="font-Jost text-[10px] font-medium uppercase tracking-[0.2em] text-[#8C756A]">
                      LOOK {String(currentIndex + 1).padStart(2, "0")}
                    </p>
                    <h2 className="mt-1 font-Jost text-lg font-medium uppercase tracking-wide text-[#222222]">
                      {activeLook?.title || "The Edit"}
                    </h2>
                  </motion.div>
                </AnimatePresence>
                {activeLook && (
                  <span className="absolute -bottom-2 left-0 h-[2px] w-8 bg-[#C32929]" />
                )}
              </div>
              <span className="font-Jost text-[10px] tracking-[0.16em] text-[#786E69] lg:hidden">
                {activeLook?.pieces.length || 0} PIECES
              </span>
            </div>

            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeLook?.id || "empty-rail"}
                layout
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -10 }}
                transition={{ duration: 0.55, ease: motionEase }}
                className="grid grid-cols-1 gap-2 overflow-hidden sm:grid-cols-2 lg:grid-cols-1 lg:gap-4"
              >
                {activeLook?.pieces.map((item) => {
                  const itemImage = item.images?.[0] || item.thumbnail;
                  const isWishlisted = wishlist.includes(item.id);

                  return (
                    <motion.article
                      key={item.id}
                      layout
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -8 }}
                      transition={{ duration: 0.45, ease: motionEase }}
                      className="flex min-w-0 items-center gap-2 bg-[#FAF8F6] p-2 lg:block lg:p-4"
                    >
                      <Link
                        to={`/product/${item.slug || item.id}`}
                        className="block w-16 shrink-0 sm:w-20 lg:w-auto"
                        aria-label={`View ${item.title}`}
                      >
                        <div className="flex h-16 w-16 items-center justify-center bg-[#FAF8F6] sm:h-20 sm:w-20 lg:h-28 lg:w-full xl:h-32">
                          <Image
                            imgSrc={itemImage}
                            imgAlt={item.title}
                            className="!h-full !w-full object-contain"
                          />
                        </div>
                      </Link>
                      <div className="min-w-0 flex-1 lg:mt-3 lg:flex-none">
                        <div className="flex min-w-0 items-start justify-between gap-1">
                          <Link
                            to={`/product/${item.slug || item.id}`}
                            className="truncate min-w-0 font-Jost text-[11px] leading-4 text-[#222222] hover:opacity-65 lg:line-clamp-2 lg:whitespace-normal lg:text-xs lg:leading-5"
                          >
                            {item.title}
                          </Link>
                          <Button
                            btnText={
                              <Heart
                                size={17}
                                strokeWidth={1.5}
                                fill={isWishlisted ? "#C32929" : "none"}
                                className={
                                  isWishlisted ? "text-[#C32929]" : "text-[#4D4642]"
                                }
                              />
                            }
                            onClick={() => toggleWishlist(item.id)}
                            className="flex h-8 w-8 shrink-0 items-center justify-center border-0 bg-transparent p-0"
                            aria-label={
                              isWishlisted
                                ? `Remove ${item.title} from wishlist`
                                : `Add ${item.title} to wishlist`
                            }
                            aria-pressed={isWishlisted}
                          />
                        </div>
                        <div className="mt-1 flex items-center justify-between gap-1 lg:gap-2">
                          <span className="font-Jost text-[11px] text-[#6F625D] lg:text-xs">
                            {money(item)}
                          </span>
                          <div className="flex items-center gap-1 lg:gap-2">
                            <Button
                              btnText={
                                <span className="flex items-center gap-1 font-Jost text-[10px] font-medium uppercase tracking-[0.12em] text-[#222222]">
                                  <Plus size={13} strokeWidth={1.5} /> BAG
                                </span>
                              }
                              onClick={() => addToCart(item)}
                              className="min-h-8 border-0 bg-transparent p-0"
                              aria-label={`Add ${item.title} to bag`}
                            />
                            <Link
                              to={`/product/${item.slug || item.id}`}
                              className="hidden font-Jost text-[10px] uppercase tracking-[0.1em] text-[#6F625D] underline underline-offset-4 hover:text-[#222222] lg:inline"
                            >
                              View
                            </Link>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </motion.div>
            </AnimatePresence>
          </aside>

          <div className="order-1 min-w-0 overflow-hidden lg:order-2 lg:col-span-9">
            <motion.header
              initial="hidden"
              animate="visible"
              variants={{
                hidden: {},
                visible: { transition: { staggerChildren: 0.12 } },
              }}
              className="mb-3 flex flex-col gap-2 overflow-hidden border-b border-[#DCD4CE] pb-3 sm:mb-4 sm:gap-3 sm:pb-4 sm:flex-row sm:items-end sm:justify-between lg:mb-6 lg:gap-3 lg:pb-5"
            >
              <motion.div
                variants={{
                  hidden: { opacity: 0, x: 18, clipPath: "inset(0 0 0 12%)" },
                  visible: { opacity: 1, x: 0, clipPath: "inset(0 0 0 0%)" },
                }}
                transition={{ duration: 0.75, ease: motionEase }}
              >
                <p className="font-Jost text-[10px] font-medium uppercase tracking-[0.24em] text-[#927A6E]">
                  AUTUMN / WINTER 2026
                </p>
                <h1 className="mt-1 font-Jost text-xl font-medium uppercase tracking-[0.06em] text-[#222222] sm:mt-2 sm:text-2xl lg:text-4xl">
                  Curated Collection
                </h1>
              </motion.div>
              <motion.p
                variants={{
                  hidden: { opacity: 0, x: 18, clipPath: "inset(0 0 0 12%)" },
                  visible: { opacity: 1, x: 0, clipPath: "inset(0 0 0 0%)" },
                }}
                transition={{ duration: 0.75, ease: motionEase }}
                className="line-clamp-1 max-w-md font-Jost text-xs leading-5 text-[#716761] sm:text-sm sm:leading-6 lg:line-clamp-none"
              >
                A considered study in form, texture, and modern dressing.
                Discover the pieces that define this season’s wardrobe.
              </motion.p>
            </motion.header>

            {activeLook ? (
              <div
                className="grid min-w-0 grid-cols-1 gap-3 overflow-hidden sm:gap-4 md:grid-cols-12 md:items-stretch md:gap-4 lg:gap-5"
              >
                <motion.div
                  drag="x"
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.18}
                  onDragEnd={handleDragEnd}
                  className="relative flex min-h-[220px] min-w-0 cursor-grab touch-pan-y items-center justify-center overflow-hidden bg-[#F6F2EC] active:cursor-grabbing sm:min-h-[270px] md:col-span-12 md:min-h-[310px] lg:col-span-8 lg:min-h-[480px] xl:min-h-[540px]"
                >
                  <span className="pointer-events-none absolute bottom-[12%] left-[16%] h-6 w-[68%] rounded-[50%] bg-[#8D796E]/20 blur-2xl" />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.div
                      key={activeLook.id}
                      layout
                      initial={{ opacity: 0, x: 18, clipPath: "inset(0 0 0 12%)" }}
                      animate={{ opacity: 1, x: 0, clipPath: "inset(0 0 0 0%)" }}
                      exit={{ opacity: 0, x: -18, filter: "blur(2px)" }}
                      transition={{ duration: 0.75, ease: motionEase }}
                      className="absolute inset-0 flex items-center justify-center overflow-hidden"
                    >
                      <Image
                        imgSrc={activeImage}
                        imgAlt={activeProduct?.title || activeLook.title}
                        className="!h-[200px] !w-full max-w-[92%] object-contain drop-shadow-[0_28px_38px_rgba(34,34,34,0.14)] sm:!h-[250px] md:!h-[290px] lg:!h-[480px] xl:!h-[540px]"
                      />
                      <div className="absolute bottom-4 left-4 z-[2] max-w-[75%] sm:bottom-6 sm:left-6">
                        <p className="font-Jost text-[10px] font-medium uppercase tracking-[0.18em] text-[#6F625D]">
                          {activeLook.category.replaceAll("-", " ")}
                        </p>
                        <p className="mt-1 line-clamp-1 font-Jost text-sm font-medium uppercase tracking-wide text-[#222222] sm:text-base">
                          {activeProduct?.title}
                        </p>
                      </div>
                    </motion.div>
                  </AnimatePresence>
                </motion.div>

                <div className="hidden min-w-0 flex-col justify-between gap-3 overflow-x-hidden overflow-y-auto lg:col-span-4 lg:flex lg:gap-4">
                  {looks
                    .map((look, index) => ({
                      look,
                      index,
                      distance:
                        (index - currentIndex + looks.length) % looks.length,
                    }))
                    .filter(({ index }) => index !== currentIndex)
                    .sort((first, second) => first.distance - second.distance)
                    .map(({ look, index, distance }, queueIndex) => {
                      const queueProduct = look.hero;
                      const queueImage =
                        queueProduct.images?.[0] || queueProduct.thumbnail;
                      const offset = Math.min(queueIndex * 4, 16);
                      const imageSize =
                        queueIndex === 0
                          ? "!h-[82px] !w-[70px]"
                          : queueIndex === 1
                            ? "!h-[70px] !w-[60px]"
                            : "!h-[58px] !w-[50px]";

                      return (
                        <motion.div
                          key={look.id}
                          layout
                          initial={{ opacity: 0, x: 20 }}
                          animate={{
                            x: offset,
                            opacity: 1,
                          }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ duration: 0.75, ease: motionEase }}
                          className="min-w-0"
                        >
                          <Button
                            btnText={
                              <span className="flex min-w-0 items-center gap-2 text-left lg:gap-3">
                                <Image
                                  imgSrc={queueImage}
                                  imgAlt={queueProduct.title}
                                  className={`shrink-0 object-contain ${imageSize}`}
                                />
                                <span className="min-w-0">
                                  <span className="block font-Jost text-[9px] uppercase tracking-[0.14em] text-[#8B7970]">
                                    LOOK {String(distance + 1).padStart(2, "0")}
                                  </span>
                                  <span className="mt-1 block line-clamp-2 font-Jost text-[10px] font-medium uppercase leading-4 text-[#514943] lg:text-xs">
                                    {look.title}
                                  </span>
                                </span>
                              </span>
                            }
                            onClick={() => selectLook(index)}
                            className="min-h-0 w-full border-0 border-b border-[#DDD4CE] bg-transparent p-2 opacity-75 transition-opacity hover:opacity-100"
                            style={{ width: `calc(100% - ${offset}px)` }}
                            aria-label={`Show ${look.title}`}
                          />
                        </motion.div>
                      );
                    })}
                </div>

                <div className="flex flex-wrap justify-center gap-1.5 overflow-hidden pb-1 lg:hidden sm:gap-2">
                  {looks.map((look, index) => (
                    <Button
                      key={look.id}
                      btnText={
                        <span className="font-Jost text-[10px] tracking-[0.14em]">
                          {String(index + 1).padStart(2, "0")}
                        </span>
                      }
                      onClick={() => selectLook(index)}
                      className={`flex h-8 min-w-8 items-center justify-center border bg-transparent sm:h-9 sm:min-w-9 ${index === currentIndex ? "border-[#222222] text-[#222222]" : "border-[#DCD4CE] text-[#847A73]"}`}
                      aria-label={`Show look ${index + 1}`}
                      aria-pressed={index === currentIndex}
                    />
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex min-h-72 items-center justify-center font-Jost text-sm text-[#716761]">
                Curating the latest collection…
              </div>
            )}

            <motion.div
              initial={{ opacity: 0, x: 18, clipPath: "inset(0 0 0 12%)" }}
              animate={{ opacity: 1, x: 0, clipPath: "inset(0 0 0 0%)" }}
              transition={{ duration: 0.75, delay: 0.24, ease: motionEase }}
              className="mt-3 flex flex-wrap items-center justify-between gap-x-3 gap-y-2 overflow-hidden border-t border-[#DCD4CE] pt-3 sm:mt-4 sm:gap-x-4 sm:gap-y-3 sm:pt-4 lg:mt-6 lg:pt-5"
            >
              <div className="relative flex items-center gap-4">
                {activeLook && (
                  <motion.span
                    layoutId="activeLookBar"
                    className="absolute -bottom-2 left-0 h-[2px] w-8 bg-[#C32929]"
                    transition={{ duration: 0.75, ease: motionEase }}
                  />
                )}
                <span className="font-Jost text-[10px] font-medium uppercase tracking-[0.16em] text-[#222222]">
                  LOOK {String(currentIndex + 1).padStart(2, "0")}
                </span>
                <span className="font-Jost text-[10px] tracking-[0.12em] text-[#817670]">
                  {String(currentIndex + 1).padStart(2, "0")} / {String(looks.length).padStart(2, "0")}
                </span>
              </div>
              <div className="flex items-center gap-2 sm:gap-4">
                <Button
                  btnText={
                    <span className="flex items-center gap-1.5 font-Jost text-[9px] tracking-[0.14em] text-[#514943] sm:text-[10px]">
                      <ArrowLeft size={15} strokeWidth={1.4} /> PREV
                    </span>
                  }
                  onClick={goPrevious}
                  className="flex min-h-10 items-center border-0 border-b border-[#9D918A] bg-transparent px-1"
                  aria-label="Previous look"
                  disabled={looks.length < 2}
                />
                <Button
                  btnText={
                    <span className="flex items-center gap-1.5 font-Jost text-[9px] tracking-[0.14em] text-[#514943] sm:text-[10px]">
                      NEXT <ArrowRight size={15} strokeWidth={1.4} />
                    </span>
                  }
                  onClick={goNext}
                  className="flex min-h-10 items-center border-0 border-b border-[#9D918A] bg-transparent px-1"
                  aria-label="Next look"
                  disabled={looks.length < 2}
                />
                {activeProduct && (
                  <Link
                    to={`/product/${activeProduct.slug || activeProduct.id}`}
                    className="ml-1 min-h-10 border-b border-[#222222] py-3 font-Jost text-[9px] font-medium uppercase tracking-[0.14em] text-[#222222] hover:text-[#8B6254] sm:ml-3 sm:text-[10px]"
                  >
                    Explore Look
                  </Link>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </Container>
    </section>
  );
};

export default Banner;
