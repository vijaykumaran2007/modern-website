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
    credentialUrl: "https://www.coursera.org/account/accomplishments/verify/P8XJ4GKW4N8Y",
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
    credentialUrl: "https://www.qualcomm.com/support/training",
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
    credentialUrl: "https://www.udemy.com/certificate/UC-d9f78ba5-89bd-49a6-8051-789a42533eb0/",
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
    credentialUrl: "https://www.onwingspan.com",
    themeFrom: "#10B981",
    glowRgb: "16,185,129",
    monogram: "PY",
    tag: "Programming",
  },
] as const;

export default function CinematicCertifications({ isLoading = false }: { isLoading?: boolean }) {
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    if (!isLoading) {
      const timer = setTimeout(() => {
        ScrollTrigger.refresh();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [isLoading]);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    setIsMobile(mq.matches);
    const handler = (e: MediaQueryListEvent) => setIsMobile(e.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);



  useLayoutEffect(() => {
    if (isLoading) return;

    const scrollContainer = scrollContainerRef.current;
    const cards = cardsRef.current.filter((c): c is HTMLDivElement => c !== null);

    if (!scrollContainer || cards.length === 0) return;

    // Set initial 3D positions of the stacked cards in the center
    cards.forEach((card, index) => {
      // Map stack index so Python (index 3) is stacked above Flutter (index 2)
      const stackIndex = index === 2 ? 3 : (index === 3 ? 2 : index);
      gsap.set(card, {
        transformPerspective: 1200,
        z: -stackIndex * 60, // push back in Z-space slightly based on stackIndex
        y: stackIndex * 8,   // slight vertical offset based on stackIndex
        rotationX: 8,    // tilted slightly backward
        rotationY: -8,   // rotated slightly left
        rotationZ: -1 + stackIndex * 1, // slight rotation skew based on stackIndex
        opacity: stackIndex === 0 ? 1 : 0.9 - stackIndex * 0.1,
        x: 0
      });
    });

    // Create the ScrollTrigger timeline targeting the relative scrollContainer (using native sticky instead of GSAP pin)
    // start: "top top" ensures animation only begins once the sticky section is fully pinned
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: scrollContainer,
        start: "top top", // Fires only when outer container's top hits viewport top = sticky is pinned
        end: "bottom bottom",
        scrub: 0.8,
        invalidateOnRefresh: true,
      }
    });

    // Brief pause so the pinned state is visible before cards fan out
    tl.set({}, {}, 0.1);

    // Animate the cards to their beautifully fanned out positions on screen
    if (isMobile) {
      // Mobile vertical separation (slightly more compact vertical spacing)
      cards.forEach((card, index) => {
        const yOffset = (index - 1.5) * 95; // more compact vertical spacing to avoid going off-screen
        const scaleVal = 0.9 + (index % 2 === 0 ? 0.05 : 0);
        tl.to(card, {
          y: `${yOffset}px`,
          x: '0px',
          z: 50,
          rotationX: 0,
          rotationY: 0,
          rotationZ: index % 2 === 0 ? -1 : 1,
          opacity: 1,
          scale: scaleVal,
        }, 0);
      });
    } else {
      // Desktop horizontal 4-card beautiful layout
      // Card 0: Deep Left
      tl.to(cards[0], {
        x: "-36vw",
        y: "20px",
        z: 40,
        rotationX: 8,
        rotationY: 20,
        rotationZ: -6,
        opacity: 1,
        scale: 0.95
      }, 0);

      // Card 1: Mid Left
      tl.to(cards[1], {
        x: "-12vw",
        y: "-10px",
        z: 80,
        rotationX: 8,
        rotationY: 8,
        rotationZ: -2,
        opacity: 1,
        scale: 1.02
      }, 0);

      // Card 2: Mid Right
      tl.to(cards[2], {
        x: "12vw",
        y: "-10px",
        z: 40, // Set to 40 so Python (Card 3) remains layered above it
        rotationX: 8,
        rotationY: -8,
        rotationZ: 2,
        opacity: 1,
        scale: 1.02
      }, 0);

      // Card 3: Deep Right
      tl.to(cards[3], {
        x: "36vw",
        y: "20px",
        z: 80, // Set to 80 so it remains layered above Flutter (Card 2)
        rotationX: 8,
        rotationY: -20,
        rotationZ: 6,
        opacity: 1,
        scale: 0.95
      }, 0);
    }

    // Interactive 3D Card Hover Tilt logic
    cards.forEach((card) => {
      const cardInner = card.querySelector(".cert-card-inner") as HTMLDivElement;
      if (!cardInner) return;

      const handleMouseMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        const rotX = -(y / (rect.height / 2)) * 12; // tilt max 12 deg
        const rotY = (x / (rect.width / 2)) * 12;

        // Interactive glare highlight
        const glare = card.querySelector(".cert-card-glare") as HTMLDivElement;
        if (glare) {
          glare.style.background = `radial-gradient(circle 220px at ${e.clientX - rect.left}px ${e.clientY - rect.top}px, rgba(255,255,255,0.06), transparent)`;
        }

        gsap.to(cardInner, {
          rotationX: rotX,
          rotationY: rotY,
          scale: 1.03,
          ease: "power2.out",
          duration: 0.3,
        });
      };

      const handleMouseLeave = () => {
        const glare = card.querySelector(".cert-card-glare") as HTMLDivElement;
        if (glare) {
          glare.style.background = "transparent";
        }
        gsap.to(cardInner, {
          rotationX: 0,
          rotationY: 0,
          scale: 1,
          ease: "power3.out",
          duration: 0.6,
        });
      };

      card.addEventListener("mousemove", handleMouseMove);
      card.addEventListener("mouseleave", handleMouseLeave);

      return () => {
        card.removeEventListener("mousemove", handleMouseMove);
        card.removeEventListener("mouseleave", handleMouseLeave);
      };
    });

    return () => {
      ScrollTrigger.getAll().forEach((t) => {
        if (t.trigger === scrollContainer) t.kill();
      });
    };
  }, [isMobile, isLoading]);

  return (
    <div
      ref={scrollContainerRef}
      style={{
        position: "relative",
        height: "230vh", // Scroll track
      }}
    >
      <div
        ref={containerRef}
        id="certifications"
        className="certifications-section"
        style={{
          height: isMobile ? "106vh" : "104vh", // Slightly extend the screen below
          overflow: "hidden",
          background: "#080a0f",
          position: "sticky",
          top: isMobile ? "-6vh" : "-4vh", // Offset sticky top to keep bottom fully on-screen
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "center",
          paddingTop: "4vh", // Slightly reduced to keep header fully visible
          width: "100vw",
        }}
      >
        {/* Background Grid Lines & Ambient Glow Orbs */}
        <div
          className="absolute inset-0 pointer-events-none z-0"
          style={{
            opacity: 0.04,
            backgroundImage: "linear-gradient(to right, #6366f1 1px, transparent 1px), linear-gradient(to bottom, #6366f1 1px, transparent 1px)",
            backgroundSize: "50px 50px",
          }}
        />
        <div className="absolute top-[20%] left-[20%] w-[500px] h-[500px] rounded-full bg-indigo-500/[0.04] blur-[130px] pointer-events-none" />
        <div className="absolute bottom-[20%] right-[20%] w-[500px] h-[500px] rounded-full bg-violet-500/[0.04] blur-[130px] pointer-events-none" />

        {/* Section Header */}
        <div style={{ textAlign: "center", marginBottom: "3vh", zIndex: 10 }}>
          <h2
            className="hero-heading font-black uppercase leading-none animate-fade-in"
            style={{
              fontSize: "clamp(2.2rem, 7vw, 75px)",
              marginBottom: "12px",
            }}
          >
            Certifications
          </h2>
          <p className="text-zinc-400 text-xs sm:text-sm mt-3 font-sans-clean font-medium tracking-wide">
            Scroll to fan out stacked certification panels
          </p>
        </div>

        {/* 3D Scene Container */}
        <div
          className="scene-container"
          style={{
            position: "relative",
            width: "100%",
            height: isMobile ? "80vh" : "78vh", // Slightly taller scene container
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            transformStyle: "preserve-3d",
          }}
        >
          {CERTS.map((cert, index) => (
            <div
              key={index}
              ref={(el) => {
                cardsRef.current[index] = el;
              }}
              style={{
                position: "absolute",
                width: isMobile ? "min(85vw, 290px)" : "375px",
                height: isMobile ? "310px" : "455px", // Reduced mobile card height to prevent clipping
                transformStyle: "preserve-3d",
                cursor: "pointer",
                zIndex: index === 2 ? 10 : (index === 3 ? 20 : (index === 0 ? 40 : 30)), // Python (index 3) is layered above Flutter (index 2)
              }}
            >
              {/* Card Inner Panel */}
              <div
                className="cert-card-inner glass-panel"
                style={{
                  width: "100%",
                  height: "100%",
                  padding: isMobile ? "14px" : "24px",
                  background: "rgba(12, 12, 18, 0.9)",
                  border: `1px solid rgba(255, 255, 255, 0.1)`,
                  boxShadow: "0 25px 60px rgba(0,0,0,0.6)",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  overflow: "hidden",
                  transformStyle: "preserve-3d",
                  borderRadius: "16px",
                }}
              >
                {/* Corner Accent Neon Markers */}
                <div style={{ position: "absolute", top: 0, left: 0, width: "12px", height: "12px", borderTop: `2px solid ${cert.themeFrom}`, borderLeft: `2px solid ${cert.themeFrom}` }} />
                <div style={{ position: "absolute", top: 0, right: 0, width: "12px", height: "12px", borderTop: `2px solid ${cert.themeFrom}`, borderRight: `2px solid ${cert.themeFrom}` }} />
                <div style={{ position: "absolute", bottom: 0, left: 0, width: "12px", height: "12px", borderBottom: `2px solid ${cert.themeFrom}`, borderLeft: `2px solid ${cert.themeFrom}` }} />
                <div style={{ position: "absolute", bottom: 0, right: 0, width: "12px", height: "12px", borderBottom: `2px solid ${cert.themeFrom}`, borderRight: `2px solid ${cert.themeFrom}` }} />

                {/* Glare Layer */}
                <div
                  className="cert-card-glare"
                  style={{
                    position: "absolute",
                    inset: 0,
                    pointerEvents: "none",
                    zIndex: 5,
                    transition: "background 0.1s ease",
                  }}
                />

                {/* Card Header Info */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderBottom: "1px solid rgba(255,255,255,0.06)",
                    paddingBottom: isMobile ? "8px" : "12px",
                    marginBottom: isMobile ? "8px" : "12px",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                    <span className="text-xs uppercase tracking-widest font-semibold text-[#D7E2EA]/60 font-sans-clean" style={{ fontSize: isMobile ? "9px" : "11px" }}>
                      Credential 0{index + 1}
                    </span>
                  </div>
                  <span className="text-xs font-mono font-semibold text-zinc-400" style={{ fontSize: isMobile ? "9px" : "11px" }}>
                    {cert.year}
                  </span>
                </div>

                {/* Certificate Image Preview */}
                <div
                  style={{
                    position: "relative",
                    width: "100%",
                    height: isMobile ? "95px" : "155px",
                    borderRadius: "8px",
                    overflow: "hidden",
                    marginBottom: isMobile ? "8px" : "12px",
                    border: "1px solid rgba(255,255,255,0.08)",
                    transform: "translateZ(15px)",
                  }}
                >
                  <img
                    src={cert.image}
                    alt={cert.name}
                    style={{ width: "100%", height: "100%", objectFit: "cover" }}
                  />
                </div>

                {/* Certification Titles & Details */}
                <div style={{ transform: "translateZ(10px)", flex: 1, display: "flex", flexDirection: "column", gap: isMobile ? "0px" : "2px" }}>
                  <h3 className="text-lg md:text-xl font-bold text-white leading-tight font-sans-clean" style={{ fontSize: isMobile ? "13px" : "inherit" }}>
                    {cert.name}
                  </h3>
                  <p className="text-sm font-sans-clean text-zinc-300 font-medium mt-1 leading-normal" style={{ fontSize: isMobile ? "10px" : "inherit" }}>
                    {cert.subtitle}
                  </p>
                  <span
                    className="text-[10px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full w-fit mt-3 font-sans-clean"
                    style={{
                      color: cert.themeFrom,
                      borderColor: `${cert.themeFrom}33`,
                      borderWidth: "1px",
                      background: `rgba(${cert.glowRgb}, 0.05)`,
                      display: "inline-block",
                      fontSize: isMobile ? "8px" : "inherit",
                      padding: isMobile ? "1px 5px" : "2.5px 10px",
                      marginTop: isMobile ? "6px" : "12px"
                    }}
                  >
                    {cert.tag}
                  </span>
                </div>

                {/* Bottom Row: Issuer & Credential URL Link */}
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    borderTop: "1px solid rgba(255,255,255,0.06)",
                    paddingTop: isMobile ? "8px" : "14px",
                    marginTop: isMobile ? "6px" : "10px",
                    transform: "translateZ(20px)",
                  }}
                >
                  <div>
                    <p
                      className="font-sans-clean"
                      style={{
                        fontSize: isMobile ? "10px" : "12px",
                        fontWeight: "bold",
                        color: "#fff",
                        margin: 0,
                      }}
                    >
                      {cert.issuer}
                    </p>
                    <p
                      className="font-sans-clean"
                      style={{
                        fontSize: isMobile ? "8px" : "10px",
                        color: "#94a3b8",
                        margin: 0,
                        marginTop: "1px"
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
                    className="font-sans-clean"
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      fontSize: isMobile ? "9px" : "11px",
                      fontWeight: 700,
                      textTransform: "uppercase",
                      color: "#fff",
                      textDecoration: "none",
                      padding: isMobile ? "4px 10px" : "6px 14px",
                      borderRadius: "20px",
                      border: `1px solid rgba(255, 255, 255, 0.1)`,
                      background: "rgba(255,255,255,0.03)",
                      transition: "all 0.3s ease",
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = cert.themeFrom;
                      e.currentTarget.style.background = cert.themeFrom;
                      e.currentTarget.style.boxShadow = `0 0 12px ${cert.themeFrom}`;
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.1)";
                      e.currentTarget.style.background = "rgba(255,255,255,0.03)";
                      e.currentTarget.style.boxShadow = "none";
                    }}
                  >
                    Verify
                    <ArrowUpRight size={12} />
                  </a>
                </div>

              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
