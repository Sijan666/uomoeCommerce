import { useState } from "react";
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaYoutube,
} from "react-icons/fa";
import { Link } from "react-router-dom";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import logo from "/logo.png";

const navigation = [
  {
    title: "COLLECTIONS",
    links: [
      { label: "All Arrivals", to: "/shop" },
      { label: "Womenswear", to: "/shop" },
      { label: "Menswear", to: "/shop" },
      { label: "Accessories", to: "/shop" },
      { label: "Limited Editions", to: "/shop" },
    ],
  },
  {
    title: "THE HOUSE",
    links: [
      { label: "The UOMO Journal", to: "/blog" },
      { label: "Our Story", to: "/about" },
      { label: "Client Account", to: "/dashboard" },
      { label: "Saved Archive", to: "/wishlist" },
      { label: "Contact Atelier", to: "/contact" },
      { label: "Shipping & FAQ", to: "/faq" },
    ],
  },
];

const socialLinks = [
  { label: "Instagram", icon: <FaInstagram aria-hidden="true" />, href: "https://instagram.com" },
  { label: "Facebook", icon: <FaFacebookF aria-hidden="true" />, href: "https://facebook.com" },
  { label: "X / Twitter", icon: <FaTwitter aria-hidden="true" />, href: "https://x.com" },
  { label: "YouTube", icon: <FaYoutube aria-hidden="true" />, href: "https://youtube.com" },
];

const paymentMarks = [
  {
    label: "Visa",
    mark: (
      <svg viewBox="0 0 44 28" aria-hidden="true" className="h-full w-full">
        <text
          x="22"
          y="19"
          textAnchor="middle"
          fill="#1A1F71"
          fontFamily="Arial, sans-serif"
          fontSize="13"
          fontWeight="700"
          fontStyle="italic"
        >
          VISA
        </text>
      </svg>
    ),
  },
  {
    label: "Mastercard",
    mark: (
      <svg viewBox="0 0 44 28" aria-hidden="true" className="h-full w-full">
        <circle cx="18" cy="14" r="8" fill="#EB001B" />
        <circle cx="26" cy="14" r="8" fill="#F79E1B" fillOpacity="0.92" />
      </svg>
    ),
  },
  {
    label: "American Express",
    mark: (
      <svg viewBox="0 0 44 28" aria-hidden="true" className="h-full w-full">
        <rect width="44" height="28" rx="2" fill="#2E77BC" />
        <text
          x="22"
          y="12"
          textAnchor="middle"
          fill="white"
          fontFamily="Arial, sans-serif"
          fontSize="6.5"
          fontWeight="700"
        >
          AMERICAN
        </text>
        <text
          x="22"
          y="21"
          textAnchor="middle"
          fill="white"
          fontFamily="Arial, sans-serif"
          fontSize="9"
          fontWeight="700"
        >
          EXPRESS
        </text>
      </svg>
    ),
  },
  {
    label: "Apple Pay",
    mark: (
      <svg viewBox="0 0 44 28" aria-hidden="true" className="h-full w-full">
        <path
          d="M14.1 12.2c0-2.2 1.8-3.7 3.7-3.8.1 1.9-1.4 3.8-3.7 3.8Zm8.2 7.9c-.7 1-1.5 2-2.6 2-1 0-1.4-.6-2.7-.6s-1.7.6-2.7.6c-1.1 0-1.8-.9-2.5-1.9-1.5-2.2-2.6-6.2-.9-8.9.8-1.3 2.1-2 3.5-2 1.1 0 1.9.6 2.6.6.7 0 1.8-.7 3.1-.6 1.2.1 2.3.7 3 1.7-2.6 1.4-2.2 5.1.5 6.1-.4 1.1-.8 2-1.3 3Z"
          fill="#171512"
        />
        <text
          x="34"
          y="18"
          textAnchor="middle"
          fill="#171512"
          fontFamily="Arial, sans-serif"
          fontSize="8"
          fontWeight="600"
        >
          Pay
        </text>
      </svg>
    ),
  },
];

