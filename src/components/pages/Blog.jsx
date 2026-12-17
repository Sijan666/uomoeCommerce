import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import Button from "../Button";
import Container from "../Container";
import Image from "../Image";
import { useShop } from "../../context/ShopContext";

const unsplash = (id, width = 1400) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${width}&q=80`;

const leadImage = unsplash("1490481651871-ab68de25d43d", 1800);
const atelierImage = unsplash("1525507119028-ed4c629a60a3", 1400);
const materialImage = unsplash("1558769132-cb1aea458c5e", 1400);
const journalImage = unsplash("1441986300917-64674bd600d8", 1400);
const atelierDetailImage = unsplash("1445205170230-053b83016050", 1600);
const materialDetailImage = unsplash("1551232864-3f0890e580d9", 1600);
const cuttingTableImage = unsplash("1452860606245-08befc0ff44b", 1600);
const objectDetailImage = unsplash("1485230895905-ec40ba36b9bc", 1600);
const transitionalDetailImage = unsplash("1515886657613-9f3515b0c78f", 1600);
const eveningDetailImage = unsplash("1539109136881-3be0616acf4b", 1600);
const transitionalCoverImage = unsplash("1496747611176-843222e1e57c", 1400);
const eveningCoverImage = unsplash("1529139574466-a303027c1d8b", 1400);

export const editorialStories = [
  {
    slug: "architecture-of-the-modern-wardrobe",
    category: "RUNWAY & ARCHIVE",
    title: "Architecture of the Modern Wardrobe",
    date: "12 September 2026",
    readTime: "5 min read",
    excerpt: "A study in restrained tailoring, tactile natural fibers, and silhouettes designed to outlast the season.",
    coverImage: leadImage,
    detailImage: atelierDetailImage,
    paragraphs: [
      "The most compelling wardrobes are not assembled in a single season. They take shape slowly, through pieces chosen for their line, their hand, and the way they become more personal with time.",
      "At the atelier, proportion begins with movement. A shoulder is softened, a hem is balanced, and a familiar silhouette is given room to breathe. Natural fibers bring their own character: linen creases, wool holds a quiet structure, and leather deepens with use.",
      "The result is a wardrobe with clarity. Each piece works on its own, yet belongs to a broader language of considered dressing.",
    ],
    quote: "A lasting wardrobe is built around the pieces you return to without thinking.",
  },
  {
    slug: "the-language-of-natural-materials",
    category: "MATERIALITY",
    title: "The Language of Natural Materials",
    date: "04 September 2026",
    readTime: "4 min read",
    excerpt: "From dry linen to supple calfskin, a closer look at the textures that lend a piece its character.",
    coverImage: materialImage,
    detailImage: materialDetailImage,
    paragraphs: [
      "Material is the first conversation a garment has with its wearer. Texture, weight, and temperature are noticed before a label or a detail.",
      "We favor fibers that reveal their nature rather than conceal it. A linen surface catches the light differently throughout the day; a dense cotton softens at the seams; leather records the gestures of daily life.",
      "These qualities ask for care and reward attention. They make an object feel less like a purchase and more like a companion.",
    ],
    quote: "The beauty of a material lives in the details that time makes visible.",
  },
  {
    slug: "notes-from-the-cutting-table",
    category: "ATELIER NOTES",
    title: "Notes from the Cutting Table",
    date: "28 August 2026",
    readTime: "3 min read",
    excerpt: "An atelier journal on quiet precision, careful pattern work, and the rhythm of making by hand.",
    coverImage: atelierImage,
    detailImage: cuttingTableImage,
    paragraphs: [
      "Before a piece enters the collection, it begins as a question of balance. The first pattern is rarely the final one; it is a way to understand where a form can become more assured.",
      "In the studio, the work is measured in small decisions. A seam is moved by millimeters. A pocket is tested in motion. The cloth is turned, pressed, and considered from every side.",
      "This process is not about ornament. It is about making every line feel inevitable.",
    ],
    quote: "Precision is most successful when it feels effortless.",
  },
  {
    slug: "objects-made-to-be-kept",
    category: "MATERIALITY",
    title: "Objects Made to Be Kept",
    date: "16 August 2026",
    readTime: "4 min read",
    excerpt: "Why useful objects deserve the same attention as the clothes we keep for years.",
    coverImage: journalImage,
    detailImage: objectDetailImage,
    paragraphs: [
      "The objects around us shape the pace of a day. A well-made bag, a reliable watch, or a familiar scent can become part of a personal routine.",
      "Considered design starts by removing what is unnecessary. A thoughtful proportion, a dependable fastening, and a material that improves with use can be more expressive than decoration.",
      "The pieces we keep longest are often the ones that make daily life feel more composed.",
    ],
    quote: "An object earns its place by becoming useful, then becoming familiar.",
  },
  {
    slug: "a-study-in-transitional-dressing",
    category: "RUNWAY & ARCHIVE",
    title: "A Study in Transitional Dressing",
    date: "02 August 2026",
    readTime: "5 min read",
    excerpt: "Layering for the in-between: light structure, open textures, and a measured palette.",
    coverImage: transitionalCoverImage,
    detailImage: transitionalDetailImage,
    paragraphs: [
      "Transitional dressing is an exercise in lightness. Pieces need enough structure to hold their shape and enough ease to work across changing temperatures.",
      "We begin with a restrained palette, then bring depth through texture: a dry knit against a crisp shirt, a soft jacket over fluid trousers, a scarf that changes the scale of a familiar look.",
      "A considered layer should make the wardrobe more adaptable, not more complicated.",
    ],
    quote: "The right layer gives a familiar piece a new point of view.",
  },
  {
    slug: "the-atelier-in-evening-light",
    category: "ATELIER NOTES",
    title: "The Atelier in Evening Light",
    date: "21 July 2026",
    readTime: "3 min read",
    excerpt: "A quiet portrait of the studio after hours, where final adjustments take their shape.",
    coverImage: eveningCoverImage,
    detailImage: eveningDetailImage,
    paragraphs: [
      "As the day settles, the atelier becomes quieter. The last fittings are reviewed, notes are gathered, and the work of the following morning begins to take shape.",
      "This is when small details become clear. A sleeve falls differently under warm light; a shade shifts beside another material; a final adjustment changes the whole balance of a piece.",
      "The archive holds traces of these decisions. Each edition carries a little of the process that made it.",
    ],
    quote: "Every finished piece carries the calm of a decision made carefully.",
  },
];

const filters = ["ALL ESSAYS", "RUNWAY & ARCHIVE", "MATERIALITY", "ATELIER NOTES"];

const Blog = () => {
  const [activeFilter, setActiveFilter] = useState(filters[0]);
  const { products } = useShop();
  const productImages = useMemo(
    () => products.flatMap((product) => [product.images?.[0], product.thumbnail]).filter(Boolean),
    [products],
  );
  const storyFallback = (storyIndex, variant = 0) => {
    if (!productImages.length) return undefined;
    return productImages[(storyIndex * 2 + variant) % productImages.length];
  };
  const leadStory = editorialStories[0];
  const stories = useMemo(
    () => editorialStories.slice(1).filter((story) => activeFilter === filters[0] || story.category === activeFilter),
    [activeFilter],
  );

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <header className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-10 sm:py-14">
        <Container>
          <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#756F66]">The UOMO Journal • Essays on craft, silhouette & culture</p>
          <div className="mt-2 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-[11px] font-medium uppercase tracking-[0.24em] text-[#C32929]">A considered point of view</p>
              <h1 className="mt-1.5 text-3xl font-medium tracking-tight sm:text-4xl">The Journal</h1>
            </div>
            <p className="max-w-sm text-xs leading-relaxed text-[#57524B]">Stories on the objects, ideas, and gestures that shape a lasting wardrobe.</p>
          </div>
        </Container>
      </header>

      <Container className="py-8 sm:py-12">
        <section className="grid min-w-0 grid-cols-1 overflow-hidden border border-[#E6E1D8] bg-[#F7F5F2] lg:grid-cols-12">
          <Link to={`/blog/${leadStory.slug}`} className="relative flex aspect-[16/10] w-full items-end overflow-hidden rounded-2xl bg-[#EAE6DF] lg:col-span-7">
            <Image
              imgSrc={leadStory.coverImage}
              fallbackSrc={storyFallback(0, 0)}
              imgAlt={leadStory.title}
              className="absolute inset-0 h-full w-full object-cover"
              style={{ width: "100%" }}
            />
            <span className="absolute left-4 top-4 bg-white px-3 py-1 text-[9px] font-medium uppercase tracking-[0.16em] text-[#171512]">Featured essay</span>
          </Link>
          <div className="flex min-w-0 flex-col justify-between p-5 sm:p-8 lg:col-span-5 lg:p-10">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-[9px] uppercase tracking-[0.18em] text-[#756F66]">
                <span>{leadStory.category}</span><span>•</span><span>{leadStory.readTime}</span>
              </div>
              <h2 className="mt-4 text-2xl font-medium leading-tight tracking-tight sm:text-3xl">{leadStory.title}</h2>
              <p className="mt-3 text-xs leading-relaxed text-[#57524B] sm:text-sm">{leadStory.excerpt}</p>
            </div>
            <Link to={`/blog/${leadStory.slug}`} className="mt-7 inline-flex items-center gap-2 self-start border-b border-[#171512] pb-1 text-[10px] font-semibold uppercase tracking-[0.16em] transition-colors hover:border-[#C32929] hover:text-[#C32929]">
              Read the essay <FiArrowUpRight aria-hidden="true" />
            </Link>
          </div>
        </section>

        <div className="mt-8 flex w-full max-w-full gap-2 overflow-x-auto pb-1">
          {filters.map((filter) => (
            <Button key={filter} btnText={filter} aria-pressed={activeFilter === filter} onClick={() => setActiveFilter(filter)} className={`shrink-0 rounded-full border px-4 py-2 text-[9px] font-medium uppercase tracking-[0.13em] transition-colors duration-200 sm:text-[10px] ${activeFilter === filter ? "border-[#171512] bg-[#171512] text-white" : "border-[#E4DFD7] text-[#57524B] hover:border-[#171512] hover:text-[#171512]"}`} />
          ))}
        </div>

        <div className="mt-5 grid min-w-0 grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {stories.map((story, index) => (
            <article key={story.slug} className="min-w-0 border border-[#E6E1D8] bg-white">
              <Link to={`/blog/${story.slug}`} className="relative block aspect-[4/3] overflow-hidden bg-[#F3F1ED]">
                <Image
                  imgSrc={story.coverImage}
                  fallbackSrc={storyFallback(index + 1, 0)}
                  imgAlt={story.title}
                  className="h-full w-full object-cover"
                  style={{ width: "100%" }}
                />
              </Link>
              <div className="p-5">
                <div className="flex items-center justify-between gap-2 text-[9px] uppercase tracking-[0.14em] text-[#756F66]">
                  <span className="truncate">{story.category}</span><span className="shrink-0">{story.readTime}</span>
                </div>
                <h2 className="mt-2 line-clamp-2 text-lg font-medium leading-snug">
                  <Link to={`/blog/${story.slug}`} className="transition-colors hover:text-[#C32929]">{story.title}</Link>
                </h2>
                <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-[#57524B]">{story.excerpt}</p>
                <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E8E4DD] pt-3">
                  <span className="text-[9px] uppercase tracking-[0.12em] text-[#8A8A8A]">{story.date}</span>
                  <Link to={`/blog/${story.slug}`} aria-label={`Read ${story.title}`} className="inline-flex shrink-0 items-center gap-1 border-b border-[#171512] pb-0.5 text-[9px] font-medium uppercase tracking-[0.12em] hover:border-[#C32929] hover:text-[#C32929]">Read story <FiArrowUpRight /></Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        {!stories.length && <p className="py-12 text-center text-xs text-[#756F66]">No essays in this edition yet.</p>}
      </Container>
    </main>
  );
};

export default Blog;
