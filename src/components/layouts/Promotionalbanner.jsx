import Container from "../Container";
import Image from "../Image";
import { Link } from "react-router-dom";
import { useShop } from "../../context/ShopContext";
import springImage from "../../assets/springImage.png";
import featureImage from "../../assets/feaureProducts.png";

const Promotionalbanner = () => {
  const { products } = useShop();
  const tailoringProduct =
    products.find((product) => product.category === "mens-shirts") ||
    products.find((product) => product.category === "womens-dresses");
  const accessoryProduct =
    products.find((product) => product.category === "mens-watches") ||
    products.find((product) => product.category === "womens-bags");
  const tailoringImage =
    tailoringProduct?.images?.[0] || tailoringProduct?.thumbnail || springImage;
  const accessoryImage =
    accessoryProduct?.images?.[0] || accessoryProduct?.thumbnail || featureImage;
  const tailoringUrl = tailoringProduct ? `/product/${tailoringProduct.slug}` : "/shop";
  const accessoryUrl = accessoryProduct ? `/product/${accessoryProduct.slug}` : "/shop";

  return (
    <section className="py-12 sm:py-16 lg:py-20">
      <Container>
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C32929]">
              04 — CURATED CAPSULES
            </p>
            <h2 className="mt-1.5 text-2xl font-medium tracking-tight text-[#171512] sm:text-3xl">
              SEASONAL EDITS
            </h2>
          </div>
          <Link
            to="/shop"
            className="inline-flex items-center gap-2 border-b border-[#171512] pb-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#171512] transition-colors duration-200 hover:border-[#C32929] hover:text-[#C32929]"
          >
            EXPLORE ALL EDITS →
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-4 sm:mt-9 md:grid-cols-2 sm:gap-6">
          <article className="flex min-h-[300px] min-w-0 flex-col justify-between border border-[#E6E1D8] bg-[#F7F5F2] p-4 sm:min-h-[360px] sm:p-9 lg:p-11">
            <div className="flex flex-col items-start gap-1 text-[10px] uppercase tracking-[0.2em] text-[#756F66] min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
              <span>EDIT 01 / STUDIO TAILORING</span>
              <span className="shrink-0">STARTING AT $19</span>
            </div>
            <Image
              imgSrc={tailoringImage}
              imgAlt={tailoringProduct?.title || "Studio tailoring edit"}
              className="mx-auto my-5 max-h-[175px] w-auto object-contain mix-blend-multiply sm:max-h-[210px]"
            />
            <div className="flex flex-col items-start gap-2 border-t border-[#E6E1D8] pt-4 min-[420px]:flex-row min-[420px]:items-end min-[420px]:justify-between">
              <h3 className="min-w-0 text-lg font-medium text-[#171512] sm:text-xl">
                THE TAILORED WARDROBE
              </h3>
              <Link
                to={tailoringUrl}
                className="shrink-0 border-b border-[#171512] pb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#171512] transition-colors duration-200 hover:border-[#C32929] hover:text-[#C32929]"
              >
                SHOP EDIT →
              </Link>
            </div>
          </article>

          <article className="flex min-h-[300px] min-w-0 flex-col justify-between border border-[#171512] bg-[#171512] p-4 text-white sm:min-h-[360px] sm:p-9 lg:p-11">
            <div className="flex flex-col items-start gap-1 text-[10px] uppercase tracking-[0.2em] text-[#A39E96] min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between">
              <span>EDIT 02 / SIGNATURE OBJECTS</span>
              <span className="shrink-0">STARTING AT $34</span>
            </div>
            <Image
              imgSrc={accessoryImage}
              imgAlt={accessoryProduct?.title || "Signature accessories edit"}
              className="mx-auto my-5 max-h-[175px] w-auto object-contain sm:max-h-[210px]"
            />
            <div className="flex flex-col items-start gap-2 border-t border-white/15 pt-4 min-[420px]:flex-row min-[420px]:items-end min-[420px]:justify-between">
              <h3 className="min-w-0 text-lg font-medium text-white sm:text-xl">
                ESSENTIAL ACCESSORIES
              </h3>
              <Link
                to={accessoryUrl}
                className="shrink-0 border-b border-white pb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-white transition-colors duration-200 hover:border-[#E5C185] hover:text-[#E5C185]"
              >
                DISCOVER MORE →
              </Link>
            </div>
          </article>
        </div>
      </Container>
    </section>
  );
};

export default Promotionalbanner;