const Footer = () => {
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterMessage, setNewsletterMessage] = useState("");

  const subscribe = (event) => {
    event.preventDefault();
    const email = newsletterEmail.trim();

    if (!email) return;

    let savedEmails = [];

    try {
      const parsedEmails = JSON.parse(localStorage.getItem("uomo_newsletter_emails") || "[]");
      savedEmails = Array.isArray(parsedEmails) ? parsedEmails : [];
    } catch {
      savedEmails = [];
    }

    if (!savedEmails.includes(email)) {
      localStorage.setItem("uomo_newsletter_emails", JSON.stringify([...savedEmails, email]));
    }

    setNewsletterMessage("Welcome to UOMO — use code UOMO15 at checkout.");
    setNewsletterEmail("");
  };

  return (
    <footer className="bg-[#F7F5F2] text-[#171512]">
      <Container className="pt-10 pb-6 sm:pt-14 sm:pb-8">
        <div className="grid grid-cols-1 items-end gap-8 border-b border-[#E4DFD7] pb-10 md:grid-cols-2 lg:grid-cols-12 lg:gap-10 sm:pb-14">
          <div className="flex flex-col justify-between lg:col-span-4">
            <div>
              <Link to="/" aria-label="UOMO home" className="inline-flex">
                <Image
                  imgSrc={logo}
                  imgAlt="UOMO"
                  className="h-7 w-auto object-contain sm:h-8"
                  style={{ width: "auto" }}
                />
              </Link>
              <p className="mt-4 max-w-xs text-xs leading-relaxed text-[#57524B] sm:text-[13px]">
                Architectural tailoring, enduring natural materials, and considered everyday
                objects crafted for permanence.
              </p>
            </div>
            <div className="mt-6 space-y-1.5 text-xs text-[#57524B]">
              <p>1418 River Drive, Suite 35 • Milan / Dhaka</p>
              <p className="break-words">concierge@uomo-archive.com • +1 246-345-0695</p>
            </div>
            <div className="mt-6 flex items-center gap-2">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={social.label}
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-[#DCD7CF] bg-white text-[#171512] transition-colors duration-200 hover:border-[#171512] hover:bg-[#171512] hover:text-white"
                >
                  {social.icon}
                </a>
              ))}
            </div>
          </div>

          <nav
            aria-label="Footer navigation"
            className="grid grid-cols-2 gap-6 sm:gap-8 md:col-span-1 lg:col-span-4"
          >
            {navigation.map((column) => (
              <div key={column.title} className="min-w-0">
                <h2 className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#C32929]">
                  {column.title}
                </h2>
                <ul className="mt-4 space-y-2.5 text-xs text-[#3A3631] sm:text-[13px]">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link
                        to={link.to}
                        className="transition-colors duration-200 hover:text-[#171512]"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>

          <div className="flex min-w-0 flex-col justify-between rounded-2xl bg-[#171512] p-5 text-white sm:p-7 md:col-span-2 lg:col-span-4">
            <div>
              <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-[#E5C185]">
                PRIVATE CLIENT LIST
              </p>
              <h2 className="mt-2 text-lg font-medium tracking-tight text-white sm:text-xl">
                15% OFF YOUR FIRST ORDER
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-[#B8B3AA]">
                Join our private dispatch for early access to seasonal drops, archival restocks, and
                atelier stories.
              </p>
            </div>
            <div>
              <form
                onSubmit={subscribe}
                className="mt-5 flex min-w-0 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 p-1 pl-3.5 focus-within:border-white"
              >
                <input
                  type="email"
                  required
                  value={newsletterEmail}
                  onChange={(event) => setNewsletterEmail(event.target.value)}
                  placeholder="Your email address"
                  aria-label="Email address"
                  className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-[#9A948B]"
                />
                <Button
                  type="submit"
                  btnText="JOIN"
                  className="shrink-0 rounded-full bg-white px-3.5 py-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#171512] transition-colors duration-200 hover:bg-[#E5C185] sm:px-4"
                />
              </form>
              {newsletterMessage && (
                <p className="mt-2.5 text-[11px] text-[#E5C185]" role="status">
                  {newsletterMessage}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="flex flex-col items-center justify-between gap-3.5 pt-6 text-center sm:flex-row sm:items-center sm:text-left">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#756F66]">
            © 2026 UOMO ARCHIVE. ALL RIGHTS RESERVED.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2 sm:justify-end">
            {paymentMarks.map((payment) => (
              <span
                key={payment.label}
                role="img"
                aria-label={payment.label}
                className="flex h-7 w-11 items-center justify-center rounded border border-[#DCD7CF] bg-white px-1.5"
              >
                {payment.mark}
              </span>
            ))}
          </div>
        </div>
      </Container>
    </footer>
  );
};

export default Footer;
