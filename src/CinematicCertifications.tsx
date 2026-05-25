import { useState, useEffect, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowUpRight } from "lucide-react";

gsap.registerPlugin(ScrollTrigger);

/* ─────────────── DATA ─────────────── */
const CERTS = [
  {
    name: "Supervised Machine Learning",
    subtitle: "Regression & Classification",
    issuer: "DeepLearning.AI",
    issuedBy: "Andrew Ng",
    year: "2024",
    image: "/images/mlpart1.png",
    credentialUrl: "#",
    themeFrom: "#3B82F6",
    glowRgb: "59,130,246",
    monogram: "ML",
    tag: "AI / Machine Learning",
  },
  {
    name: "Qualcomm AI Upskilling",
    subtitle: "Edge AI & On-Device Optimization",
    issuer: "Qualcomm",
    issuedBy: "Official Programme",
    year: "2024",
    image: "/images/qualcomm.png",
    credentialUrl: "#",
    themeFrom: "#A855F7",
    glowRgb: "168,85,247",
    monogram: "QA",
    tag: "Edge AI",
  },
  {
    name: "Flutter & Dart",
    subtitle: "The Complete Development Guide",
    issuer: "Udemy",
    issuedBy: "Industry Expert",
    year: "2023",
    image: "/images/flutter.png",
    credentialUrl: "#",
    themeFrom: "#F59E0B",
    glowRgb: "245,158,11",
    monogram: "FL",
    tag: "Mobile Development",
  },
  {
    name: "Python Programming",
    subtitle: "Foundation Certification",
    issuer: "Onwingspan",
    issuedBy: "NPTEL Initiative",
    year: "2023",
    image: "/images/pythoncertificate.png",
    credentialUrl: "#",
    themeFrom: "#10B981",
    glowRgb: "16,185,129",
    monogram: "PY",
    tag: "Programming",
  },
] as const;

const CERT_RGB = CERTS.map(c => ({
  r: parseInt(c.themeFrom.slice(1, 3), 16),
  g: parseInt(c.themeFrom.slice(3, 5), 16),
  b: parseInt(c.themeFrom.slice(5, 7), 16),
  glow: c.glowRgb.split(",").map(Number) as [number, number, number],
}));

const N = CERTS.length;
const SCROLL_STEP_VH = 72;

/* ─────────────── MATH HELPERS ─────────────── */
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const clamp = (v: number, lo: number, hi: number) =>
  Math.max(lo, Math.min(hi, v));

type CertRgb = typeof CERT_RGB[number];

function mixColor(ca: CertRgb, cb: CertRgb, t: number) {
  return `rgb(${Math.round(lerp(ca.r, cb.r, t))},${Math.round(lerp(ca.g, cb.g, t))},${Math.round(lerp(ca.b, cb.b, t))})`;
}

function mixGlow(ca: CertRgb, cb: CertRgb, t: number) {
  const [ra, ga, ba] = ca.glow;
  const [rb, gb, bb] = cb.glow;
  return `${Math.round(lerp(ra, rb, t))},${Math.round(lerp(ga, gb, t))},${Math.round(lerp(ba, bb, t))}`;
}

function activeBlend(progress: number) {
  const idx = clamp(Math.floor(progress), 0, N - 1);
  const next = clamp(idx + 1, 0, N - 1);
  const mix = progress - idx;
  return {
    color: mixColor(CERT_RGB[idx], CERT_RGB[next], mix),
    glow: mixGlow(CERT_RGB[idx], CERT_RGB[next], mix),
    idxA: idx,
    idxB: next,
    mix,
  };
}

/* ─────────────── 3D CAROUSEL SLOTS ─────────────── */
function buildSlots(compact: boolean) {
  const Rx = compact ? 460 : 740;
  const Ry = compact ? 340 : 660;
  const step = compact ? 34 : 36;
  const zDepth = compact ? 140 : 190;

  return Array.from({ length: 5 }, (_, i) => {
    const t = i - 2;
    const rad = (t * step * Math.PI) / 180;
    const dist = Math.abs(t);
    return {
      x: -Rx * Math.sin(rad),
      y: Ry * (1 - Math.cos(rad)),
      z: -dist * zDepth,
      scale: dist === 0 ? 1.0 : dist === 1 ? 0.78 : 0.58,
      opacity: dist === 0 ? 1.0 : dist === 1 ? 0.6 : 0.28,
      rotY: compact ? t * 7 : t * 13,
      zIdx: dist === 0 ? 10 : dist === 1 ? 6 : 2,
    };
  });
}

