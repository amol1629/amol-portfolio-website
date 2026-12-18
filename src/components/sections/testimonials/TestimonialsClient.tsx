"use client";

import { useRef, useEffect, useState, memo, useMemo } from "react";
import Image from "next/image";
import { Star, ChevronLeft, ChevronRight, LayoutGrid, Rows3 } from "lucide-react";
import { motion } from "framer-motion";
import { useReducedMotion, useMediaQuery } from "@/hooks";
import { LiquidGlassCard, glassAccentColors, Tooltip } from "@/components/shared";
import type { Testimonial } from "./testimonials.data";
import type { ReactNode } from "react";

interface TestimonialsClientProps {
  testimonials: Testimonial[];
}

const CARD_WIDTH = 450 + 24;

interface TestimonialCardProps {
  testimonial: Testimonial;
  isMasonry?: boolean;
  fullQuote?: boolean;
}

const TestimonialCard = memo(function TestimonialCard({ testimonial, isMasonry = false, fullQuote = false }: TestimonialCardProps): ReactNode {
  const colors = glassAccentColors[testimonial.accent];
  const [isInView, setIsInView] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setIsInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.3 }
    );

    if (cardRef.current) {
      observer.observe(cardRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={cardRef}
      className={`group h-full ${isMasonry ? "w-full" : "w-[400px] md:w-[450px] flex-shrink-0"}`}
    >
      <LiquidGlassCard
        className={`h-full relative overflow-hidden flex flex-col ${isMasonry ? "min-h-[280px]" : ""}`}
        style={{
          boxShadow: `0 0 0 1px ${colors.border}, 0 4px 20px rgba(0,0,0,0.2)`,
        }}
      >
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"
          style={{
            background: `radial-gradient(600px circle at var(--mouse-x, 50%) var(--mouse-y, 50%), ${colors.glow}, transparent 40%)`,
          }}
        />

        <div
          className="absolute -top-4 -left-2 text-[120px] font-serif leading-none pointer-events-none select-none"
          style={{
            background: `linear-gradient(135deg, ${colors.text}20, ${colors.text}05)`,
            WebkitBackgroundClip: "text",
            WebkitTextFillColor: "transparent",
            backgroundClip: "text",
          }}
        >
          &ldquo;
        </div>

        <div className="flex items-center justify-between mb-4 relative z-10">
          {testimonial.highlight && (
            <span
              className="px-3 py-1 text-xs font-medium rounded-full border"
              style={{
                background: colors.bg,
                color: colors.text,
                borderColor: colors.border,
              }}
            >
              {testimonial.highlight}
            </span>
          )}
          <div className="flex gap-0.5">
            {Array.from({ length: testimonial.rating }).map((_, i) => (
              <Star
                key={i}
                className="w-3.5 h-3.5 transition-all duration-300"
                style={{
                  fill: isInView ? "#fbbf24" : "transparent",
                  color: isInView ? "#fbbf24" : "rgba(255,255,255,0.2)",
                  transitionDelay: isInView ? `${i * 100}ms` : "0ms",
                }}
              />
            ))}
          </div>
        </div>

        <p className={`mobile-type-body text-[rgb(var(--color-fg-secondary))] leading-relaxed mb-6 relative z-10 ${isMasonry && !fullQuote ? "line-clamp-4" : ""}`}>
          {testimonial.content}
        </p>

        <div className="flex items-center gap-4 relative z-10 mt-auto">
          <div
            className="relative w-12 h-12 rounded-full overflow-hidden transition-transform duration-300 md:group-hover:scale-105"
            style={{
              background: colors.bg,
              boxShadow: `0 0 0 2px ${colors.border}`,
            }}
          >
            {testimonial.image ? (
              <Image
                src={testimonial.image}
                alt={testimonial.author}
                fill
                sizes="48px"
                className="object-cover"
              />
            ) : (
              <div
                className="w-full h-full flex items-center justify-center text-lg font-bold"
                style={{ color: colors.text }}
              >
                {testimonial.author.charAt(0)}
              </div>
            )}
          </div>
          <div>
            <div className="font-semibold text-[rgb(var(--color-fg-primary))]">
              {testimonial.author}
            </div>
            <div className="text-sm text-[rgb(var(--color-fg-tertiary))]">
              {testimonial.role}
            </div>
            <div className="text-xs" style={{ color: colors.text }}>
              {testimonial.company}
            </div>
          </div>
        </div>
      </LiquidGlassCard>
    </div>
  );
});

