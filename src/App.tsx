import React, { useState, useEffect, useRef, useMemo } from "react";
import Hls from "hls.js";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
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
  ChevronDown,
  Globe,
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

  const [isHovered, setIsHovered] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mousePosition.x.set(e.clientX);
      mousePosition.y.set(e.clientY);
    };

    const handleHoverStart = () => setIsHovered(true);
    const handleHoverEnd = () => setIsHovered(false);

    window.addEventListener("mousemove", handleMouseMove);

    // Add hover listeners to all buttons and links
    const interactiveElements = document.querySelectorAll("button, a, .group");
    interactiveElements.forEach((el) => {
      el.addEventListener("mouseenter", handleHoverStart);
      el.addEventListener("mouseleave", handleHoverEnd);
    });

    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      interactiveElements.forEach((el) => {
        el.removeEventListener("mouseenter", handleHoverStart);
        el.removeEventListener("mouseleave", handleHoverEnd);
      });
    };
  }, [mousePosition.x, mousePosition.y]);

  return (
    <motion.div
      className="hidden md:block fixed top-0 left-0 w-4 h-4 bg-white rounded-full pointer-events-none z-[9999] mix-blend-difference"
      style={{
        x: mousePosition.x,
        y: mousePosition.y,
        translateX: "-50%",
        translateY: "-50%",
      }}
      animate={{
        scale: isHovered ? 4 : 1,
      }}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
    />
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

// --- Stagger Container ---
const StaggerContainer = ({
  children,
  className = "",
  staggerDelay = 0.1,
}: {
  children: React.ReactNode;
  className?: string;
  staggerDelay?: number;
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <motion.div
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: staggerDelay,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 50, scale: 0.9 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] },
  },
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
  const contentRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Animated-hero cycling words - spring pattern
  const [titleNumber, setTitleNumber] = useState(0);
  const titles = useMemo(
    () => [
      "a Flutter Dev",
      "a Python Dev",
      "an ML Enthusiast",
      "an App Builder",
      "a CS Student",
    ],
    [],
  );

  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setTitleNumber((prev) => (prev === titles.length - 1 ? 0 : prev + 1));
    }, 2000);
    return () => clearTimeout(timeoutId);
  }, [titleNumber, titles]);

  // Smooth mouse-parallax using GSAP to prevent video render pauses or re-creation
  const videoContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (!videoContainerRef.current) return;
      const { innerWidth, innerHeight } = window;
      // Maps to max -15px to 15px shift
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

  // Attach the stream or native source (cross-browser)
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (Hls.isSupported() && HERO_VIDEO_URL.includes(".m3u8")) {
      // Chrome, Firefox, Edge - use hls.js
      const hls = new Hls({ autoStartLoad: true, startLevel: -1 });
      hls.loadSource(HERO_VIDEO_URL);
      hls.attachMedia(video);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        video.play().catch(() => {});
      });
      return () => hls.destroy();
    } else {
      // Direct source fallback for standard mp4/webm or native HLS (Safari)
      video.src = HERO_VIDEO_URL;
      video.play().catch(() => {});
    }
  }, []);



  // Stagger variants for internal card text/elements
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15,
        delayChildren: 0.4,
      },
    },
  };

  const itemVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.9,
        ease: [0.22, 1, 0.36, 1],
      },
    },
  };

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

      {/* ── Hero content ── */}
      <div className="relative z-10 w-full max-w-7xl mx-auto px-6 md:px-16 flex-1 flex flex-col justify-center text-left">
        {/* Floating Card Wrapper */}
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{
            opacity: 1,
            y: [0, -8, 0],
          }}
          transition={{
            y: {
              repeat: Infinity,
              duration: 6,
              ease: "easeInOut",
            },
            opacity: {
              duration: 1,
              ease: [0.25, 1, 0.5, 1],
            }
          }}
          className="w-full max-w-[800px] mx-auto md:mx-0 md:ml-6 lg:ml-12"
        >
          {/* Card Component */}
          <motion.div
            ref={contentRef}
            className="w-full bg-zinc-950/45 backdrop-blur-xl border border-white/10 p-6 sm:p-12 md:p-16 rounded-[32px] shadow-[0_30px_70px_rgba(0,0,0,0.85)] flex flex-col gap-8 md:gap-10 transition-all duration-300 group hover:border-white/20 hover:shadow-[0_35px_80px_rgba(0,0,0,0.95),_0_0_50px_rgba(255,255,255,0.02)] text-center md:text-left"
          >
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="flex flex-col gap-6 md:gap-8"
            >
              {/* Heading: HI, I'M VIJAY */}
              <motion.div variants={itemVariants}>
                <h1 className="select-none font-black uppercase tracking-tighter leading-[0.95] text-4xl sm:text-7xl md:text-8xl text-white text-center md:text-left flex flex-col md:flex-row items-center justify-center md:justify-start gap-y-2 md:gap-x-4">
                  <span>HI, I&apos;M</span>
                  <span className="inline-block">
                    <Magnet
                      padding={120}
                      strength={4}
                      className="inline-flex justify-center md:justify-start"
                    >
                      <span className="bg-gradient-to-r from-zinc-200 via-white to-zinc-400 bg-clip-text text-transparent">
                        VIJAY
                      </span>
                    </Magnet>
                  </span>
                </h1>
              </motion.div>

              {/* Subtitle: Rotating Animation */}
              <motion.div variants={itemVariants}>
                <div className="flex justify-center md:justify-start items-center">
                  <p className="text-lg sm:text-2xl font-bold tracking-wide text-zinc-300 flex flex-col md:flex-row items-center gap-1 md:gap-3 select-none uppercase font-mono">
                    I AM
                    <span
                      className="relative overflow-hidden inline-flex justify-center md:justify-start text-center md:text-left min-w-[14rem] sm:min-w-[18rem] md:min-w-[18rem]"
                      style={{ height: "1.4em" }}
                    >
                      {titles.map((title, index) => (
                        <motion.span
                          key={index}
                          className="absolute left-0 right-0 w-full text-center md:text-left font-extrabold bg-gradient-to-r from-zinc-200 to-zinc-400 bg-clip-text text-transparent whitespace-nowrap"
                          initial={{ opacity: 0, y: "100%" }}
                          transition={{ type: "spring", stiffness: 50 }}
                          animate={
                            titleNumber === index
                              ? { y: "0%", opacity: 1 }
                              : {
                                  y: titleNumber > index ? "-100%" : "100%",
                                  opacity: 0,
                                }
                          }
                        >
                          {title}
                        </motion.span>
                      ))}
                    </span>
                  </p>
                </div>
              </motion.div>

              {/* Description */}
              <motion.div variants={itemVariants}>
                <p className="text-base sm:text-lg text-zinc-400 leading-relaxed font-light max-w-2xl text-center md:text-left mx-auto md:mx-0">
                  First-year CS student at PSG iTech — building apps, exploring
                  machine learning, and creating polished digital experiences.
                </p>
              </motion.div>

              {/* Action Buttons */}
              <motion.div
                variants={itemVariants}
                className="flex flex-wrap gap-4 sm:gap-6 justify-center md:justify-start"
              >
                <Magnet padding={80} strength={5} className="inline-block">
                  <button
                    onClick={() =>
                      document
                        .querySelector("#projects")
                        ?.scrollIntoView({ behavior: "smooth" })
                    }
                    className="px-8 py-4 rounded-xl font-bold bg-white text-zinc-950 hover:bg-zinc-100 hover:scale-[1.03] active:scale-[0.97] transition-all duration-300 shadow-[0_0_20px_rgba(255,255,255,0.1)] hover:shadow-[0_0_35px_rgba(255,255,255,0.3)] text-sm sm:text-base flex items-center gap-2"
                  >
                    View Projects <ExternalLink className="w-4 h-4" />
                  </button>
                </Magnet>
                <Magnet padding={80} strength={5} className="inline-block">
                  <a
                    href="#contact"
                    onClick={(e) => {
                      e.preventDefault();
                      document
                        .querySelector("#contact")
                        ?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="px-8 py-4 rounded-xl font-bold border transition-all duration-300 bg-white/5 text-white border-white/10 hover:bg-white/10 hover:border-white/20 hover:scale-[1.03] active:scale-[0.97] backdrop-blur-sm text-sm sm:text-base flex items-center justify-center shadow-[0_0_20px_rgba(0,0,0,0.2)]"
                  >
                    Contact Me
                  </a>
                </Magnet>
              </motion.div>
            </motion.div>
          </motion.div>
        </motion.div>
      </div>
      <div className="w-full pb-8 flex flex-col items-center gap-2 z-10 flex-shrink-0 relative">
        <span className="text-xs uppercase tracking-[0.25em] text-white/40 select-none">
          Scroll
        </span>
        <motion.div
          animate={{ y: [0, 6, 0] }}
          transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
        >
          <ChevronDown className="w-5 h-5 text-white/40" />
        </motion.div>
      </div>
    </section>
  );
};

