import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiChevronDown, FiSearch } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";

const categories = [
  "ALL QUESTIONS",
  "ORDERS & SHIPPING",
  "RETURNS & EXCHANGES",
  "SIZING & CARE",
  "PRIVATE ACCOUNT",
];

const questions = [
  { id: "dispatch", category: categories[1], question: "When will my order be prepared and dispatched?", answer: "Most orders are prepared within one to two business days. During a seasonal release, preparation can take a little longer; we will keep you informed using the email provided at checkout." },
  { id: "delivery-times", category: categories[1], question: "How long does global express delivery take?", answer: "After dispatch, express parcels generally arrive within 2–5 business days depending on destination and local customs processing. Remote regions may require additional transit time." },
  { id: "complimentary-delivery", category: categories[1], question: "When is delivery complimentary?", answer: "Complimentary standard delivery is available on orders over $150. Express Courier and Same-Day Concierge are shown at checkout when available for your delivery address." },
  { id: "duties", category: categories[1], question: "Are customs duties and import taxes included?", answer: "Duties and taxes depend on the destination and are not included unless the checkout explicitly states otherwise. Any charges assessed by local authorities are payable by the recipient." },
  { id: "tracking", category: categories[1], question: "Where can I find live tracking for my parcel?", answer: "Visit Order Tracking and enter your UOMO order reference and checkout email. You can also choose a recent order saved in this browser to review its current fulfillment stage." },
  { id: "address-change", category: categories[1], question: "Can I change my delivery address after placing an order?", answer: "Contact the concierge as soon as possible with your order reference. If the parcel has not entered preparation, we will try to update its destination; dispatched orders may no longer be changed." },
  { id: "delivery-attempt", category: categories[1], question: "What happens if I am not available for delivery?", answer: "The carrier may attempt delivery again or hold the parcel at a local collection point. Please use the tracking link for carrier instructions, or contact us if you need assistance." },
  { id: "returns-window", category: categories[2], question: "What is the returns period?", answer: "Eligible pieces may be returned within 14 days of delivery. Items should be unworn, unaltered, and returned with original tags and presentation materials." },
  { id: "return-process", category: categories[2], question: "How do I arrange a return or exchange?", answer: "Contact Client Services with your order number and the piece you wish to return. We will confirm eligibility and share the appropriate return instructions and available exchange options." },
  { id: "refund-time", category: categories[2], question: "When will my refund be issued?", answer: "Once an approved return has been received and inspected, refunds are issued to the original payment method. Your bank or payment provider may take additional days to post the credit." },
  { id: "final-sale", category: categories[2], question: "Are limited or special-release pieces returnable?", answer: "Unless a product page identifies a piece as final sale, standard return eligibility applies. Personalized or altered pieces may not be eligible for return." },
  { id: "size-guide", category: categories[3], question: "How should I choose my size?", answer: "Use the size options and product notes on each piece page as your first reference. For a personal fit recommendation, contact our concierge with your measurements and preferred fit." },
  { id: "fabric-care", category: categories[3], question: "How should I care for natural fabrics?", answer: "Follow the care label supplied with your piece. Air garments between wears, store them away from direct sunlight, and use a specialist cleaner for delicate fibers when indicated." },
  { id: "leather-care", category: categories[3], question: "How do I care for leather accessories?", answer: "Keep leather away from prolonged moisture, heat, and direct sunlight. Store it in its dust bag and allow natural marks to develop; use a qualified leather specialist for cleaning." },
  { id: "color", category: categories[3], question: "Can the color vary from what I see on screen?", answer: "Display settings and studio lighting can affect how a shade appears. We photograph pieces to represent their finish as closely as possible, but slight variation may occur." },
  { id: "wishlist", category: categories[4], question: "How do I save a piece to my archive?", answer: "Select the heart on a product card to add the piece to your Wishlist. Saved items are kept in this browser and can be reviewed from the header or your profile." },
  { id: "account-details", category: categories[4], question: "How can I update my account or delivery details?", answer: "Sign in and open your Client Profile to edit personal information, your default delivery address, and your password. Address changes saved there will prefill checkout." },
  { id: "privacy", category: categories[4], question: "How is my personal information used?", answer: "Your details support account access, order fulfillment, and client service. This storefront stores account and order information in this browser; see House Policies for further information." },
];

