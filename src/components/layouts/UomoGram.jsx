import { Link } from "react-router-dom";
import Container from "../Container";

const stories = [
  {
    issue: "ISSUE 02 • DESIGN ETHOS",
    readTime: "4 MIN READ",
    title: "SILENT LUXURY & CONSIDERED OBJECTS",
    excerpt:
      "Why deliberate proportions, raw calfskin, and understated hardware define contemporary permanence.",
  },
  {
    issue: "ISSUE 03 • MATERIAL STUDY",
    readTime: "3 MIN READ",
    title: "THE ANATOMY OF HERITAGE TIMEPIECES",
    excerpt:
      "Inside the mechanical craft, brushed steel cases, and leather straps curated for the UOMO archive.",
  },
];

const storyLinkClassName =
  "inline-flex w-fit items-center border-b border-[#171512] pb-0.5 text-[10px] font-medium uppercase tracking-[0.16em] text-[#171512] transition-colors duration-200 hover:border-[#C32929] hover:text-[#C32929]";

const UomoGram = () => (
  <section className="border-t border-[#E8E4DD] py-12 sm:py-16 lg:py-20">
    <Container>
      <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C32929]">
            06 — EDITORIAL JOURNAL
          </p>
          <h2 className="mt-1.5 text-2xl font-medium tracking-tight text-[#171512] sm:text-3xl">
            THE UOMO JOURNAL
          </h2>
        </div>
        <Link
          to="/blog"
          className="inline-flex items-center gap-2 border-b border-[#171512] pb-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-[#171512] transition-colors duration-200 hover:border-[#C32929] hover:text-[#C32929]"
        >
          READ ALL STORIES →
        </Link>
      </div>

      <div className="mt-7 grid grid-cols-1 gap-5 sm:mt-9 sm:gap-6 lg:grid-cols-12">
        <article className="flex min-h-[300px] flex-col justify-between rounded-2xl bg-[#171512] p-6 text-white sm:min-h-[360px] sm:p-9 lg:col-span-6 lg:p-10">
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[9px] uppercase tracking-[0.14em] text-[#A39E96] sm:text-[10px] sm:tracking-[0.2em]">
            <span className="min-w-0">ISSUE 01 • ATELIER NOTES</span>
            <span className="shrink-0">5 MIN READ</span>
          </div>

          <div className="mt-8">
            <h3 className="text-xl font-medium leading-snug tracking-tight text-white sm:text-2xl lg:text-[28px]">
              ARCHITECTURE OF THE MODERN WARDROBE
            </h3>
            <p className="mt-3.5 max-w-md text-xs leading-relaxed text-[#C4BFB6] sm:text-sm">
              An exploration of restrained tailoring, tactile natural fibers, and timeless
              silhouettes engineered to outlast fleeting seasonal cycles.
            </p>
          </div>

          <div className="mt-8 flex min-w-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-white/15 pt-4">
            <span className="min-w-0 text-[9px] uppercase tracking-[0.14em] text-[#8E8980] sm:text-[10px] sm:tracking-[0.18em]">
              WINTER / SPRING 2026
            </span>
            <Link
              to="/blog"
              className="shrink-0 border-b border-white pb-0.5 text-[10px] font-medium uppercase tracking-[0.14em] text-white transition-colors duration-200 hover:border-[#E5C185] hover:text-[#E5C185] sm:text-[11px] sm:tracking-[0.18em]"
            >
              READ ESSAY →
            </Link>
          </div>
        </article>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:col-span-6 lg:grid-cols-1">
          {stories.map((story) => (
            <article
              key={story.issue}
              className="flex flex-col justify-between rounded-2xl border border-[#E6E1D8] bg-[#F7F5F2] p-6 sm:p-7"
            >
              <div>
                <div className="flex min-w-0 flex-wrap items-center justify-between gap-x-3 gap-y-1 text-[9px] uppercase tracking-[0.12em] text-[#756F66] sm:text-[10px] sm:tracking-[0.2em]">
                  <span className="min-w-0">{story.issue}</span>
                  <span className="shrink-0">{story.readTime}</span>
                </div>
                <h3 className="mt-5 text-base font-medium text-[#171512] sm:text-lg">
                  {story.title}
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-[#57524B]">
                  {story.excerpt}
                </p>
              </div>
              <Link to="/blog" className={`mt-6 ${storyLinkClassName}`}>
                EXPLORE STORY →
              </Link>
            </article>
          ))}
        </div>
      </div>
    </Container>
  </section>
);

export default UomoGram;