const About = () => {
  const bentoContainerVariants: Variants = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const cardVariants: Variants = {
    hidden: { opacity: 0, y: 30 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.8,
        ease: [0.215, 0.61, 0.355, 1],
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
            <h2 className="text-3xl md:text-5xl font-bold leading-tight mb-4 text-foreground font-serif-display text-white">
              Learning by building{" "}
              <span className="text-zinc-400">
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

          {/* Main Website Content */}
          <div className="flex-1 overflow-y-auto md:overflow-hidden p-6 md:p-8 select-text text-left flex flex-col justify-between gap-6 md:gap-5 scrollbar-hide h-full">
            
            {/* Combined Header (Hero + Bio) in a 2-column layout to save vertical space */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-start flex-shrink-0">
              
              {/* Left: Hero Block */}
              <AnimatedSection className="flex flex-col gap-4 items-start">
                <div className="flex items-center gap-2.5">
                  <div className="w-6 h-[1px] bg-indigo-500/60" />
                  <span className="text-[11px] uppercase tracking-[0.25em] text-indigo-400 font-semibold font-mono">
                    About
                  </span>
                </div>

                <div className="flex flex-col gap-1.5 mt-1.5">
                  <span className="text-sm text-zinc-500 font-mono">
                    Hi, I'm
                  </span>
                  <h1 className="text-5xl md:text-6xl font-serif-display leading-none tracking-tight select-none">
                    <span className="text-white">Vijay </span>
                    <span className="italic bg-gradient-to-r from-indigo-400 via-violet-400 to-indigo-600 bg-clip-text text-transparent">
                      Adithiya
                    </span>
                  </h1>
                </div>
              </AnimatedSection>

              {/* Right: Bio Block */}
              <AnimatedSection className="flex flex-col gap-4">
                <h2 className="text-xl sm:text-2xl md:text-3xl font-serif-display text-zinc-200 leading-tight">
                  I build real AI systems and ship products that solve real problems — not just interfaces that look good.
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm text-zinc-400 leading-relaxed font-light">
                  <p>
                    I’m a 1st-year Computer Science student at PSG iTech focused on shipping production-ready apps, practical ML systems, and delightful product experiences. I learn fastest by building and shipping.
                  </p>
                  <div className="flex flex-col gap-3">
                    <div className="flex flex-wrap gap-2">
                      <span className="px-3 py-1 bg-white/5 rounded-full text-xs uppercase tracking-wide">ML</span>
                      <span className="px-3 py-1 bg-white/5 rounded-full text-xs uppercase tracking-wide">Flutter</span>
                      <span className="px-3 py-1 bg-white/5 rounded-full text-xs uppercase tracking-wide">FastAPI</span>
                      <span className="px-3 py-1 bg-white/5 rounded-full text-xs uppercase tracking-wide">Product</span>
                    </div>
                    <a href="#projects" className="mt-2 inline-block text-sm font-semibold text-indigo-300 hover:text-indigo-200">See projects →</a>
                    <p className="text-xs text-zinc-500 mt-2">Some highlights: Surrendraw (live), Sentinel3 (2nd Runner-Up).</p>
                  </div>
                </div>
              </AnimatedSection>

            </div>

            {/* Divider Rule */}
            <div className="w-full h-[1px] bg-zinc-800/60 flex-shrink-0" />

            {/* 3. Stats Strip (3-column layout) */}
            <AnimatedSection className="w-full flex-shrink-0">
              <div className="w-full grid grid-cols-3 border-y border-zinc-800/80 divide-x divide-zinc-800/80">
                {[
                  { num: "1×", label: "Hackathon Wins" },
                  { num: "4×", label: "Hackathon Finals" },
                  { num: "2029", label: "Class of" },
                ].map((stat, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col justify-center items-center py-6 md:py-5 text-center gap-1"
                  >
                    <span className="text-3xl md:text-5xl font-serif-display text-white select-none">
                      {stat.num}
                    </span>
                    <span className="text-[10px] md:text-xs uppercase tracking-[0.2em] text-zinc-500 font-mono font-medium">
                      {stat.label}
                    </span>
                  </div>
                ))}
              </div>
            </AnimatedSection>

            {/* 4. Hackathon Wins (No card boxes) */}
            <motion.div
              variants={bentoContainerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-10px" }}
              className="w-full relative z-10 flex-shrink-0 flex flex-col gap-3 text-left"
            >
              <div className="flex items-center gap-2">
                <span className="w-3 h-[1px] bg-zinc-700" />
                <span className="text-[10px] uppercase tracking-[0.25em] text-zinc-500 font-mono font-medium">
                  Hackathon Wins & Achievements
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 mt-2">
                {[
                  {
                    icon: "🥉",
                    title: "2nd Runner-Up, International Hackathon",
                    sub: "Karunya Institute · Sentinel3",
                  },
                  {
                    icon: "🏁",
                    title: "AISEHack Finalist",
                    sub: "Flood Detection · IBM-affiliated",
                  },
                ].map((award, idx) => (
                  <motion.div
                    key={idx}
                    variants={cardVariants}
                    className="flex gap-4 items-center py-2 hover:translate-x-1 transition-transform duration-300"
                  >
                    <div className="w-9 h-9 rounded-lg bg-zinc-950/60 border border-zinc-800/80 flex items-center justify-center text-base flex-shrink-0 select-none shadow-sm">
                      {award.icon}
                    </div>
                    <div className="flex flex-col text-left">
                      <span className="text-xs sm:text-sm font-semibold text-zinc-200">
                        {award.title}
                      </span>
                      <span className="text-[10px] sm:text-xs text-zinc-500 font-light mt-0.5">
                        {award.sub}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
            
          </div>
        </div>
      </ContainerScroll>
    </section>
  );
};


// --- Skills Section ---
const Skills = () => {
  const skills = [
    {
      icon: Code2,
      name: "Languages",
      items: ["Python — Intermediate", "Dart — Intermediate", "C — Basic"],
      color: "var(--hot-pink)",
    },
    {
      icon: Terminal,
      name: "Frameworks & Tools",
      items: ["Flutter", "Firebase", "Hive", "TensorFlow — Beginner"],
      color: "var(--electric-blue)",
    },
    {
      icon: Cpu,
      name: "Core Concepts",
      items: [
        "Data Structures & Algorithms",
        "Problem Solving",
        "Supervised Machine Learning",
      ],
      color: "var(--vibrant-green)",
    },
  ];

  return (
    <section className="py-32 transition-colors duration-500 relative z-10 bg-background">
      <div className="absolute inset-0 bg-[linear-gradient(to_bottom,transparent_0%,rgba(0,0,0,0.4)_100%)]" />

      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <AnimatedSection className="text-center mb-16">
          <span className="font-mono text-sm mb-4 block text-zinc-500">
            /skills
          </span>
          <h2 className="text-4xl md:text-5xl font-bold text-foreground">
            Skills &amp; Tools I Use
          </h2>
        </AnimatedSection>

        <StaggerContainer
          className="grid md:grid-cols-3 gap-6"
          staggerDelay={0.1}
        >
          {skills.map((skill) => (
            <motion.div
              key={skill.name}
              variants={itemVariants}
              whileHover={{
                y: -6,
                boxShadow: "0 20px 40px -15px rgba(255,255,255,0.05)",
                borderColor: "rgba(255,255,255,0.3)",
              }}
              className="p-6 rounded-2xl border transition-all duration-300 group shadow-sm bg-card border-border/50"
              style={{
                borderColor: "rgba(255,255,255,0.1)",
              }}
            >
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform bg-white/5">
                <skill.icon className="w-6 h-6 text-zinc-400" />
              </div>
              <h3 className="text-xl font-semibold mb-3 text-zinc-200">
                {skill.name}
              </h3>
              <div className="flex flex-wrap gap-2">
                {skill.items.map((item) => (
                  <span
                    key={item}
                    className="px-3 py-1 rounded-full text-sm border bg-secondary text-muted-foreground border-border/50"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </motion.div>
          ))}
        </StaggerContainer>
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
    href: "https://surrendraw.web.app/",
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

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const targetScale = 1 - (total - 1 - index) * 0.03;
  const scale = useTransform(scrollYProgress, [0, 1], [1, targetScale]);

  return (
    <div
      ref={containerRef}
      className="h-[75vh] md:h-[80vh] sticky flex items-center justify-center w-full"
      style={{ top: `calc(5.5rem + ${index * 32}px)` }}
    >
      <motion.div
        style={{ scale }}
        className="w-full max-w-5xl rounded-[30px] sm:rounded-[40px] md:rounded-[48px] border-4 border-white/80 bg-[#0C0C0C] p-4 sm:p-5 md:p-6 shadow-2xl overflow-hidden"
      >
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
          <a
            href={project.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 rounded-full border-2 border-white/60 px-5 py-2.5 text-white text-xs font-bold uppercase tracking-widest hover:bg-white/10 transition-colors duration-300 w-fit flex-shrink-0"
          >
            View
            <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        {/* Bottom row: Two-column image grid */}
        <div className="flex gap-3 md:gap-4">
          {/* Left column (40% width) - 2 stacked images */}
          <div
            className="flex flex-col gap-3 md:gap-4"
            style={{ width: "40%" }}
          >
            <div
              className="overflow-hidden rounded-[20px] sm:rounded-[28px] md:rounded-[32px]"
              style={{ height: "clamp(90px, 12vw, 170px)" }}
            >
              <img
                src={project.images[0]}
                alt={`${project.title} 1`}
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
            <div
              className="overflow-hidden rounded-[20px] sm:rounded-[28px] md:rounded-[32px]"
              style={{ height: "clamp(120px, 18vw, 250px)" }}
            >
              <img
                src={project.images[1]}
                alt={`${project.title} 2`}
                loading="lazy"
                className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
              />
            </div>
          </div>
          {/* Right column (60% width) - 1 tall image */}
          <div className="flex-1 overflow-hidden rounded-[20px] sm:rounded-[28px] md:rounded-[32px]">
            <img
              src={project.images[2]}
              alt={`${project.title} 3`}
              loading="lazy"
              className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
            />
          </div>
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
        <h2
          className="hero-heading font-black uppercase leading-none"
          style={{ fontSize: "clamp(3rem, 12vw, 160px)" }}
        >
          Project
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
const Certifications = () => <CinematicCertifications />;

// WhyHireMe section has been replaced by CinematicMarquee
// --- Contact Section ---
const Contact = () => {
  const [copied, setCopied] = useState(false);
  const email = "vijaykumaran2007@gmail.com";
  const videoRef = useRef<HTMLVideoElement>(null);

  const copyEmail = () => {
    navigator.clipboard.writeText(email);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const streamUrl =
      "https://stream.mux.com/NcU3HlHeF7CUL86azTTzpy3Tlb00d6iF3BmCdFslMJYM.m3u8";
    let hls: Hls | null = null;

    if (Hls.isSupported()) {
      hls = new Hls();
      hls.loadSource(streamUrl);
      hls.attachMedia(video);
    } else if (video.canPlayType("application/vnd.apple.mpegurl")) {
      video.src = streamUrl;
    }

    return () => {
      if (hls) {
        hls.destroy();
      }
    };
  }, []);

  return (
    <section
      id="contact"
      className="py-32 transition-colors duration-500 relative overflow-hidden z-10 bg-background"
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
          style={{ opacity: 0.85 }}
        />
      </div>

      {/* Cinematic background gradient overlay */}
      <div className="absolute inset-0 pointer-events-none z-[1] bg-gradient-to-b from-black/40 via-transparent to-[#0C0C0C]" />

      <div className="max-w-4xl mx-auto px-6 relative z-10 text-center">
        <AnimatedSection>
          <span className="font-mono text-sm mb-4 block text-zinc-500">
            /contact
          </span>
          <h2 className="text-5xl md:text-6xl font-bold mb-6 text-foreground">
            Let's Work Together
          </h2>
          <p className="text-xl mb-12 max-w-2xl mx-auto text-zinc-500 dark:text-zinc-400">
            I’m looking for internship opportunities and collaborations. If you
            find my work interesting, feel free to reach out.
          </p>

          <div className="flex flex-col items-center gap-8">
            <motion.button
              onClick={copyEmail}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="group relative px-8 py-4 rounded-xl font-medium flex items-center gap-3 shadow-lg bg-white text-zinc-950"
            >
              {copied ? (
                <Check className="w-5 h-5" />
              ) : (
                <Copy className="w-5 h-5" />
              )}
              {copied ? "Copied!" : email}
              <motion.div className="absolute inset-0 rounded-xl bg-zinc-400 opacity-0 group-hover:opacity-10 transition-opacity" />
            </motion.button>

            <div className="flex gap-4">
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
                <motion.a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  whileHover={{ scale: 1.1, y: -2 }}
                  whileTap={{ scale: 0.9 }}
                  className="w-12 h-12 rounded-full border flex items-center justify-center transition-colors bg-secondary dark:bg-zinc-900 border-border text-muted-foreground hover:text-foreground hover:border-zinc-400"
                >
                  <social.icon className="w-5 h-5" />
                </motion.a>
              ))}
            </div>
          </div>
        </AnimatedSection>

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-32 pt-8 border-t text-sm border-border text-muted-foreground"
        >
          <p>Made with ❤️ by Vijay Adithiya</p>
        </motion.div>
      </div>
    </section>
  );
};

// --- Main App Component ---
export default function Portfolio() {
  const [isLoading, setIsLoading] = useState(true);

  const handleComplete = () => {
    window.scrollTo(0, 0);
    setIsLoading(false);
  };

  useEffect(() => {
    document.documentElement.classList.add("dark");
  }, []);

  return (
    <div className="bg-background min-h-screen text-foreground selection:bg-zinc-500/30 transition-colors duration-300">
      {!isLoading && <CustomCursor />}

      <AnimatePresence mode="wait">
        {isLoading && <IntroLoader key="loader" onComplete={handleComplete} />}
      </AnimatePresence>

      <div className={isLoading ? "h-screen overflow-hidden" : ""}>
        <ScrollProgress />
        <Hero isLoading={isLoading} />
        <About />
        <Skills />
        <Certifications />
        <Projects />
        <CinematicMarquee />
        <Contact />
      </div>
    </div>
  );
}