const FAQ = () => {
  const [activeCategory, setActiveCategory] = useState(categories[0]);
  const [search, setSearch] = useState("");
  const [openQuestion, setOpenQuestion] = useState(questions[0].id);
  const visibleQuestions = useMemo(() => {
    const query = search.trim().toLowerCase();
    return questions.filter((item) => {
      const categoryMatches = activeCategory === categories[0] || item.category === activeCategory;
      const searchMatches = !query || `${item.question} ${item.answer} ${item.category}`.toLowerCase().includes(query);
      return categoryMatches && searchMatches;
    });
  }, [activeCategory, search]);
  const openId = openQuestion;

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-9 sm:py-14">
        <Container>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C32929]">Client services</p>
          <h1 className="mt-1.5 text-3xl font-medium tracking-tight sm:text-4xl">Frequently asked questions</h1>
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#57524B] sm:text-sm">Clear guidance for every part of your UOMO experience. Our concierge is available if you need a more personal answer.</p>
        </Container>
      </header>

      <Container className="grid min-w-0 grid-cols-1 gap-7 py-8 sm:py-12 lg:grid-cols-12 lg:gap-12">
        <aside className="min-w-0 lg:col-span-4">
          <label className="flex min-w-0 items-center gap-2 border-b border-[#DCD7CF] pb-2 focus-within:border-[#171512]">
            <FiSearch aria-hidden="true" className="shrink-0 text-[#756F66]" />
            <input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search client services" className="min-w-0 flex-1 bg-transparent text-xs outline-none placeholder:text-[#9A948B]" />
          </label>
          <nav aria-label="FAQ categories" className="mt-5 flex w-full max-w-full min-w-0 gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">
            {categories.map((category) => (
              <Button key={category} btnText={category} aria-pressed={activeCategory === category} onClick={() => { setActiveCategory(category); setOpenQuestion(category === categories[0] ? questions[0].id : questions.find((item) => item.category === category)?.id || null); }} className={`shrink-0 rounded-full border px-3.5 py-2.5 text-left text-[9px] font-medium uppercase tracking-[0.12em] transition-colors duration-200 lg:rounded-none lg:border-x-0 lg:border-t-0 lg:px-0 ${activeCategory === category ? "border-[#171512] bg-[#171512] text-white lg:bg-transparent lg:text-[#C32929]" : "border-[#E6E1D8] text-[#57524B] hover:text-[#171512]"}`} />
            ))}
          </nav>
          <div className="mt-6 border border-[#E6E1D8] bg-[#FAF8F5] p-4">
            <p className="text-[9px] font-semibold uppercase tracking-[0.15em]">Need a personal answer?</p>
            <p className="mt-1 text-xs leading-relaxed text-[#756F66]">Our client concierge can help with orders, fit, and private appointments.</p>
            <Link to="/contact" className="mt-3 inline-flex items-center gap-1.5 border-b border-[#171512] pb-0.5 text-[9px] font-semibold uppercase tracking-[0.14em] hover:border-[#C32929] hover:text-[#C32929]">Contact the concierge <FiArrowRight /></Link>
          </div>
        </aside>

        <section className="min-w-0 lg:col-span-8">
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-[10px] font-semibold uppercase tracking-[0.16em]">{activeCategory}</h2>
            <span className="shrink-0 text-[10px] text-[#756F66]">{visibleQuestions.length} answers</span>
          </div>
          <div className="divide-y divide-[#E6E1D8] border-y border-[#E6E1D8]">
            {visibleQuestions.map((item) => {
              const isOpen = openId === item.id;
              return (
                <article key={item.id}>
                  <Button
                    btnText={<><span className="min-w-0 flex-1 pr-3 text-left text-xs font-medium leading-relaxed sm:text-sm">{item.question}</span><FiChevronDown aria-hidden="true" className={`shrink-0 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} /></>}
                    aria-expanded={isOpen}
                    onClick={() => setOpenQuestion(isOpen ? null : item.id)}
                    className="flex w-full items-center justify-between gap-3 py-4 text-[#171512]"
                  />
                  <div className={`grid transition-[grid-template-rows] duration-300 ${isOpen ? "grid-rows-[1fr]" : "grid-rows-[0fr]"}`}>
                    <div className="overflow-hidden">
                      <p className="max-w-2xl pb-4 pr-6 text-xs leading-relaxed text-[#756F66] sm:text-[13px]">{item.answer}</p>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
          {!visibleQuestions.length && <p className="py-10 text-center text-xs text-[#756F66]">No answers matched your search.</p>}
        </section>
      </Container>
    </main>
  );
};

export default FAQ;