function MobileTestimonials({ testimonials }: TestimonialsClientProps): ReactNode {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const observer = new IntersectionObserver(entries => {
      const visible = entries.filter(entry => entry.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActiveIndex(Number(visible.target.getAttribute("data-slide-index")));
    }, { root: track, threshold: 0.6 });
    Array.from(track.children).forEach(slide => observer.observe(slide));
    return () => observer.disconnect();
  }, [testimonials]);

  const goTo = (index: number) => {
    const track = trackRef.current;
    const slide = track?.children[index] as HTMLElement | undefined;
    if (track && slide) track.scrollTo({ left: slide.offsetLeft, behavior: prefersReducedMotion ? "instant" : "smooth" });
  };

  if (!testimonials.length) return null;

  return (
    <section aria-label="Client testimonials" aria-roledescription="carousel">
      <p className="mobile-type-label text-[rgb(var(--color-fg-secondary))] mb-4">Swipe to read what teams say.</p>
      <div ref={trackRef} tabIndex={0} aria-label="Swipeable testimonials" data-lenis-prevent
        className="mobile-testimonial-track relative flex items-stretch gap-4 overflow-x-auto snap-x snap-mandatory overscroll-x-contain pb-2"
        onKeyDown={event => {
          if (event.key === "ArrowLeft") { event.preventDefault(); goTo(Math.max(0, activeIndex - 1)); }
          else if (event.key === "ArrowRight") { event.preventDefault(); goTo(Math.min(testimonials.length - 1, activeIndex + 1)); }
          else if (event.key === "Home") { event.preventDefault(); goTo(0); }
          else if (event.key === "End") { event.preventDefault(); goTo(testimonials.length - 1); }
        }}>
        {testimonials.map((testimonial, index) => (
          <article key={testimonial.id} data-slide-index={index} aria-label={`${index + 1} of ${testimonials.length}: ${testimonial.author}`} aria-roledescription="slide" className="shrink-0 basis-full min-w-0 snap-start snap-always">
            <TestimonialCard testimonial={testimonial} isMasonry fullQuote />
          </article>
        ))}
      </div>
      <div className="flex items-center justify-between gap-3 mt-4">
        <button type="button" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} aria-label="Previous testimonial" className="mobile-testimonial-control"><ChevronLeft className="size-5" /></button>
        <div className="min-w-0 text-center">
          <p role="status" aria-live="polite" aria-atomic="true" className="mobile-type-label text-[rgb(var(--color-fg-secondary))]">{activeIndex + 1} of {testimonials.length}</p>
          <div aria-hidden="true" className="flex flex-wrap justify-center gap-1.5 mt-2">{testimonials.map((testimonial, index) => <span key={testimonial.id} className={`h-1.5 rounded-full ${index === activeIndex ? "w-4 bg-cyan-400" : "w-1.5 bg-white/25"}`} />)}</div>
        </div>
        <button type="button" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex === testimonials.length - 1} aria-label="Next testimonial" className="mobile-testimonial-control"><ChevronRight className="size-5" /></button>
      </div>
    </section>
  );
}

