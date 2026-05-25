import React, { useEffect, useRef } from "react";

// ─── Project images from /public/images ────────────────────────────────────────
// Row 1: website / app screenshots (motionsites gifs as fillers for visual rows)
const ALL_IMAGES: string[] = [
  "/images/surrendraw.png",
  "/images/surrendraw1.png",
  "/images/aditya.png",
  "/images/aditya1.png",
  "/images/aditya2.png",
  "/images/sentinetal.png",
  "/images/sentinetal1.png",
  "/images/sentinetal2.png",
  "/images/mlpart1.png",
  "/images/qualcomm.png",
  "/images/flutter.png",
  "/images/pythoncertificate.png",
  "/images/Screenshot%202026-05-10%20151938.png",
  "/images/Screenshot%202026-05-23%20225458.png",
  "/images/Screenshot%202026-05-23%20225622.png",
];

const ROW_1 = ALL_IMAGES.slice(0, 8);
const ROW_2 = ALL_IMAGES.slice(8);

// Triple each row for seamless infinite loop
const ROW_1_TRIPLED = [...ROW_1, ...ROW_1, ...ROW_1];
const ROW_2_TRIPLED = [...ROW_2, ...ROW_2, ...ROW_2];

// ─── CinematicMarquee ─────────────────────────────────────────────────────────
const CinematicMarquee: React.FC = () => {
  const sectionRef = useRef<HTMLElement>(null);
  const row1Ref = useRef<HTMLDivElement>(null);
  const row2Ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const row1 = row1Ref.current;
    const row2 = row2Ref.current;
    if (!section || !row1 || !row2) return;

    // ── Constants ──────────────────────────────────────────────────────────
    const LERP = 0.18;
    const DRIFT_PX_PER_FRAME = 0.35; // gentle auto-scroll when idle
    const MAX_VEL_CONTRIBUTION = 8;  // px per frame max from scroll velocity

    const mq = window.matchMedia("(max-width: 768px)");
    let imgWidth = mq.matches ? 260 : 420;
    let itemWidth = imgWidth + 12; // image width + gap (gap-3 = 12px)
    let loop1Width = ROW_1.length * itemWidth;
    let loop2Width = ROW_2.length * itemWidth;

    const onMqChange = () => {
      imgWidth = mq.matches ? 260 : 420;
      itemWidth = imgWidth + 12;
      loop1Width = ROW_1.length * itemWidth;
      loop2Width = ROW_2.length * itemWidth;
    };
    mq.addEventListener("change", onMqChange);

    // ── State ──────────────────────────────────────────────────────────────
    let x1 = 0;          // current rendered position row1
    let x2 = 0;          // current rendered position row2
    let targetX1 = 0;    // scroll-driven target row1
    let targetX2 = 0;    // scroll-driven target row2
    let drift1 = 0;      // auto-drift accumulator row1
    let drift2 = 0;      // auto-drift accumulator row2

    let lastScrollY = window.scrollY;
    let scrollVel = 0;   // raw px/frame velocity from scroll delta
    let rafId = 0;

    // ── Compute scroll-driven target ────────────────────────────────────────
    const computeTarget = () => {
      const rect = section.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const sectionTop = rect.top + window.scrollY;
      const entryPoint = window.scrollY + viewportHeight;

      if (entryPoint < sectionTop) {
        // Section is still below viewport, keep centered
        targetX1 = 0;
        targetX2 = 0;
        return;
      }

      const scrollRange = rect.height + viewportHeight;
      const progress = Math.max(0, Math.min(scrollRange, entryPoint - sectionTop));
      
      // Bounded parallax range of 400px centered around 0
      const offset = (progress / scrollRange) * 400;
      targetX1 = offset - 200;
      targetX2 = -(offset - 200);
    };

    computeTarget();
    x1 = targetX1;
    x2 = targetX2;

    // ── Scroll listener (tracks velocity via delta) ──────────────────────────
    const onScroll = () => {
      const now = window.scrollY;
      scrollVel = now - lastScrollY;
      lastScrollY = now;
      computeTarget();
    };

    window.addEventListener("scroll", onScroll, { passive: true });

    // ── rAF render loop ──────────────────────────────────────────────────────
    const tick = () => {
      // Velocity contribution — capped to prevent wild jumps
      const velBoost = Math.max(-MAX_VEL_CONTRIBUTION, Math.min(MAX_VEL_CONTRIBUTION, scrollVel * 0.18));
      // Decay scroll velocity each frame so it doesn't accumulate
      scrollVel *= 0.72;

      // Accumulate drift (always-on slow movement)
      drift1 += DRIFT_PX_PER_FRAME + velBoost;
      drift2 -= DRIFT_PX_PER_FRAME + velBoost;

      // Lerp toward scroll-driven target — high factor = responsive
      x1 += (targetX1 - x1) * LERP;
      x2 += (targetX2 - x2) * LERP;

      // Combine scroll position + drift
      const finalX1 = x1 + drift1;
      const finalX2 = x2 + drift2;

      // Wrap values seamlessly within single-loop widths
      const wrappedX1 = ((finalX1 % loop1Width) + loop1Width) % loop1Width - loop1Width;
      const wrappedX2 = ((finalX2 % loop2Width) + loop2Width) % loop2Width - loop2Width;

      // Use hardware-accelerated transform only
      row1.style.transform = `translate3d(${wrappedX1.toFixed(2)}px,0,0)`;
      row2.style.transform = `translate3d(${wrappedX2.toFixed(2)}px,0,0)`;

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", onMqChange);
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      style={{ background: "#0C0C0C", overflow: "hidden" }}
      className="pt-24 sm:pt-32 md:pt-40 pb-10"
    >
      {/* ── Row 1: moves RIGHT ── */}
      <div className="overflow-hidden mb-3">
        <div
          ref={row1Ref}
          className="flex gap-3"
          style={{ willChange: "transform", width: "max-content" }}
        >
          {ROW_1_TRIPLED.map((src, i) => (
            <img
              key={`r1-${i}`}
              src={src}
              alt=""
              loading="lazy"
              draggable={false}
              className="rounded-2xl object-cover flex-shrink-0 select-none w-[260px] h-[167px] md:w-[420px] md:h-[270px]"
            />
          ))}
        </div>
      </div>

      {/* ── Row 2: moves LEFT ── */}
      <div className="overflow-hidden">
        <div
          ref={row2Ref}
          className="flex gap-3"
          style={{ willChange: "transform", width: "max-content" }}
        >
          {ROW_2_TRIPLED.map((src, i) => (
            <img
              key={`r2-${i}`}
              src={src}
              alt=""
              loading="lazy"
              draggable={false}
              className="rounded-2xl object-cover flex-shrink-0 select-none w-[260px] h-[167px] md:w-[420px] md:h-[270px]"
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default CinematicMarquee;
