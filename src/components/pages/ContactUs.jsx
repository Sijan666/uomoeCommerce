import React, { useState } from "react";
import { Link } from "react-router-dom";
import { FiCheck, FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";

const topics = ["Order & Shipping", "Private Styling", "Press & Wholesale", "General Inquiry"];

const ContactUs = () => {
  const [receipt, setReceipt] = useState(null);
  const [error, setError] = useState("");

  const submitInquiry = (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const inquiry = {
      id: `UOMO-INQ-${Date.now().toString(36).toUpperCase()}`,
      name: String(data.get("name") || "").trim(),
      email: String(data.get("email") || "").trim(),
      phone: String(data.get("phone") || "").trim(),
      topic: String(data.get("topic") || "General Inquiry"),
      message: String(data.get("message") || "").trim(),
      createdAt: new Date().toISOString(),
    };

    if (!inquiry.name || !inquiry.email || !inquiry.message) {
      setError("Please complete your name, email, and message.");
      return;
    }

    try {
      const stored = JSON.parse(localStorage.getItem("uomo_contact_inquiries") || "[]");
      const inquiries = Array.isArray(stored) ? stored : [];
      localStorage.setItem("uomo_contact_inquiries", JSON.stringify([inquiry, ...inquiries]));
      setReceipt(inquiry);
      setError("");
      form.reset();
    } catch {
      setError("Your message could not be saved. Please try again.");
    }
  };

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-9 sm:py-14">
        <Container>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C32929]">Client concierge</p>
          <h1 className="mt-1.5 text-3xl font-medium tracking-tight sm:text-4xl">We are here to assist.</h1>
          <p className="mt-3 max-w-xl text-xs leading-relaxed text-[#57524B] sm:text-sm">For considered guidance on an order, a piece, or a private appointment, our client team is ready to help.</p>
        </Container>
      </header>

      <Container className="grid min-w-0 grid-cols-1 gap-8 py-8 sm:py-12 lg:grid-cols-12 lg:gap-12">
        <aside className="min-w-0 lg:col-span-5">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">The atelier directory</p>
          <h2 className="mt-2 text-xl font-medium">Speak with the house</h2>
          <div className="mt-6 space-y-5">
            <div className="flex gap-3 border-t border-[#E8E4DD] pt-4">
              <FiMapPin className="mt-0.5 shrink-0 text-[#C32929]" aria-hidden="true" />
              <div><h3 className="text-[10px] font-semibold uppercase tracking-[0.16em]">Flagship atelier</h3><p className="mt-1 text-xs leading-relaxed text-[#756F66]">1418 River Drive, Suite 35<br />Milan / Dhaka</p></div>
            </div>
            <div className="flex gap-3 border-t border-[#E8E4DD] pt-4">
              <FiPhone className="mt-0.5 shrink-0 text-[#C32929]" aria-hidden="true" />
              <div><h3 className="text-[10px] font-semibold uppercase tracking-[0.16em]">Client services</h3><p className="mt-1 text-xs text-[#756F66]">+1 246-345-0695</p><p className="mt-1 text-xs text-[#756F66]">Monday–Saturday · 09:00–19:00</p></div>
            </div>
            <div className="flex gap-3 border-t border-[#E8E4DD] pt-4">
              <FiMail className="mt-0.5 shrink-0 text-[#C32929]" aria-hidden="true" />
              <div><h3 className="text-[10px] font-semibold uppercase tracking-[0.16em]">Press & private appointments</h3><a className="mt-1 block break-all text-xs text-[#756F66] hover:text-[#171512]" href="mailto:concierge@uomo-archive.com">concierge@uomo-archive.com</a><a className="mt-1 block text-xs text-[#756F66] hover:text-[#171512]" href="tel:+12463450695">+1 246-345-0695</a></div>
            </div>
          </div>
          <div className="mt-7 border border-[#E6E1D8] bg-[#FAF8F5] p-5">
            <p className="text-[10px] font-medium uppercase tracking-[0.16em] text-[#756F66]">Private appointments</p>
            <p className="mt-2 text-xs leading-relaxed text-[#57524B]">Visit our locator to find a house boutique and request a personal consultation.</p>
            <Link to="/locator" className="mt-4 inline-block border-b border-[#171512] pb-0.5 text-[10px] font-semibold uppercase tracking-[0.14em] hover:border-[#C32929] hover:text-[#C32929]">Find a boutique →</Link>
          </div>
        </aside>

        <section className="min-w-0 rounded-2xl border border-[#E6E1D8] bg-[#FAF8F5] p-5 sm:p-7 lg:col-span-7">
          <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">Send an inquiry</p>
          <h2 className="mt-2 text-xl font-medium">How may we help?</h2>
          {receipt ? (
            <div role="status" className="mt-6 border border-[#D9D2C6] bg-white p-5">
              <FiCheck aria-hidden="true" className="h-5 w-5 text-[#C32929]" />
              <h3 className="mt-3 text-sm font-medium">Your inquiry is with the concierge.</h3>
              <p className="mt-1 break-words text-xs leading-relaxed text-[#756F66]">Reference {receipt.id}. A reply will be sent to {receipt.email}.</p>
              <Button btnText="Send another inquiry" onClick={() => setReceipt(null)} className="mt-4 border-b border-[#171512] pb-0.5 text-[10px] font-semibold uppercase tracking-[0.14em]" />
            </div>
          ) : (
            <form onSubmit={submitInquiry} className="mt-5 grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
              <label className="min-w-0 space-y-1.5 text-[10px] uppercase tracking-[0.12em] text-[#756F66]">Full name<input name="name" required autoComplete="name" className="w-full min-w-0 border border-[#DCD7CF] bg-white px-3.5 py-3 text-xs normal-case outline-none focus:border-[#171512]" /></label>
              <label className="min-w-0 space-y-1.5 text-[10px] uppercase tracking-[0.12em] text-[#756F66]">Email address<input name="email" required type="email" autoComplete="email" className="w-full min-w-0 border border-[#DCD7CF] bg-white px-3.5 py-3 text-xs normal-case outline-none focus:border-[#171512]" /></label>
              <label className="min-w-0 space-y-1.5 text-[10px] uppercase tracking-[0.12em] text-[#756F66]">Phone (optional)<input name="phone" type="tel" autoComplete="tel" className="w-full min-w-0 border border-[#DCD7CF] bg-white px-3.5 py-3 text-xs normal-case outline-none focus:border-[#171512]" /></label>
              <label className="min-w-0 space-y-1.5 text-[10px] uppercase tracking-[0.12em] text-[#756F66]">Inquiry topic<select name="topic" className="w-full min-w-0 border border-[#DCD7CF] bg-white px-3.5 py-3 text-xs normal-case outline-none focus:border-[#171512]">{topics.map((topic) => <option key={topic}>{topic}</option>)}</select></label>
              <label className="min-w-0 space-y-1.5 text-[10px] uppercase tracking-[0.12em] text-[#756F66] sm:col-span-2">Message<textarea name="message" required rows={5} className="w-full min-w-0 resize-y border border-[#DCD7CF] bg-white px-3.5 py-3 text-xs normal-case leading-relaxed outline-none focus:border-[#171512]" /></label>
              {error && <p role="alert" className="text-xs text-[#C32929] sm:col-span-2">{error}</p>}
              <div className="sm:col-span-2"><Button type="submit" btnText="Send inquiry" className="rounded-full bg-[#171512] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:bg-[#C32929]" /></div>
            </form>
          )}
        </section>
      </Container>
    </main>
  );
};

export default ContactUs;
