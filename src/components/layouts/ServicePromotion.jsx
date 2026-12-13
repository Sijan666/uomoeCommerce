import Container from "../Container";

const houseStandards = [
  {
    title: "01 / COMPLIMENTARY DELIVERY",
    description: "Complimentary express worldwide shipping on all curated orders over $150.",
  },
  {
    title: "02 / CLIENT CONCIERGE",
    description: "Dedicated styling and order assistance available seven days a week.",
  },
  {
    title: "03 / ARCHIVE RETURNS",
    description: "Seamless 14-day returns and exchanges with prepaid return labels.",
  },
];

const ServicePromotion = () => (
  <section className="border-y border-[#E6E1D8] bg-[#FAF8F5] py-10 sm:py-12">
    <Container>
      <div className="grid grid-cols-1 gap-6 sm:gap-8 md:grid-cols-3 md:divide-x md:divide-[#E6E1D8]">
        {houseStandards.map((standard) => (
          <div key={standard.title} className="min-w-0 md:px-6 first:md:pl-0 last:md:pr-0">
            <h2 className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[#171512]">
              {standard.title}
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-[#756F66]">
              {standard.description}
            </p>
          </div>
        ))}
      </div>
    </Container>
  </section>
);

export default ServicePromotion;