function TestimonialsClientComponent({ testimonials }: TestimonialsClientProps): ReactNode {
  const prefersReducedMotion = useReducedMotion();
  const isDesktop = useMediaQuery("(min-width: 768px)");
  const [isPaused, setIsPaused] = useState(false);
  const [viewMode, setViewMode] = useState<"carousel" | "masonry">("carousel");
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef<HTMLDivElement>(null);
  const positionRef = useRef(0);

  const totalCards = testimonials.length;

  useEffect(() => {
    if (!isDesktop || prefersReducedMotion || !scrollRef.current || viewMode !== "carousel") return;

    const scrollElement = scrollRef.current;
    let animationId: number;
    const speed = 0.5;

    const animate = () => {
      if (!isPaused) {
        positionRef.current -= speed;
        const halfWidth = scrollElement.scrollWidth / 2;
        if (Math.abs(positionRef.current) >= halfWidth) {
          positionRef.current = 0;
        }
        scrollElement.style.transform = `translateX(${positionRef.current}px)`;

        const newIndex = Math.floor(Math.abs(positionRef.current) / CARD_WIDTH) % totalCards;
        setCurrentIndex(newIndex);
      }
      animationId = requestAnimationFrame(animate);
    };

    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, [isDesktop, prefersReducedMotion, isPaused, viewMode, totalCards]);

  const scrollToCard = (index: number) => {
    if (!scrollRef.current) return;
    positionRef.current = -index * CARD_WIDTH;
    scrollRef.current.style.transform = `translateX(${positionRef.current}px)`;
    setCurrentIndex(index);
  };

  const handlePrev = () => {
    const newIndex = currentIndex === 0 ? totalCards - 1 : currentIndex - 1;
    scrollToCard(newIndex);
    setIsPaused(true);
  };

  const handleNext = () => {
    const newIndex = (currentIndex + 1) % totalCards;
    scrollToCard(newIndex);
    setIsPaused(true);
  };

  const duplicatedTestimonials = useMemo(() => [...testimonials, ...testimonials], [testimonials]);

  return (
    <>
      <div className="hidden md:flex md:flex-row md:items-end md:justify-between gap-4 mb-12">
        <div className="hidden md:flex items-center gap-1 p-1 rounded-lg bg-white/5 border border-white/10 self-start md:self-auto md:ml-auto">
          <Tooltip content="Carousel view" position="bottom">
            <button
              type="button"
              onClick={() => setViewMode("carousel")}
              className={`min-w-[44px] min-h-[44px] p-2.5 rounded-md transition-all flex items-center justify-center ${
                viewMode === "carousel"
                  ? "bg-white/10 text-white"
                  : "text-[rgb(var(--color-fg-tertiary))] hover:text-white"
              }`}
              aria-label="Carousel view"
            >
              <Rows3 className="w-5 h-5" />
            </button>
          </Tooltip>
          <Tooltip content="Grid view" position="bottom">
            <button
              type="button"
              onClick={() => setViewMode("masonry")}
              className={`min-w-[44px] min-h-[44px] p-2.5 rounded-md transition-all flex items-center justify-center ${
                viewMode === "masonry"
                  ? "bg-white/10 text-white"
                  : "text-[rgb(var(--color-fg-tertiary))] hover:text-white"
              }`}
              aria-label="Grid view"
            >
              <LayoutGrid className="w-5 h-5" />
            </button>
          </Tooltip>
        </div>
      </div>

      {/* Mobile: native swipe navigation, with no autoplay or truncated quotes. */}
      <div className="md:hidden">
        <MobileTestimonials testimonials={testimonials} />
      </div>

      {/* Desktop View */}
      <div className="hidden md:block">
        {viewMode === "carousel" ? (
          <div>
            <div
              className="relative"
              onMouseEnter={() => setIsPaused(true)}
              onMouseLeave={() => setIsPaused(false)}
            >
              <button
                type="button"
                onClick={handlePrev}
                className="absolute left-0 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors -ml-5"
                aria-label="Previous testimonial"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                className="absolute right-0 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-white hover:bg-white/20 transition-colors -mr-5"
                aria-label="Next testimonial"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              {/* Keep horizontal clipping while leaving room for hover lift and shadows. */}
              <div className="overflow-hidden px-4 py-8 -my-8">
                <div
                  ref={scrollRef}
                  className="flex gap-6"
                  style={{ width: "max-content" }}
                >
                  {duplicatedTestimonials.map((testimonial, index) => (
                    <TestimonialCard key={`${testimonial.id}-${index}`} testimonial={testimonial} />
                  ))}
                </div>
              </div>
            </div>

            <div className="flex justify-center gap-2 mt-8">
              {testimonials.map((_, index) => (
                <button
                  key={index}
                  type="button"
                  onClick={() => {
                    scrollToCard(index);
                    setIsPaused(true);
                  }}
                  className="min-w-[44px] min-h-[44px] flex items-center justify-center"
                  aria-label={`Go to testimonial ${index + 1}`}
                >
                  <span
                    className={`rounded-full transition-all duration-300 ${
                      index === currentIndex
                        ? "w-6 h-2 bg-gradient-to-r from-cyan-400 to-purple-400"
                        : "w-2 h-2 bg-white/20 hover:bg-white/40"
                    }`}
                  />
                </button>
              ))}
            </div>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1, duration: 0.4 }}
              >
                <TestimonialCard testimonial={testimonial} isMasonry />
              </motion.div>
            ))}
          </motion.div>
        )}
      </div>
    </>
  );
}

export const TestimonialsClient = memo(TestimonialsClientComponent);
