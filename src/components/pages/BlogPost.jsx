import React from "react";
import { Link, useParams } from "react-router-dom";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import Container from "../Container";
import Image from "../Image";
import ProductCard from "../ProductCard";
import { useShop } from "../../context/ShopContext";
import { editorialStories } from "./Blog";

const BlogPost = () => {
  const { slug } = useParams();
  const { products } = useShop();
  const storyIndex = editorialStories.findIndex((story) => story.slug === slug);
  const story = editorialStories[storyIndex];
  const previous = editorialStories[(storyIndex - 1 + editorialStories.length) % editorialStories.length];
  const next = editorialStories[(storyIndex + 1) % editorialStories.length];
  const featuredPieces = products.slice(0, 3);
  const productImages = products.flatMap((product) => [product.images?.[0], product.thumbnail]).filter(Boolean);
  const safeStoryIndex = storyIndex >= 0 ? storyIndex : 0;
  const coverFallback = productImages.length
    ? productImages[(safeStoryIndex * 2) % productImages.length]
    : undefined;
  const detailFallback = productImages.length
    ? productImages[(safeStoryIndex * 2 + 1) % productImages.length]
    : undefined;

  if (!story) {
    return (
      <Container className="py-16 text-center sm:py-24">
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">The UOMO Journal</p>
        <h1 className="mt-2 text-2xl font-medium text-[#171512]">This essay is not in the archive</h1>
        <Link to="/blog" className="mt-5 inline-block border-b border-[#171512] pb-1 text-[10px] font-medium uppercase tracking-[0.15em]">Return to the journal</Link>
      </Container>
    );
  }

  return (
    <main className="min-w-0 overflow-x-clip bg-white text-[#171512]">
      <div className="border-b border-[#E6E1D8] bg-[#F7F5F2] py-3">
        <Container>
          <div className="flex min-w-0 items-center gap-2 overflow-hidden text-[9px] uppercase tracking-[0.16em] text-[#756F66] sm:text-[10px]">
            <Link to="/blog" className="shrink-0 hover:text-[#C32929]">Journal</Link><span>/</span><span className="truncate">{story.title}</span>
          </div>
        </Container>
      </div>

      <Container className="py-8 sm:py-12">
        <article className="mx-auto min-w-0 max-w-3xl">
          <header className="text-center">
            <p className="text-[10px] font-medium uppercase tracking-[0.22em] text-[#C32929]">{story.category}</p>
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[10px] uppercase tracking-[0.12em] text-[#756F66]">
              <span>{story.date}</span><span>•</span><span>{story.readTime}</span>
            </div>
            <h1 className="mx-auto mt-4 max-w-2xl text-3xl font-medium leading-tight tracking-tight sm:text-4xl">{story.title}</h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-[#57524B]">{story.excerpt}</p>
          </header>

          <figure className="mt-8 aspect-[16/9] overflow-hidden rounded-2xl border border-[#E6E1D8] bg-[#F3F1ED]">
            <Image
              imgSrc={story.coverImage}
              fallbackSrc={coverFallback}
              imgAlt={story.title}
              className="h-full w-full object-cover"
            />
          </figure>

          <div className="mx-auto mt-8 max-w-2xl space-y-5 text-sm leading-8 text-[#3A3631] sm:mt-10 sm:text-[15px]">
            {story.paragraphs.map((paragraph, index) => (
              <React.Fragment key={paragraph}>
                <p>{paragraph}</p>
                {index === 0 && (
                  <figure className="overflow-hidden rounded-xl bg-[#F3F1ED]">
                    <Image
                      imgSrc={story.detailImage}
                      fallbackSrc={detailFallback}
                      imgAlt={`${story.title} atelier detail`}
                      className="aspect-[16/9] w-full object-cover"
                    />
                  </figure>
                )}
                {index === 1 && (
                  <blockquote className="border-l-2 border-[#C32929] py-2 pl-5 text-lg font-medium leading-relaxed tracking-tight text-[#171512] sm:pl-7 sm:text-xl">
                    “{story.quote}”
                  </blockquote>
                )}
              </React.Fragment>
            ))}
          </div>

          {featuredPieces.length > 0 && (
            <section className="mt-12 border-t border-[#E8E4DD] pt-7 sm:mt-14">
              <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-[#C32929]">Selected from the archive</p>
              <h2 className="mt-1.5 text-xl font-medium tracking-tight sm:text-2xl">Featured pieces from the story</h2>
              <div className="mt-5 grid grid-cols-2 gap-3 sm:gap-5 md:grid-cols-3">
                {featuredPieces.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
            </section>
          )}

          <nav aria-label="Journal navigation" className="mt-10 grid grid-cols-2 gap-3 border-y border-[#E8E4DD] py-5 sm:mt-12 sm:gap-6">
            <Link to={`/blog/${previous.slug}`} className="group flex min-w-0 items-center gap-2 text-left">
              <FiArrowLeft aria-hidden="true" className="shrink-0" />
              <span className="min-w-0"><span className="block text-[9px] uppercase tracking-[0.14em] text-[#756F66]">Previous essay</span><span className="mt-1 block line-clamp-2 text-xs font-medium transition-colors group-hover:text-[#C32929]">{previous.title}</span></span>
            </Link>
            <Link to={`/blog/${next.slug}`} className="group flex min-w-0 items-center justify-end gap-2 text-right">
              <span className="min-w-0"><span className="block text-[9px] uppercase tracking-[0.14em] text-[#756F66]">Next essay</span><span className="mt-1 block line-clamp-2 text-xs font-medium transition-colors group-hover:text-[#C32929]">{next.title}</span></span>
              <FiArrowRight aria-hidden="true" className="shrink-0" />
            </Link>
          </nav>
        </article>
      </Container>
    </main>
  );
};

export default BlogPost;
