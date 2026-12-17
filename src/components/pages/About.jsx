import React from "react";
import { Link } from "react-router-dom";
import { FiArrowRight } from "react-icons/fi";
import Container from "../Container";
import Image from "../Image";
import { useShop } from "../../context/ShopContext";

const unsplash = (id, width = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

const atelierImage = unsplash("1556905055-8f358a7a47b2", 1600);
const craftImage = unsplash("1445205170230-053b83016050", 1600);
const pillarImages = [
  unsplash("1525507119028-ed4c629a60a3", 1200),
  unsplash("1523381210434-271e8be1f52b", 1200),
  unsplash("1483985988355-763728e1935b", 1200),
];

const pillars = [
  {
    number: "01.",
    title: "Enduring materials",
    copy: "We select natural fibers and tactile finishes for their character, longevity, and ability to become more personal with use.",
  },
  {
    number: "02.",
    title: "Architectural precision",
    copy: "Proportion leads every decision, from a softened shoulder to the considered balance of an everyday object.",
  },
  {
    number: "03.",
    title: "Responsible provenance",
    copy: "We value clear sourcing, careful production, and partners who share a respect for material and maker.",
  },
];

const milestones = [
  ["2018", "The first atelier study"],
  ["2021", "A wider considered wardrobe"],
  ["2026", "The UOMO archive takes shape"],
];

const About = () => {
  const { products } = useShop();
  const productImages = products.flatMap((product) => [product.images?.[0], product.thumbnail]).filter(Boolean);
  const fallbackAt = (index) => {
    if (!productImages.length) return undefined;
    return productImages[index % productImages.length];
  };

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <section className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-10 sm:py-16">
        <Container>
          <div className="grid min-w-0 grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className="lg:col-span-6">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C32929]">Our heritage & atelier philosophy</p>
              <h1 className="mt-3 max-w-xl text-3xl font-medium leading-tight tracking-tight sm:text-4xl lg:text-[48px]">A quieter expression of permanence.</h1>
              <p className="mt-4 max-w-lg text-sm leading-relaxed text-[#57524B]">UOMO is an independent house shaped by architectural tailoring, enduring natural materials, and considered objects for the everyday.</p>
              <Link to="/shop" className="mt-7 inline-flex items-center gap-2 border-b border-[#171512] pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#C32929] hover:text-[#C32929]">Explore the collection <FiArrowRight /></Link>
            </div>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-[#E6E1D8] bg-[#EFECE6] lg:col-span-6 lg:aspect-[16/10]">
              <Image
                imgSrc={atelierImage}
                fallbackSrc={fallbackAt(0)}
                imgAlt="UOMO atelier materials and forms"
                className="absolute inset-0 h-full w-full object-cover"
              />
            </div>
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-16">
        <Container>
          <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-12">
            <div className="lg:col-span-5">
              <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C32929]">The house, in practice</p>
              <h2 className="mt-2 text-2xl font-medium tracking-tight sm:text-3xl">Designed with intention. Made to be lived in.</h2>
              <p className="mt-4 text-xs leading-relaxed text-[#57524B] sm:text-sm">Our work begins with observation: how a garment moves, how a surface changes with light, and what makes an object useful enough to keep.</p>
            </div>
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-[#E6E1D8] bg-[#F3F1ED] lg:col-span-7">
              <Image
                imgSrc={craftImage}
                fallbackSrc={fallbackAt(1)}
                imgAlt="Material and construction study"
                className="h-full w-full object-cover"
              />
            </div>
          </div>
          <div className="mt-8 grid min-w-0 grid-cols-1 gap-3 md:grid-cols-3 sm:gap-4">
            {pillars.map((pillar, index) => (
              <article key={pillar.number} className="min-w-0 overflow-hidden rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5]">
                <div className="aspect-[4/3] w-full overflow-hidden bg-[#EFECE6]">
                  <Image
                    imgSrc={pillarImages[index % pillarImages.length]}
                    fallbackSrc={fallbackAt(index + 2)}
                    imgAlt={`${pillar.title} atelier detail`}
                    className="h-full w-full object-cover"
                  />
                </div>
                <div className="p-5 sm:p-6">
                  <p className="text-[10px] font-medium tracking-[0.18em] text-[#C32929]">{pillar.number}</p>
                  <h3 className="mt-3 text-sm font-semibold uppercase tracking-[0.12em]">{pillar.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#756F66]">{pillar.copy}</p>
                </div>
              </article>
            ))}
          </div>
        </Container>
      </section>

      <section className="border-y border-[#E6E1D8] bg-[#F7F5F2] py-8 sm:py-10">
        <Container>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3 sm:gap-6">
            {milestones.map(([year, title]) => (
              <div key={year} className="border-l border-[#C32929] pl-4">
                <p className="text-[10px] font-medium tracking-[0.18em] text-[#C32929]">{year}</p>
                <p className="mt-1 text-xs font-medium uppercase tracking-[0.1em]">{title}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <section className="py-10 sm:py-14">
        <Container>
          <div className="flex flex-col items-start justify-between gap-5 border border-[#171512] bg-[#171512] p-6 text-white sm:flex-row sm:items-center sm:p-9">
            <div className="max-w-xl">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#E5C185]">A considered beginning</p>
              <h2 className="mt-2 text-xl font-medium sm:text-2xl">Discover the collection, or visit us in person.</h2>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/shop" className="inline-flex items-center gap-2 border-b border-white pb-1 text-[10px] font-semibold uppercase tracking-[0.15em] hover:text-[#E5C185] hover:border-[#E5C185]">Shop the archive <FiArrowRight /></Link>
              <Link to="/locator" className="inline-flex items-center gap-2 border-b border-white/40 pb-1 text-[10px] font-semibold uppercase tracking-[0.15em] text-[#D3CEC5] hover:text-white">Find a boutique <FiArrowRight /></Link>
            </div>
          </div>
        </Container>
      </section>
    </main>
  );
};

export default About;
