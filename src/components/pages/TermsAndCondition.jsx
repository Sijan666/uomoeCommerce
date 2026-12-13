import React from "react";
import Container from "../Container";

const policies = [
  {
    id: "general-conditions",
    title: "01. General Conditions & House Standards",
    paragraphs: [
      "These house policies apply to use of the UOMO Archive storefront and to orders placed through it. By browsing or placing an order, you agree to use the service lawfully and to provide accurate, current information.",
      "Product descriptions, imagery, availability, and service information are prepared with care. Natural materials and studio lighting can create subtle variation between pieces and their on-screen presentation.",
    ],
  },
  {
    id: "orders-pricing",
    title: "02. Orders, Pricing & Currency",
    paragraphs: [
      "Prices are displayed in the currency shown at checkout. A displayed price does not include duties, taxes, or other destination charges unless the checkout states otherwise. The final order summary is shown before you submit your order.",
      "An order confirmation records the details submitted through this storefront. If an item becomes unavailable or an apparent pricing error is identified, Client Services will contact you using the details supplied with the order.",
    ],
  },
  {
    id: "shipping-duties",
    title: "03. Global Express Shipping & Duties",
    paragraphs: [
      "Orders are prepared within the estimated timeframe shown at checkout. Express delivery timing begins after dispatch and varies by destination, carrier operations, and customs processing. Tracking information is made available when the parcel enters the carrier network.",
      "Complimentary standard delivery is available on qualifying orders over $150 where shown at checkout. Import duties, taxes, and customs charges may be assessed by the destination authorities and remain the recipient’s responsibility unless otherwise stated.",
      "Please review your shipping address before placing an order. Contact the concierge promptly if you need to request an address correction; changes cannot be guaranteed once an order is being prepared or has dispatched.",
    ],
  },
  {
    id: "returns-exchanges",
    title: "04. 14-Day Returns & Atelier Exchanges",
    paragraphs: [
      "Eligible pieces may be requested for return within 14 days of delivery. Items should be unworn, unaltered, and returned with their original tags and presentation materials. Certain personalized, altered, or final-sale pieces may be excluded where clearly identified.",
      "Contact Client Services with your order reference before sending an item back. The team will confirm eligibility and provide the appropriate return instructions. Exchanges depend on availability, and refunds are returned to the original payment method after the returned piece is received and reviewed.",
    ],
  },
  {
    id: "intellectual-property",
    title: "05. Intellectual Property & Authenticity",
    paragraphs: [
      "The UOMO name, visual identity, editorial material, product photography, and other content on this storefront belong to their respective rights holders. They may not be copied, republished, or used commercially without prior written permission.",
      "Pieces offered through the UOMO Archive are represented according to the product information available at the time of purchase. Contact the concierge if you have a question about a product’s details or provenance.",
    ],
  },
  {
    id: "privacy-data",
    title: "06. Privacy & Client Data Protection",
    paragraphs: [
      "Information submitted through this frontend storefront supports account access, saved preferences, order preparation, and client service. This demonstration storefront stores account, cart, wishlist, address, and order details in browser local storage on the device in use.",
      "Do not enter payment card credentials or other sensitive financial information into this demonstration storefront. You may clear locally stored data through your browser settings. Contact the concierge with questions about information submitted through the site.",
    ],
  },
];

const TermsAndCondition = () => (
  <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
    <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-8 sm:py-12">
      <Container>
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">House policies & terms of service • Last updated December 2026</p>
        <h1 className="mt-2 text-3xl font-medium tracking-tight sm:text-4xl">Terms of service</h1>
        <p className="mt-3 max-w-2xl text-xs leading-relaxed text-[#57524B]">Our service standards for orders, delivery, returns, and use of the UOMO Archive storefront.</p>
      </Container>
    </header>

    <Container className="grid min-w-0 grid-cols-1 items-start gap-6 py-8 sm:py-12 lg:grid-cols-12 lg:gap-8">
      <aside className="min-w-0 lg:sticky lg:top-6 lg:col-span-4">
        <nav aria-label="Policy contents" className="border border-[#E6E1D8] bg-[#FAF8F5] p-5 sm:p-6">
          <h2 className="text-[10px] font-semibold uppercase tracking-[0.18em]">On this page</h2>
          <ol className="mt-4 space-y-3">
            {policies.map((policy) => (
              <li key={policy.id}>
                <a href={`#${policy.id}`} className="text-xs leading-relaxed text-[#57524B] transition-colors hover:text-[#C32929]">{policy.title}</a>
              </li>
            ))}
          </ol>
        </nav>
      </aside>

      <article className="min-w-0 space-y-8 rounded-2xl border border-[#EAEAEA] bg-white p-5 sm:p-8 lg:col-span-8 lg:p-10">
        {policies.map((policy) => (
          <section key={policy.id} id={policy.id} className="scroll-mt-8 space-y-3">
            <h2 className="text-base font-semibold leading-snug tracking-tight sm:text-lg">{policy.title}</h2>
            {policy.paragraphs.map((paragraph) => <p key={paragraph} className="text-xs leading-7 text-[#57524B] sm:text-[13px]">{paragraph}</p>)}
          </section>
        ))}
      </article>
    </Container>
  </main>
);

export default TermsAndCondition;