type Slot = ReturnType<typeof buildSlots>[number];

function interpolate(slots: Slot[], slotPos: number) {
  const lo = clamp(Math.floor(slotPos), 0, 4);
  const hi = clamp(Math.ceil(slotPos), 0, 4);
  const t = slotPos - lo;
  const A = slots[lo];
  const B = slots[hi];
  return {
    x: lerp(A.x, B.x, t),
    y: lerp(A.y, B.y, t),
    z: lerp(A.z, B.z, t),
    scale: lerp(A.scale, B.scale, t),
    opacity: lerp(A.opacity, B.opacity, t),
    rotY: lerp(A.rotY, B.rotY, t),
    zIdx: Math.round(lerp(A.zIdx, B.zIdx, t)),
  };
}

type CardCache = {
  slotPos: number;
  transform: string;
  opacity: string;
  zIndex: string;
  pointerEvents: string;
};

/* ─────────────── MAIN COMPONENT ─────────────── */
export default function CinematicCertifications() {
  const isLight = false;
  const isLightRef = useRef(false);
  const slotsRef = useRef(buildSlots(false));

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  const stageRef = useRef<HTMLDivElement>(null);
  const bgEls = useRef<(HTMLDivElement | null)[]>([]);
  const glowEls = useRef<(HTMLDivElement | null)[]>([]);
  const cardEls = useRef<(HTMLDivElement | null)[]>([]);
  const innerEls = useRef<(HTMLDivElement | null)[]>([]);
  const dotEls = useRef<(HTMLDivElement | null)[]>([]);
  const labelEl = useRef<HTMLSpanElement>(null);
  const counterEl = useRef<HTMLSpanElement>(null);
  const lastLabelColor = useRef("");

  const lastProgress = useRef(0);
  const centerState = useRef<boolean[]>(Array(N).fill(false));
  const cardCache = useRef<CardCache[]>(
    Array.from({ length: N }, () => ({
      slotPos: NaN,
      transform: "",
      opacity: "",
      zIndex: "",
      pointerEvents: "",
    }))
  );
  const bgOpacity = useRef<number[]>(Array(N).fill(-1));
  const rafId = useRef(0);
  const lastDotProgress = useRef(-999);

  /* ── Center card glow/border styles ── */
  const applyCenterStyles = (ci: number, isCenter: boolean) => {
    const inner = innerEls.current[ci];
    if (!inner) return;
    const cert = CERTS[ci];

    inner.style.boxShadow = isCenter
      ? `0 32px 80px rgba(0,0,0,0.7), 0 0 60px rgba(${cert.glowRgb},0.35), inset 0 1px 0 rgba(215,226,234,0.08)`
      : "0 8px 24px rgba(0,0,0,0.5)";
    inner.style.borderColor = isCenter
      ? `rgba(${cert.glowRgb},0.55)`
      : "rgba(215,226,234,0.1)";
  };

  /* ── Per-frame update ── */
  const updateCards = (progress: number) => {
    lastProgress.current = progress;
    const slots = slotsRef.current;

    /* Background opacities */
    CERTS.forEach((_, ci) => {
      const w = clamp(1 - Math.abs(progress - ci), 0, 1);
      const rounded = Math.round(w * 1000) / 1000;
      if (bgOpacity.current[ci] === rounded) return;
      bgOpacity.current[ci] = rounded;
      const op = String(rounded);
      const bg = bgEls.current[ci];
      const gl = glowEls.current[ci];
      if (bg) bg.style.opacity = op;
      if (gl) gl.style.opacity = op;
    });

    /* Card transforms */
    CERTS.forEach((_, ci) => {
      const el = cardEls.current[ci];
      if (!el) return;

      const slotPos = 2 + progress - ci;
      const cache = cardCache.current[ci];

      if (slotPos < -0.7 || slotPos > 4.7) {
        if (cache.slotPos !== -999) {
          cache.slotPos = -999;
          el.style.opacity = "0";
          el.style.pointerEvents = "none";
        }
        if (centerState.current[ci]) {
          centerState.current[ci] = false;
          applyCenterStyles(ci, false);
        }
        return;
      }

      const clamped = clamp(slotPos, 0, 4);
      const isCenter = Math.abs(slotPos - 2) < 0.12;
      const pointerEvents =
        Math.abs(slotPos - 2) < 0.5 ? "auto" : "none";

      if (
        Math.abs(cache.slotPos - clamped) > 0.002 ||
        Number.isNaN(cache.slotPos)
      ) {
        const { x, y, z, scale, opacity, rotY, zIdx } = interpolate(
          slots,
          clamped
        );
        const transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), calc(-50% + ${y.toFixed(1)}px), ${z.toFixed(1)}px) scale(${scale.toFixed(3)}) rotateY(${rotY.toFixed(1)}deg)`;
        const opacityStr = opacity.toFixed(3);
        const zIndex = String(zIdx);

        if (cache.transform !== transform) {
          cache.transform = transform;
          el.style.transform = transform;
        }
        if (cache.opacity !== opacityStr) {
          cache.opacity = opacityStr;
          el.style.opacity = opacityStr;
        }
        if (cache.zIndex !== zIndex) {
          cache.zIndex = zIndex;
          el.style.zIndex = zIndex;
        }
        cache.slotPos = clamped;
      }

      if (cache.pointerEvents !== pointerEvents) {
        cache.pointerEvents = pointerEvents;
        el.style.pointerEvents = pointerEvents;
      }

      if (isCenter !== centerState.current[ci]) {
        centerState.current[ci] = isCenter;
        applyCenterStyles(ci, isCenter);
        el.style.willChange = isCenter ? "transform, opacity" : "auto";
      }
    });

    /* Label / counter */
    const blend = activeBlend(progress);
    const curr = CERTS[blend.idxA];

    if (labelEl.current) {
      const activeIdx = Math.round(progress);
      const newText = CERTS[activeIdx]?.issuer || curr.issuer;
      if (labelEl.current.textContent !== newText)
        labelEl.current.textContent = newText;
      if (blend.color !== lastLabelColor.current) {
        lastLabelColor.current = blend.color;
        labelEl.current.style.color = blend.color;
      }
    }
    if (counterEl.current) {
      const activeIdx = Math.round(progress);
      counterEl.current.textContent = `${String(activeIdx + 1).padStart(2, "0")} / ${String(N).padStart(2, "0")}`;
    }

    /* Progress dots */
    if (Math.abs(progress - lastDotProgress.current) > 0.005) {
      lastDotProgress.current = progress;
      dotEls.current.forEach((dot, i) => {
        if (!dot) return;
        const dist = Math.abs(i - progress);
        if (dist < 1) {
          const w = 1 - dist;
          const start = clamp(Math.floor(i), 0, N - 1);
          const end = clamp(start + 1, 0, N - 1);
          const t = i - start;
          const dotColor = mixColor(
            CERT_RGB[start],
            CERT_RGB[end],
            t
          );
          const dotGlow = mixGlow(CERT_RGB[start], CERT_RGB[end], t);
          dot.style.background = dotColor;
          dot.style.width = `${lerp(8, 28, w)}px`;
          dot.style.boxShadow =
            w > 0.6 ? `0 0 10px rgba(${dotGlow},0.9)` : "none";
        } else {
          dot.style.background = "rgba(215,226,234,0.18)";
          dot.style.width = "8px";
          dot.style.boxShadow = "none";
        }
      });
    }
  };

  // Direct call — no extra RAF hop; ScrollTrigger already syncs to rAF
  const scheduleUpdate = (progress: number) => {
    updateCards(progress);
  };

  /* Re-apply when theme changes */
  useEffect(() => {
    isLightRef.current = isLight;
    centerState.current = Array(N).fill(false);
    cardCache.current = Array.from({ length: N }, () => ({
      slotPos: NaN,
      transform: "",
      opacity: "",
      zIndex: "",
      pointerEvents: "",
    }));
    bgOpacity.current = Array(N).fill(-1);
    updateCards(lastProgress.current);
  }, []);

  /* GSAP ScrollTrigger */
  useLayoutEffect(() => {
    const scrollContainer = scrollContainerRef.current;
    if (!scrollContainer) return;

    const mq = window.matchMedia("(max-width: 768px)");
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    );

    const syncLayout = () => {
      slotsRef.current = buildSlots(mq.matches);
      if (stageRef.current) {
        stageRef.current.style.perspective = mq.matches ? "900px" : "1500px";
      }
      cardCache.current.forEach((c) => {
        c.slotPos = NaN;
      });
      bgOpacity.current.fill(-1);
    };

    syncLayout();
    updateCards(0);

    let ctx: ReturnType<typeof gsap.context> | null = null;

    ctx = gsap.context(() => {
      // Batch updates to a single rAF per frame for smoother, cheaper updates
      let scheduled = false;
      let pendingProgress = lastProgress.current;

      ScrollTrigger.create({
        trigger: scrollContainer,
        start: "top top",
        end: "bottom bottom",
        scrub: reducedMotion.matches ? false : 0.45,
        invalidateOnRefresh: true,
        // @ts-ignore
        preventOvershoot: true,
        snap: reducedMotion.matches
          ? undefined
          : {
              snapTo: 1 / (N - 1),
              duration: { min: 0.18, max: 0.36 },
              delay: 0,
              ease: "power2.out",
            },
        onUpdate: (self) => {
          pendingProgress = self.progress * (N - 1);
          if (!scheduled) {
            scheduled = true;
            requestAnimationFrame(() => {
              scheduled = false;
              scheduleUpdate(pendingProgress);
            });
          }
        },
      });
    }, scrollContainer);

    requestAnimationFrame(() => {
      ScrollTrigger.refresh();
    });

    const onMqChange = () => {
      syncLayout();
      scheduleUpdate(lastProgress.current);
      ScrollTrigger.refresh();
    };

    mq.addEventListener("change", onMqChange);
    reducedMotion.addEventListener("change", onMqChange);

    const resizeObserver = new ResizeObserver(() => ScrollTrigger.refresh());
    resizeObserver.observe(scrollContainer);

    const onLoad = () => ScrollTrigger.refresh();
    window.addEventListener("load", onLoad);

    return () => {
      cancelAnimationFrame(rafId.current);
      mq.removeEventListener("change", onMqChange);
      reducedMotion.removeEventListener("change", onMqChange);
      resizeObserver.disconnect();
      window.removeEventListener("load", onLoad);
      ctx?.revert();
    };
  }, []);

  /* ─────────────── RENDER ─────────────── */
  return (
    <div
      ref={scrollContainerRef}
      style={{
        position: "relative",
        height: `${(N - 1) * SCROLL_STEP_VH + 100}vh`,
        width: "100%",
      }}
    >
      <section
        ref={sectionRef}
        id="certifications"
        style={{
          position: "sticky",
          top: 0,
          left: 0,
          zIndex: 10,
          height: "100vh",
          overflow: "hidden",
          touchAction: "pan-y",
          background: isLight ? "#c8d8ea" : "#08080f",
          fontFamily: "'Kanit', 'Inter', system-ui, sans-serif",
        }}
      >
      {/* ── Ambient background radials per cert ── */}
      {CERTS.map((cert, i) => (
        <div
          key={`bg-${i}`}
          ref={(el) => { bgEls.current[i] = el; }}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 1,
            pointerEvents: "none",
            opacity: i === 0 ? 1 : 0,
            background: isLight
              ? `radial-gradient(ellipse 130% 100% at 50% 60%, rgba(${cert.glowRgb},0.22) 0%, rgba(${cert.glowRgb},0) 70%)`
              : `radial-gradient(ellipse 110% 80% at 20% 20%, rgba(${cert.glowRgb},0.48) 0%, rgba(${cert.glowRgb},0) 65%)`,
            willChange: "opacity",
            contain: "paint style",
          }}
        />
      ))}

      {/* ── Centre glow bloom ── */}
      {CERTS.map((cert, i) => (
        <div
          key={`gl-${i}`}
          ref={(el) => { glowEls.current[i] = el; }}
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 2,
            pointerEvents: "none",
            opacity: i === 0 ? 1 : 0,
            background: `radial-gradient(ellipse 55% 50% at 50% 53%, rgba(${cert.glowRgb},${isLight ? "0.28" : "0.45"}) 0%, rgba(${cert.glowRgb},0) 70%)`,
            willChange: "opacity",
            contain: "paint style",
          }}
        />
      ))}

      {/* ── Top header ── */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 30,
          padding: isMobile ? "20px 24px 0" : "28px 40px 0",
          display: "flex",
          flexDirection: isMobile ? "column" : "row",
          alignItems: isMobile ? "flex-start" : "flex-start",
          justifyContent: "space-between",
          gap: isMobile ? 8 : 0,
        }}
      >
        {/* Section label */}
        <div>
          <span
            style={{
              display: "block",
              fontFamily: "monospace",
              fontSize: "clamp(10px, 2vw, 12px)",
              letterSpacing: "0.22em",
              textTransform: "uppercase",
              color: isLight ? "rgba(15,23,42,0.4)" : "rgba(215,226,234,0.3)",
              marginBottom: 6,
            }}
          >
            /certifications
          </span>
          <h2
            style={{
              margin: 0,
              fontSize: "clamp(1.6rem, 4vw, 2.2rem)",
              fontWeight: 900,
              letterSpacing: "-0.03em",
              textTransform: "uppercase",
              color: isLight ? "#0f172a" : "transparent",
              background: isLight
                ? "none"
                : "linear-gradient(160deg, #D7E2EA 10%, rgba(215,226,234,0.35) 100%)",
              WebkitBackgroundClip: isLight ? "unset" : "text",
              WebkitTextFillColor: isLight ? "#0f172a" : "transparent",
              backgroundClip: isLight ? "unset" : "text",
              lineHeight: 1.1,
            }}
          >
            Certifications
          </h2>
        </div>

        {/* Live counter */}
        <div
          style={{
            display: "flex",
            flexDirection: isMobile ? "row" : "column",
            alignItems: isMobile ? "center" : "flex-end",
            gap: isMobile ? 8 : 2,
          }}
        >
          <span
            ref={counterEl}
            style={{
              fontFamily: "monospace",
              fontSize: "clamp(10px, 2vw, 13px)",
              letterSpacing: "0.12em",
              color: isLight ? "rgba(15,23,42,0.4)" : "rgba(215,226,234,0.28)",
            }}
          >
            01 / 04
          </span>
          <span
            ref={labelEl}
            style={{
              fontSize: "clamp(13px, 2.6vw, 18px)",
              fontWeight: 700,
              letterSpacing: "0.06em",
              textTransform: "uppercase",
              color: CERTS[0].themeFrom,
            }}
          >
            {CERTS[0].issuer}
          </span>
        </div>
      </div>

      {/* ── 3D Stage ── */}
      <div
        ref={stageRef}
        style={{
          position: "absolute",
          inset: 0,
          zIndex: 10,
          perspective: "1500px",
          perspectiveOrigin: "50% 52%",
        }}
      >
        <div
          style={{
            position: "relative",
            width: "100%",
            height: "100%",
            transformStyle: "preserve-3d",
          }}
        >
          {CERTS.map((cert, i) => (
            <div
              key={cert.name}
              ref={(el) => { cardEls.current[i] = el; }}
              style={{
                position: "absolute",
                left: "50%",
                top: "52%",
                width: "min(400px, 72vw)",
                height: "min(560px, 56vh)",
                transform: "none",
                transformStyle: "preserve-3d",
                backfaceVisibility: "hidden",
                willChange: "transform, opacity",
              }}
            >
              <CertCardInner
                cert={cert}
                index={i}
                isLight={isLight}
                innerRef={(el) => { innerEls.current[i] = el; }}
              />
            </div>
          ))}
        </div>
      </div>

      {/* ── Bottom: progress dots + scroll indicator ── */}
      <div
        style={{
          position: "absolute",
          bottom: 32,
          left: 0,
          right: 0,
          zIndex: 20,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 10,
        }}
      >
        {/* Dots */}
        <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
          {CERTS.map((cert, i) => (
            <div
              key={i}
              ref={(el) => { dotEls.current[i] = el; }}
              style={{
                height: 4,
                width: i === 0 ? 28 : 8,
                borderRadius: 2,
                background:
                  i === 0 ? cert.themeFrom : "rgba(215,226,234,0.18)",
                transition: "none",
              }}
            />
          ))}
        </div>

        {/* Scroll cue */}
        <span
          style={{
            fontSize: 9,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: isLight
              ? "rgba(15,23,42,0.35)"
              : "rgba(215,226,234,0.3)",
            fontFamily: "monospace",
          }}
        >
          scroll to explore
        </span>
      </div>

      {/* ── Right side vertical scroll label ── */}
      <div
        style={{
          position: "absolute",
          right: 24,
          top: "50%",
          transform: "translateY(-50%)",
          zIndex: 20,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          gap: 5,
          opacity: isLight ? 0.4 : 0.25,
          pointerEvents: "none",
        }}
      >
        <div
          style={{
            width: 1,
            height: 40,
            background: isLight
              ? "rgba(15,23,42,0.5)"
              : "rgba(215,226,234,0.5)",
          }}
        />
        <span
          style={{
            fontSize: 8,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            color: isLight ? "rgba(15,23,42,0.7)" : "rgba(215,226,234,0.7)",
            writingMode: "vertical-rl",
            fontFamily: "monospace",
          }}
        >
          scroll
        </span>
        <div
          style={{
            width: 1,
            height: 40,
            background: isLight
              ? "rgba(15,23,42,0.5)"
              : "rgba(215,226,234,0.5)",
          }}
        />
      </div>
    </section>
    </div>
  );
}

/* ─────────────── CARD INNER ─────────────── */
type Cert = (typeof CERTS)[number];

function CertCardInner({
  cert,
  index,
  isLight,
  innerRef,
}: {
  cert: Cert;
  index: number;
  isLight: boolean;
  innerRef: (el: HTMLDivElement | null) => void;
}) {
  return (
    <div
      ref={innerRef}
      style={{
        position: "relative",
        width: "100%",
        height: "100%",
        borderRadius: 28,
        overflow: "hidden",
        background: isLight ? "#ffffff" : "#0C0C0C",
        border: isLight
          ? "1.5px solid rgba(0,0,0,0.08)"
          : "1.5px solid rgba(215,226,234,0.1)",
        boxShadow: isLight
          ? "0 4px 20px rgba(0,0,0,0.08)"
          : "0 8px 24px rgba(0,0,0,0.5)",
        transition: "box-shadow 0.5s cubic-bezier(.22,1,.36,1), border-color 0.5s cubic-bezier(.22,1,.36,1)",
      }}
    >
      {/* Subtle inner gradient overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          pointerEvents: "none",
          zIndex: 1,
          background: isLight
            ? `radial-gradient(ellipse 100% 45% at 50% 0%, rgba(${cert.glowRgb},0.08) 0%, rgba(${cert.glowRgb},0) 100%)`
            : `linear-gradient(145deg, rgba(${cert.glowRgb},0.12) 0%, rgba(0,0,0,0) 45%, rgba(${cert.glowRgb},0.08) 100%)`,
        }}
      />

      {/* Certificate image */}
      <div style={{ padding: "16px 16px 0", position: "relative", zIndex: 2 }}>
        <div
          style={{
            overflow: "hidden",
            borderRadius: 16,
            background: isLight ? "rgba(0,0,0,0.03)" : "rgba(0,0,0,0.35)",
          }}
        >
          <img
            src={cert.image}
            alt={cert.name}
            loading={index === 0 ? "eager" : "lazy"}
            decoding="async"
            style={{
              width: "100%",
              height: "min(240px, 22vh)",
              objectFit: "contain",
              display: "block",
            }}
          />
        </div>
      </div>

      {/* Footer content */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          padding: "12px 18px 20px",
          zIndex: 3,
          background: isLight
            ? "linear-gradient(to top, #fff 0%, rgba(255,255,255,0.97) 55%, rgba(255,255,255,0) 100%)"
            : "linear-gradient(to top, #0C0C0C 0%, rgba(12,12,12,0.95) 55%, rgba(12,12,12,0) 100%)",
        }}
      >
        <CertCardFooter cert={cert} isLight={isLight} />
      </div>
    </div>
  );
}

/* ─────────────── CARD FOOTER ─────────────── */
function CertCardFooter({
  cert,
  isLight,
}: {
  cert: Cert;
  isLight: boolean;
}) {
  return (
    <>
      {/* Top row: monogram + year tag */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 10,
        }}
      >
        {/* Monogram block — no emoji */}
        <div
          style={{
            width: 42,
            height: 42,
            borderRadius: 10,
            background: `rgba(${cert.glowRgb},0.12)`,
            border: `1.5px solid rgba(${cert.glowRgb},0.4)`,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <span
            style={{
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: "0.04em",
              color: cert.themeFrom,
              fontFamily: "monospace",
            }}
          >
            {cert.monogram}
          </span>
        </div>
      </div>

      {/* Cert name */}
      <h3
        style={{
          fontSize: "clamp(16px, 4.5vw, 19px)",
          fontWeight: 800,
          letterSpacing: "-0.02em",
          color: isLight ? "#0f172a" : "#D7E2EA",
          lineHeight: 1.25,
          marginBottom: 3,
          textTransform: "uppercase",
        }}
      >
        {cert.name}
      </h3>

      {/* Subtitle */}
      <p
        style={{
          fontSize: "clamp(11px, 2.8vw, 13px)",
          fontWeight: 400,
          color: isLight ? "rgba(15,23,42,0.5)" : "rgba(215,226,234,0.42)",
          marginBottom: 2,
          letterSpacing: "0.01em",
        }}
      >
        {cert.subtitle}
      </p>

      {/* Category tag line */}
      <p
        style={{
          fontSize: "clamp(9px, 2vw, 10px)",
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.14em",
          color: isLight
            ? `rgba(${cert.glowRgb.split(",").join(",")},0.7)`
            : `rgba(${cert.glowRgb},0.7)`,
          marginBottom: 14,
          fontFamily: "monospace",
        }}
      >
        {cert.tag}
      </p>

      {/* Bottom row: issuer + credential link */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <div>
          <p
            style={{
              fontSize: "clamp(11px, 2.5vw, 12px)",
              fontWeight: 600,
              color: isLight ? "#0f172a" : "#D7E2EA",
              margin: 0,
              lineHeight: 1.3,
            }}
          >
            {cert.issuer}
          </p>
          <p
            style={{
              fontSize: "clamp(9px, 2vw, 10px)",
              color: isLight ? "rgba(15,23,42,0.4)" : "rgba(215,226,234,0.32)",
              margin: 0,
              fontWeight: 400,
            }}
          >
            {cert.issuedBy}
          </p>
        </div>

        <a
          href={cert.credentialUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={(e) => e.stopPropagation()}
          style={{
            display: "flex",
            alignItems: "center",
            gap: 5,
            fontSize: "clamp(10px, 2.5vw, 12px)",
            fontWeight: 700,
            letterSpacing: "0.06em",
            textTransform: "uppercase",
            color: isLight ? "#0f172a" : "#D7E2EA",
            textDecoration: "none",
            padding: "7px 14px",
            borderRadius: 30,
            border: isLight
              ? "1.5px solid rgba(15,23,42,0.25)"
              : "1.5px solid rgba(215,226,234,0.2)",
            background: isLight
              ? "rgba(15,23,42,0.04)"
              : "rgba(215,226,234,0.05)",
            transition: "background 0.2s, border-color 0.2s",
          }}
          onMouseEnter={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.background = isLight
              ? "rgba(15,23,42,0.08)"
              : "rgba(215,226,234,0.1)";
            (e.currentTarget as HTMLAnchorElement).style.borderColor = isLight
              ? "rgba(15,23,42,0.4)"
              : "rgba(215,226,234,0.4)";
          }}
          onMouseLeave={(e) => {
            (e.currentTarget as HTMLAnchorElement).style.background = isLight
              ? "rgba(15,23,42,0.04)"
              : "rgba(215,226,234,0.05)";
            (e.currentTarget as HTMLAnchorElement).style.borderColor = isLight
              ? "rgba(15,23,42,0.25)"
              : "rgba(215,226,234,0.2)";
          }}
        >
          View
          <ArrowUpRight size={12} />
        </a>
      </div>
    </>
  );
}
