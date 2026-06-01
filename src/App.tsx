import React, { useState, useEffect, useRef } from "react";
import Hls from "hls.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import {
  motion,
  AnimatePresence,
  useScroll,
  useSpring,
  useTransform,
  useInView,
  type Variants,
} from "framer-motion";
import {
  Github,
  Linkedin,
  Mail,
  ExternalLink,
  Code2,
  Terminal,
  Cpu,
  Copy,
  Check,
  Globe,
  ArrowDown,
} from "lucide-react";

import IntroLoader from "./IntroLoader";
import CinematicCertifications from "./CinematicCertifications";
import { ContainerScroll } from "./ContainerScroll";
import CinematicMarquee from "./CinematicMarquee";

gsap.registerPlugin(ScrollTrigger);

// --- Custom Cursor Component ---
const CustomCursor = () => {
  const mousePosition = {
    x: useSpring(0, { stiffness: 500, damping: 28 }),
    y: useSpring(0, { stiffness: 500, damping: 28 }),
  };

  const [hoverType, setHoverType] = useState<"default" | "interactive" | "project">("default");

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePosition.x.set(e.clientX);
      mousePosition.y.set(e.clientY);
    };

    const handleMouseOver = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target) return;

      if (target.closest(".project-hover-card")) {
        setHoverType("project");
        return;
      }
      
      if (target.closest("button, a, .interactive-hover")) {
        setHoverType("interactive");
        return;
      }

      setHoverType("default");
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseover", handleMouseOver);

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseover", handleMouseOver);
    };
  }, [mousePosition.x, mousePosition.y]);

  return (
    <motion.div
      className="hidden md:flex fixed top-0 left-0 w-4 h-4 bg-white rounded-full pointer-events-none z-[9999] mix-blend-difference items-center justify-center text-center overflow-hidden"
      style={{
        x: mousePosition.x,
        y: mousePosition.y,
        translateX: "-50%",
        translateY: "-50%",
      }}
      animate={{
        scale: hoverType === "project" ? 6.5 : hoverType === "interactive" ? 3.5 : 1,
      }}
      transition={{ type: "spring", stiffness: 350, damping: 25 }}
    >
      <AnimatePresence>
        {hoverType === "project" && (
          <motion.span
            initial={{ opacity: 0, scale: 0.5 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.5 }}
            className="text-black font-extrabold tracking-widest select-none uppercase pointer-events-none"
            style={{ fontSize: "2.5px" }}
          >
            VIEW
          </motion.span>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

// --- IntroLoader is imported from ./IntroLoader.tsx ---

// --- Scroll Progress Bar ---
const ScrollProgress = () => {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(0, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001,
  });

  useEffect(() => {
    return scrollYProgress.on("change", (latest) => {
      scaleX.set(latest);
    });
  }, [scrollYProgress, scaleX]);

  return (
    <motion.div
      initial={{ scaleX: 0 }}
      className="fixed top-0 left-0 right-0 h-1 bg-zinc-500 origin-left z-50"
      style={{ scaleX }}
    />
  );
};

// --- Animated Section Wrapper ---
const AnimatedSection = ({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 30 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
      transition={{
        duration: 0.6,
        delay,
        ease: [0.22, 1, 0.36, 1],
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};


const Magnet = ({
  children,
  padding = 150,
  strength = 3,
  activeTransition = "transform 0.3s ease-out",
  inactiveTransition = "transform 0.6s ease-in-out",
  className = "w-full flex justify-center",
}: {
  children: React.ReactNode;
  padding?: number;
  strength?: number;
  activeTransition?: string;
  inactiveTransition?: string;
  className?: string;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState("translate3d(0px, 0px, 0px)");
  const [transition, setTransition] = useState(inactiveTransition);

  const handleMouseMove = (e: MouseEvent) => {
    if (!ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const distanceX = e.clientX - centerX;
    const distanceY = e.clientY - centerY;
    const distance = Math.sqrt(distanceX * distanceX + distanceY * distanceY);

    const threshold = Math.max(rect.width, rect.height) / 2 + padding;
    if (distance < threshold) {
      setTransition(activeTransition);
      const moveX = distanceX / strength;
      const moveY = distanceY / strength;
      setTransform(`translate3d(${moveX}px, ${moveY}px, 0px)`);
    } else {
      setTransition(inactiveTransition);
      setTransform("translate3d(0px, 0px, 0px)");
    }
  };

  const handleMouseLeave = () => {
    setTransition(inactiveTransition);
    setTransform("translate3d(0px, 0px, 0px)");
  };

  useEffect(() => {
    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, [padding, strength, activeTransition, inactiveTransition]);

  return (
    <div
      ref={ref}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition,
        willChange: "transform",
      }}
      className={className}
    >
      {children}
    </div>
  );
};

const HERO_VIDEO_URL =
  "https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260418_080021_d598092b-c4c2-4e53-8e46-94cf9064cd50.mp4";

// --- Hero Section (Cinematic Video + animated-hero cycling words) ---
const Hero = ({ isLoading: _isLoading }: { isLoading: boolean }) => {
  const heroRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const leftTextRef = useRef<HTMLHeadingElement>(null);
  const rightTextRef = useRef<HTMLHeadingElement>(null);
  const scrollPromptRef = useRef<HTMLDivElement>(null);
  const introContentRef = useRef<HTMLDivElement>(null);

  // Smooth mouse-parallax on background video
  const videoContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!videoContainerRef.current) return;
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 30;
      const y = (e.clientY / innerHeight - 0.5) * 30;
      gsap.to(videoContainerRef.current, {
        x: x,
        y: y,
        duration: 0.8,
        ease: "power2.out",
        overwrite: "auto",
      });
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  // Attach background video stream or source (cross-browser HLS fallback)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (Hls.isSupported() && HERO_VIDEO_URL.includes(".m3u8")) {
      const hls = new Hls({ autoStartLoad: true, startLevel: -1 });
      hls.loadSource(HERO_VIDEO_URL);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
      return () => hls.destroy();
    } else {
      video.src = HERO_VIDEO_URL;
      video.play().catch(() => {});
    }
  }, []);

  // GSAP Entry Animation once loader finishes
  useEffect(() => {
    if (_isLoading) {
      // Keep hidden and preset baseline positions
      gsap.set([leftTextRef.current, rightTextRef.current], {
        opacity: 0,
        y: 80,
        filter: "blur(6px)",
      });
      gsap.set(introContentRef.current, {
        opacity: 0,
        y: 35,
      });
      gsap.set(scrollPromptRef.current, {
        opacity: 0,
        y: 20,
      });
      return;
    }

    // Delay entry slightly to let capsule expand cover transition complete
    const tl = gsap.timeline({ delay: 0.15 });

    tl.to(leftTextRef.current, {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      duration: 1.2,
      ease: "power3.out",
    }, 0)
    .to(rightTextRef.current, {
      opacity: 1,
      y: 0,
      filter: "blur(0px)",
      duration: 1.2,
      ease: "power3.out",
    }, 0.1)
    .to(introContentRef.current, {
      opacity: 1,
      y: 0,
      duration: 1.1,
      ease: "power2.out",
    }, 0.35)
    .to(scrollPromptRef.current, {
      opacity: 0.7,
      y: 0,
      duration: 0.8,
      ease: "power2.out",
    }, 0.55);
  }, [_isLoading]);

  // GSAP ScrollTrigger timeline split + fade logic (triggered after loading ends)
  useEffect(() => {
    if (_isLoading) return;

    const container = heroRef.current;
    const leftText = leftTextRef.current;
    const rightText = rightTextRef.current;
    const scrollPrompt = scrollPromptRef.current;
    const introContent = introContentRef.current;

    if (!container || !leftText || !rightText || !scrollPrompt || !introContent) return;

    // Wait for the entry animation to resolve before constructing ScrollTrigger
    const scrollTimer = setTimeout(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: container,
          start: 'top top',
          end: 'top+=55% top', // Pins for 55vh scroll distance (slower, smoother motion)
          scrub: true,
          pin: true,
          anticipatePin: 1,
        }
      });

      tl.to(leftText, { x: '-52vw', opacity: 0 }, 0) // Moves 80% to the side (52vw)
        .to(rightText, { x: '52vw', opacity: 0 }, 0)  // Moves 80% to the side (52vw)
        .to(scrollPrompt, { y: 50, opacity: 0 }, 0)
        .to(introContent, { y: -50, opacity: 0, scale: 0.97 }, 0);

      ScrollTrigger.refresh();
    }, 1350);

    return () => {
      clearTimeout(scrollTimer);
      ScrollTrigger.getAll().forEach(t => {
        if (t.trigger === container) t.kill();
      });
    };
  }, [_isLoading]);

  return (
    <section
      ref={heroRef}
      className="relative h-screen flex flex-col justify-between overflow-hidden bg-black w-full"
    >
      {/* ── Fullscreen background video with smooth mouse-movement Parallax ── */}
      <div className="absolute inset-0 z-0 overflow-hidden">
        <div
          ref={videoContainerRef}
          className="w-full h-full scale-105"
        >
          <video
            ref={videoRef}
            autoPlay
            muted
            loop
            playsInline
            className="w-full h-full object-cover"
            style={{ opacity: 1.0 }}
          />
        </div>
      </div>

      {/* ── Dark Overlay for Contrast (45-55% Opacity) ── */}
      <div className="absolute inset-0 bg-black/50 pointer-events-none z-[1]" />

      {/* ── Grain Overlay ── */}
      <div
        className="absolute inset-0 pointer-events-none z-[2] opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 200 200' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='noiseFilter'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.8' numOctaves='3' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23noiseFilter)'/%3E%3C/svg%3E")`,
        }}
      />

      {/* ── Ambient Glowing Orbs ── */}
      <div className="absolute inset-0 z-[2] overflow-hidden pointer-events-none">
        <div
          className="absolute -top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-purple-500/10 blur-[120px] mix-blend-screen animate-pulse"
          style={{ animationDuration: "8s" }}
        />
        <div
          className="absolute -bottom-1/4 right-1/3 w-[600px] h-[600px] rounded-full bg-cyan-500/10 blur-[130px] mix-blend-screen animate-pulse"
          style={{ animationDuration: "12s" }}
        />
      </div>

      {/* ── Cinematic gradient overlays ── */}
      <div
        className="absolute inset-0 pointer-events-none z-[3]"
        style={{
          background:
            "linear-gradient(to bottom, rgba(0,0,0,0.1) 0%, rgba(0,0,0,0) 40%, rgba(0,0,0,0.15) 80%, rgba(0,0,0,0.4) 100%)",
        }}
      />
      <div
        className="absolute inset-0 pointer-events-none z-[4]"
        style={{
          background:
            "radial-gradient(ellipse at center, transparent 70%, rgba(0,0,0,0.15) 100%)",
        }}
      />

      {/* ── Hero Content overlay ── */}
      <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', zIndex: 10, padding: '20px' }}>
        
        {/* Kinetic Header */}
        <div style={{ position: 'relative', width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '22vh', marginBottom: '10px' }}>
          
          <h1 ref={leftTextRef} className="text-display" style={{
            fontSize: 'min(9vw, 90px)',
            fontWeight: '900',
            lineHeight: 1,
            letterSpacing: '0.15em',
            margin: 0,
            whiteSpace: 'nowrap',
            color: '#fff',
            textShadow: '0 0 40px rgba(255,255,255,0.1)'
          }}>
            VIJAY
          </h1>
          
          <h1 ref={rightTextRef} className="text-display" style={{
            fontSize: 'min(9vw, 90px)',
            fontWeight: '900',
            lineHeight: 1,
            letterSpacing: '0.15em',
            margin: 0,
            whiteSpace: 'nowrap',
            color: 'transparent',
            WebkitTextStroke: '2.5px rgba(255, 255, 255, 0.85)' // Restored outline style with thickened border
          }}>
            ADITHIYA
          </h1>

        </div>

        {/* Introduction Text & Action Buttons (Fades out on scroll) */}
        <div ref={introContentRef} style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          textAlign: 'center',
          maxWidth: '700px',
          marginTop: '30px',
          zIndex: 15,
          gap: '24px'
        }}>
          {/* Description */}
          <p style={{ fontSize: '16px', color: 'var(--secondary-text)', lineHeight: 1.6 }} className="font-sans-clean max-w-2xl px-4">
            ML Developer & Flutter Engineer. B.E. Computer Science & Engineering student at PSG iTech. Passionate about building real-world AI systems, agentic diagnostics, and immersive user experiences.
          </p>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 sm:gap-6 justify-center">
            <button
              onClick={() =>
                document
                  .querySelector("#projects")
                  ?.scrollIntoView({ behavior: "smooth" })
              }
              className="px-8 py-4 rounded-xl font-bold bg-white text-zinc-950 hover:bg-zinc-100 hover:scale-[1.03] active:scale-[0.97] transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_35px_rgba(99,102,241,0.25)] text-sm sm:text-base flex items-center gap-2"
            >
              View Projects <ExternalLink className="w-4 h-4 text-zinc-950" />
            </button>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                document
                  .querySelector("#contact")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
              className="px-8 py-4 rounded-xl font-bold border transition-all duration-300 bg-white/5 text-white border-white/10 hover:bg-white/10 hover:border-indigo-400/30 hover:scale-[1.03] active:scale-[0.97] backdrop-blur-sm text-sm sm:text-base flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.1)]"
            >
              Contact Me
            </a>
          </div>
        </div>

        {/* Scroll down Indicator */}
        <div ref={scrollPromptRef} style={{ position: 'absolute', bottom: '40px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px', opacity: 0.7 }}>
          <span className="text-mono" style={{ fontSize: '11px', letterSpacing: '0.3em', textTransform: 'uppercase', color: 'var(--secondary-text)' }}>Scroll to Enter</span>
          <ArrowDown size={16} className="animate-bounce" style={{ color: 'var(--accent-pink)' }} />
        </div>

      </div>
    </section>
  );
};

const About = () => {
  const bentoContainerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08,
      },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.16, 1, 0.3, 1], // easeOutExpo
      },
    },
  };

  return (
    <section
      id="about"
      className="relative z-20 pt-16 md:pt-28 bg-[#080a0f] overflow-hidden select-text font-sans-clean"
    >
      {/* Ambient glow: two fixed radial orbs — indigo top-left, teal bottom-right — at very low opacity (5–8%) */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[60%] h-[60%] rounded-full bg-indigo-500/[0.06] blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[60%] h-[60%] rounded-full bg-teal-500/[0.06] blur-[120px]" />
      </div>

      <ContainerScroll
        titleComponent={
          <div className="mb-4">
            <span className="font-mono text-sm mb-2 block text-zinc-500">
              /about
            </span>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight leading-tight mb-4 text-white font-sans-clean text-wrap-balance">
              Learning by building{" "}
              <span className="font-serif-display italic text-zinc-400 font-normal">
                real-world apps
              </span>
            </h2>
          </div>
        }
      >
        {/* ── Premium Website Page Layout (Display Screen) ── */}
        <div className="h-full w-full flex flex-col rounded-xl overflow-hidden bg-[#080a0f] border border-white/[0.08] text-zinc-100">

          {/* macOS window title bar / Browser Header */}
          <div className="flex items-center justify-between px-4 py-2.5 border-b select-none flex-shrink-0 bg-[#0d0f16] border-zinc-800/80">
            <div className="flex items-center gap-1.5 w-20">
              <span className="w-2.5 h-2.5 rounded-full bg-[#ff5f56] block" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#ffbd2e] block" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#27c93f] block" />
            </div>
            {/* Address Bar */}
            <div className="flex items-center justify-center gap-1.5 px-3 py-1 rounded-md text-[11px] font-mono w-64 md:w-96 text-center bg-zinc-900/60 text-zinc-400">
              <Globe className="w-3.5 h-3.5 text-zinc-400" />
              <span>https://vijayadithiya.dev/about</span>
            </div>
            <div className="w-20 flex justify-end">
              <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            </div>
          </div>

          {/* Main Website Content (Redesigned with Premium Minimalist Editorial layout) */}
          <div className="flex-1 overflow-y-auto md:overflow-hidden p-6 md:p-10 select-text text-left flex flex-col justify-between gap-6 scrollbar-hide h-full bg-[#080a0f]">
            <motion.div
              variants={bentoContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-10px" }}
              className="grid grid-cols-1 md:grid-cols-3 gap-8 md:gap-12 flex-1 w-full h-full"
            >
              {/* Left Column (spans 2 columns) */}
              <motion.div
                variants={cardVariants}
                className="md:col-span-2 flex flex-col justify-between h-full py-2"
              >
                <div className="flex flex-col gap-6">
                  {/* Headline in beautiful Instrument Serif */}
                  <h3 className="text-3xl sm:text-4xl md:text-[44px] font-normal text-white leading-tight font-serif-display tracking-tight">
                    I build <span className="italic text-zinc-300">machine learning</span> systems and ship products that solve real-world problems.
                  </h3>
                  
                  {/* Biography text in clean DM Sans */}
                  <p className="text-zinc-400 text-sm sm:text-base font-sans-clean font-light leading-relaxed max-w-[55ch] mt-2">
                    I’m Vijay Adithiya, a Computer Science & Engineering student at PSG iTech. I am passionate about building real-world AI systems, agentic diagnostics, and immersive user experiences. I don't just build interfaces that look good; I focus on engineering solid backends and practical machine learning applications.
                  </p>

                  <p className="text-zinc-400 text-sm sm:text-base font-sans-clean font-light leading-relaxed max-w-[55ch]">
                    I learn fastest by building, breaking, and shipping. I believe the best software is built by understanding the entire stack—from high-performance APIs to fine-tuned model outputs and fluid frontends.
                  </p>
                </div>

                {/* Understated Tech Stack Grid */}
                <div className="grid grid-cols-2 gap-6 mt-8 pt-8 border-t border-zinc-800/40">
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block mb-2">Focus Stack</span>
                    <div className="flex flex-wrap gap-x-4 gap-y-1">
                      {["Machine Learning", "Flutter", "FastAPI", "Product Design"].map((tech) => (
                        <span key={tech} className="text-xs font-mono text-zinc-300">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block mb-2">Live Highlights</span>
                    <p className="text-xs text-zinc-400 font-sans-clean font-light leading-relaxed">
                      Surrendraw (Live ML App), Sentinel3 (2nd Runner-Up).
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Right Column (spans 1 column) */}
              <motion.div
                variants={cardVariants}
                className="border-t md:border-t-0 md:border-l pt-8 md:pt-2 md:pl-8 border-zinc-800/40 flex flex-col justify-between h-full"
              >
                {/* Hackathons */}
                <div className="flex flex-col gap-6">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block">Accomplishments</span>
                  
                  <div className="space-y-6">
                    {[
                      {
                        num: "01",
                        title: "Sentinel3 Hackathon",
                        desc: "2nd Runner-Up, International Hackathon at Karunya Institute."
                      },
                      {
                        num: "02",
                        title: "IBM AISEHack",
                        desc: "Finalist placement for IBM-affiliated Flood Detection project."
                      }
                    ].map((award, idx) => (
                      <div key={idx} className="flex gap-4 items-start">
                        <span className="font-mono text-xs text-zinc-600 mt-0.5">{award.num}</span>
                        <div className="flex flex-col">
                          <span className="text-sm font-semibold text-zinc-200 font-sans-clean">
                            {award.title}
                          </span>
                          <span className="text-xs text-zinc-400 font-sans-clean font-light mt-1 leading-relaxed">
                            {award.desc}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Spec-style Stats Sheet */}
                <div className="pt-8 mt-8 border-t border-zinc-800/40">
                  <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block mb-4">Specifications</span>
                  
                  <div className="space-y-3 font-mono text-[11px]">
                    {[
                      { label: "HACKATHON WINS", value: "1× Winner" },
                      { label: "FINALS REACHED", value: "4× Finalist" },
                      { label: "ACADEMIC PHASE", value: "Class of 2029" },
                    ].map((spec, idx) => (
                      <div key={idx} className="flex justify-between items-center py-1.5 border-b border-zinc-900 last:border-b-0">
                        <span className="text-zinc-500 tracking-wider">{spec.label}</span>
                        <span className="text-zinc-200 font-bold">{spec.value}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </ContainerScroll>
    </section>
  );
};


// --- Skills Section ---
const Skills = () => {
  const skillCategories = [
    {
      icon: Code2,
      name: "Languages",
      skills: ["Python", "Dart", "C"],
    },
    {
      icon: Terminal,
      name: "Frameworks & Tools",
      skills: ["Flutter", "Firebase", "Hive", "TensorFlow"],
    },
    {
      icon: Cpu,
      name: "Core Concepts",
      skills: ["Data Structures & Algos", "Problem Solving", "Supervised ML"],
    },
  ];

  return (
    <section className="py-24 md:py-36 relative z-10 bg-[#080a0f] border-t border-zinc-900/60">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 lg:gap-16">
          
          {/* Left Column: Capabilities Title & Intro text */}
          <div className="flex flex-col gap-6 lg:col-span-1 text-left">
            <span className="font-mono text-sm text-zinc-500">
              /skills
            </span>
            <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white leading-tight font-sans-clean text-wrap-balance">
              Technical <span className="font-serif-display italic text-zinc-400 font-normal">capabilities</span>
            </h2>
            <p className="text-zinc-400 text-sm sm:text-base font-sans-clean font-light leading-relaxed max-w-[35ch]">
              A collection of languages, frameworks, and core engineering concepts honed through active building, hackathons, and product shipping.
            </p>
          </div>

          {/* Right Column: Three Categories Grid */}
          <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-10 border-t lg:border-t-0 lg:border-l border-zinc-800/40 pt-8 lg:pt-0 lg:pl-12 text-left">
            {skillCategories.map((category) => (
              <div key={category.name} className="flex flex-col gap-6">
                <span className="font-mono text-[10px] uppercase tracking-widest text-zinc-500 block border-b border-zinc-900 pb-2 flex items-center gap-2">
                  <category.icon className="w-3.5 h-3.5 text-zinc-500" />
                  {category.name}
                </span>
                
                <ul className="space-y-3.5">
                  {category.skills.map((skill) => (
                    <li key={skill} className="group flex items-center gap-3">
                      <span className="w-1 h-1 rounded-full bg-zinc-600 group-hover:bg-white group-hover:scale-125 transition-all duration-300" />
                      <span className="font-sans-clean font-medium text-sm text-zinc-300 group-hover:text-white transition-colors duration-300">
                        {skill}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

        </div>
      </div>
    </section>
  );
};

// --- Projects Section ---
const projectsData = [
  {
    num: "01",
    category: "AI SaaS Platform",
    title: "Surrendraw",
    description:
      "SaaS platform for Engineering Graphics education allowing digital drawings and instant AI-powered feedback on structural similarity and correctness, simplifying college assessments with automated grading.",
    tags: ["React", "Python", "FastAPI", "OpenCV", "AI Grading"],
    images: [
      "/images/surrendraw.png",
      "/images/surrendraw1.png",
      "/images/surrendraw.png",
    ],
    href: "https://surrenddraw.web.app/",
  },
  {
    num: "02",
    category: "Business Website",
    title: "Aditya Paper Works",
    description:
      "A professional B2B website developed for Aditya Paper Works, a manufacturing firm. The platform features an extensive product catalog, manufacturing capability details, and clean inquiries channels.",
    tags: ["React.js", "Tailwind CSS", "Vite", "Responsive", "B2B UX"],
    images: [
      "/images/aditya.png",
      "/images/aditya1.png",
      "/images/aditya2.png",
    ],
    href: "https://adityapaperworks.vercel.app/",
  },
  {
    num: "03",
    category: "Agentic EHR AI",
    title: "Sentinel3",
    description:
      "AI EHR integrating ML diagnostics, outbreak mapping, and clinical decision support. Fuses 3 medical analysis layers for non-invasive insights. Fought & won 2nd Runner-up at international hackathon.",
    tags: ["ML", "EHR Systems", "Agentic AI", "Python", "React"],
    images: [
      "/images/sentinetal.png",
      "/images/sentinetal1.png",
      "/images/sentinetal2.png",
    ],
    href: "https://sentinel3ai.vercel.app/",
  },
];

const ProjectCard = ({
  project,
  index,
  total,
}: {
  project: (typeof projectsData)[0];
  index: number;
  total: number;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const targetScale = 1 - (total - 1 - index) * 0.03;
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setMousePos({ x, y });
  };

  const handleMouseLeave = () => {
    setMousePos({ x: 0, y: 0 });
  };

  const themeGlows = [
    "radial-gradient(circle at 80% 20%, rgba(34,197,94,0.12) 0%, transparent 60%)",
    "radial-gradient(circle at 80% 20%, rgba(59,130,246,0.12) 0%, transparent 60%)",
    "radial-gradient(circle at 80% 20%, rgba(99,102,241,0.12) 0%, transparent 60%)",
  ];

  const themeBorderHover = [
    "hover:border-green-500/30",
    "hover:border-blue-500/30",
    "hover:border-indigo-500/30",
  ];

  return (
    <div
      ref={containerRef}
      className="h-[75vh] md:h-[80vh] sticky flex items-center justify-center w-full"
      style={{ top: `calc(5.5rem + ${index * 32}px)` }}
    >
      <motion.div
        style={{ scale }}
        className={`w-full max-w-5xl rounded-[30px] sm:rounded-[40px] md:rounded-[48px] border-4 border-white/80 bg-[#0C0C0C] p-4 sm:p-5 md:p-6 shadow-2xl overflow-hidden relative group/card transition-all duration-500 ${themeBorderHover[index]}`}
      >
        {/* Color-specific backdrop glow */}
        <div
          className="absolute inset-0 opacity-0 group-hover/card:opacity-100 transition-opacity duration-700 pointer-events-none z-0"
          style={{ background: themeGlows[index] }}
        />

        {/* Content Container (Layered above glow) */}
        <div className="relative z-10 flex flex-col h-full justify-between">
          {/* Top row */}
          <div className="flex flex-col sm:flex-row sm:items-start gap-4 mb-4 md:mb-5">
            <span
              className="font-black leading-none select-none text-[#D7E2EA]/15"
              style={{ fontSize: "clamp(2rem, 6vw, 80px)" }}
            >
              {project.num}
            </span>
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[#D7E2EA]/85 text-xs uppercase tracking-widest font-semibold border border-[#D7E2EA]/40 rounded-full px-3 py-1 bg-white/5">
                  {project.category}
                </span>
                {project.tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-[10px] uppercase tracking-wider font-semibold px-2.5 py-0.5 rounded-full bg-white/10 text-white/80 border border-white/20"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <h3 className="text-xl md:text-2xl lg:text-3xl font-black text-white leading-tight">
                {project.title}
              </h3>
              <p className="text-sm text-zinc-200/90 leading-relaxed max-w-lg font-medium">
                {project.description}
              </p>
            </div>
            
            <Magnet padding={40} strength={4} className="w-fit flex-shrink-0">
              <a
                href={project.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 rounded-full border-2 border-white/60 px-5 py-2.5 text-white text-xs font-bold uppercase tracking-widest hover:bg-white/10 hover:border-white transition-all duration-300 w-fit"
              >
                View
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </Magnet>
          </div>

          {/* Bottom row: Two-column image grid with cursor view trigger & parallax */}
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            className="flex gap-3 md:gap-4 project-hover-card cursor-none block group/img overflow-hidden"
          >
            {/* Left column (40% width) - 2 stacked images */}
            <div
              className="flex flex-col gap-3 md:gap-4"
              style={{ width: "40%" }}
            >
              <div
                className="overflow-hidden rounded-[20px] sm:rounded-[28px] md:rounded-[32px] bg-zinc-950/80"
                style={{ height: "clamp(90px, 12vw, 170px)" }}
              >
                <img
                  src={project.images[0]}
                  alt={`${project.title} 1`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  style={{
                    transform: `scale(1.08) translate3d(${mousePos.x * -10}px, ${mousePos.y * -10}px, 0px)`,
                    transition: "transform 0.15s ease-out",
                  }}
                />
              </div>
              <div
                className="overflow-hidden rounded-[20px] sm:rounded-[28px] md:rounded-[32px] bg-zinc-950/80"
                style={{ height: "clamp(120px, 18vw, 250px)" }}
              >
                <img
                  src={project.images[1]}
                  alt={`${project.title} 2`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                  style={{
                    transform: `scale(1.08) translate3d(${mousePos.x * -14}px, ${mousePos.y * -14}px, 0px)`,
                    transition: "transform 0.15s ease-out",
                  }}
                />
              </div>
            </div>
            {/* Right column (60% width) - 1 tall image */}
            <div className="flex-1 overflow-hidden rounded-[20px] sm:rounded-[28px] md:rounded-[32px] bg-zinc-950/80">
              <img
                src={project.images[2]}
                alt={`${project.title} 3`}
                loading="lazy"
                className="w-full h-full object-cover"
                style={{
                  transform: `scale(1.08) translate3d(${mousePos.x * -12}px, ${mousePos.y * -12}px, 0px)`,
                  transition: "transform 0.15s ease-out",
                }}
              />
            </div>
          </a>
        </div>
      </motion.div>
    </div>
  );
};

const Projects = () => {
  return (
    <section
      id="projects"
      className="relative z-10 rounded-t-[40px] sm:rounded-t-[50px] md:rounded-t-[60px] -mt-10 sm:-mt-12 md:-mt-14 pb-20 sm:pb-24 md:pb-32"
      style={{ background: "#0C0C0C" }}
    >
      {/* Heading — outside the stacking scroll area */}
      <div className="text-center px-5 sm:px-8 md:px-10 pt-20 sm:pt-24 md:pt-32 pb-6">
        <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white font-sans-clean leading-tight text-wrap-balance">
          <span className="font-serif-display italic text-zinc-400 font-normal">Project</span>
        </h2>
      </div>

      {/* Stacking cards — mt-[15vh] ensures heading scrolls out of viewport before card 1 pins */}
      <div className="px-5 sm:px-8 md:px-10 flex flex-col items-center mt-[15vh]">
        {projectsData.map((project, i) => (
          <ProjectCard
            key={project.num}
            project={project}
            index={i}
            total={projectsData.length}
          />
        ))}
      </div>
    </section>
  );
};

// --- Certifications Section (cinematic orbital) ---
const Certifications = ({ isLoading }: { isLoading: boolean }) => (
  <CinematicCertifications isLoading={isLoading} />
);

// WhyHireMe section has been replaced by CinematicMarquee
// --- Contact Section ---
const Contact = () => {
  const [copied, setCopied] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const email = "vijaykumaran2007@gmail.com";
  const videoRef = useRef<HTMLVideoElement>(null);

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setShowToast(true);
    setTimeout(() => {
      setCopied(false);
      setShowToast(false);
    }, 2500);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const streamUrl = "https://stream.mux.com/NcU3HlHeF7CUL86azTTzpy3Tlb00d6iF3BmCdFslMJYM.m3u8";

    if (Hls.isSupported() && streamUrl.includes(".m3u8")) {
      const hls = new Hls({ autoStartLoad: true, startLevel: -1 });
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
      return () => hls.destroy();
    } else {
      video.src = streamUrl;
      video.play().catch(() => {});
    }
  }, []);

  return (
    <section
      id="contact"
      className="pt-24 pb-12 md:pt-36 md:pb-16 transition-colors duration-500 relative overflow-hidden z-10 bg-[#08080f]"
    >
      {/* Fullscreen background video stream */}
      <div className="absolute inset-0 z-0 overflow-hidden select-none pointer-events-none">
        <video
          ref={videoRef}
          autoPlay
          muted
          loop
          playsInline
          className="w-full h-full object-cover"
          style={{ opacity: 1.0 }}
        />
      </div>

      {/* Cinematic background gradient overlay */}
      <div className="absolute inset-0 pointer-events-none z-[1] bg-gradient-to-b from-black/40 via-black/45 to-[#08080f]" />

      <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
        <AnimatedSection>
          <div className="text-[10px] uppercase tracking-widest font-semibold border border-white/10 rounded-full px-3 py-1 bg-white/5 text-[#D7E2EA]/60 w-fit mx-auto mb-4 font-sans-clean">
            Get in touch
          </div>
          <h2 className="text-3xl md:text-5xl font-semibold tracking-tight text-white font-sans-clean leading-tight mb-6 text-wrap-balance">
            Let's Work <span className="font-serif-display italic text-zinc-400 font-normal">Together</span>
          </h2>
          <p className="text-sm md:text-base mb-12 max-w-2xl mx-auto text-zinc-400 font-medium font-sans-clean leading-relaxed">
            I’m looking for internship opportunities and collaborations. If you
            find my work interesting, feel free to reach out.
          </p>

          <div className="flex flex-col items-center gap-10">
            <motion.button
              onClick={copyEmail}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="group relative px-8 py-4 rounded-xl font-bold flex items-center gap-3 shadow-2xl bg-white text-zinc-950 hover:bg-zinc-100 transition-all duration-300 border border-white/20 text-sm sm:text-base"
            >
              {copied ? (
                <Check className="w-5 h-5 text-zinc-950 animate-pulse" />
              ) : (
                <Copy className="w-5 h-5 text-zinc-950" />
              )}
              {email}
              <motion.div className="absolute inset-0 rounded-xl bg-zinc-950 opacity-0 group-hover:opacity-5 transition-opacity" />
            </motion.button>

            <div className="flex gap-6 mt-4">
              {[
                {
                  icon: Github,
                  href: "https://github.com/vijaykumaran2007",
                  label: "GitHub",
                },
                {
                  icon: Linkedin,
                  href: "https://www.linkedin.com/in/vijay-adithiya/",
                  label: "LinkedIn",
                },
                {
                  icon: Mail,
                  href: "mailto:vijaykumaran2007@gmail.com",
                  label: "Email",
                },
              ].map((social) => (
                <Magnet key={social.label} padding={30} strength={4}>
                  <motion.a
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    className="w-14 h-14 rounded-full border border-white/10 flex items-center justify-center bg-zinc-950/40 backdrop-blur-md text-zinc-400 hover:text-white hover:border-indigo-500/30 hover:shadow-[0_0_25px_rgba(99,102,241,0.08)] transition-all duration-300"
                  >
                    <social.icon className="w-5 h-5" />
                  </motion.a>
                </Magnet>
              ))}
            </div>
          </div>
        </AnimatedSection>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-20 pt-6 border-t text-sm border-zinc-900 text-zinc-500"
        >
          <p>Made with ❤️ by Vijay Adithiya</p>
        </motion.div>
      </div>

      {/* Modern float copy-email toast */}
      <AnimatePresence>
        {showToast && (
          <motion.div
            initial={{ opacity: 0, y: 50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.9 }}
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="fixed bottom-8 right-8 z-[1000] bg-zinc-950 border border-emerald-500/30 px-6 py-3.5 rounded-2xl shadow-[0_20px_40px_rgba(0,0,0,0.5),_0_0_20px_rgba(16,185,129,0.1)] flex items-center gap-3 backdrop-blur-xl pointer-events-auto"
          >
            <div className="w-6 h-6 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center flex-shrink-0">
              <Check className="w-3.5 h-3.5 text-emerald-400" />
            </div>
            <span className="text-sm font-semibold text-zinc-200 tracking-wide font-sans-clean">
              Email copied to clipboard!
            </span>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};

// --- Main App Component ---
export default function Portfolio() {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  useEffect(() => {
    if (isLoading) return;

    // Refresh ScrollTrigger after loader finishes and elements settle in the DOM
    const refreshTimer = setTimeout(() => {
      ScrollTrigger.refresh();
    }, 800);

    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const gsapTickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(gsapTickerCallback);
    gsap.ticker.lagSmoothing(0);

    return () => {
      clearTimeout(refreshTimer);
      lenis.destroy();
      gsap.ticker.remove(gsapTickerCallback);
    };
  }, [isLoading]);

  return (
    <div className="bg-background min-h-screen text-foreground selection:bg-zinc-500/30 transition-colors duration-300">
      {!isLoading && <CustomCursor />}

      {isLoading && <IntroLoader onComplete={() => setIsLoading(false)} />}

      <div className={isLoading ? "h-screen overflow-hidden" : ""}>
        <ScrollProgress />
        <Hero isLoading={isLoading} />
        <About />
        <Skills />
        <Certifications isLoading={isLoading} />
        <Projects />
        <CinematicMarquee />
        <Contact />
      </div>
    </div>
  );
}
