import React, { useState, useEffect, useLayoutEffect, useRef } from 'react';
import gsap from 'gsap';
import { motion } from 'framer-motion';
import './IntroLoader.css';

interface IntroLoaderProps {
  onComplete?: () => void;
}

const content = [
  { text: "DESIGN", italic: false, color: "#18181b" },
  { text: "DEVELOP", italic: false, color: "#18181b" },
  { text: "INNOVATE", italic: true, color: "#18181b" }
];

// Total reveal time: 3 lines × 0.1s stagger + 0.8s duration = ~1s, hold for ~0.8s
const HOLD_DURATION = 1900;

const IntroLoader: React.FC<IntroLoaderProps> = ({ onComplete }) => {
  const comp = useRef<HTMLDivElement>(null);
  const panelsRef = useRef<(HTMLDivElement | null)[]>([]);
  const [phase, setPhase] = useState<'words' | 'panels'>('words');

  // After text finishes revealing and has been held, trigger panel phase
  useEffect(() => {
    const timer = setTimeout(() => setPhase('panels'), HOLD_DURATION);
    return () => clearTimeout(timer);
  }, []);

  // Phase 2: GSAP panel shutter
  useLayoutEffect(() => {
    if (phase !== 'panels') return;
    if (!comp.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        onComplete: () => {
          if (onComplete) onComplete();
        }
      });

      // Slide the text block up and out
      tl.to(".loader-text-block", {
        y: -80,
        opacity: 0,
        duration: 0.5,
        ease: "power3.in",
      })
      // Staggered panel slide-up — the shutter reveal
      .to(".panel", {
        height: 0,
        duration: 1.5,
        stagger: {
          amount: 0.6,
          from: "random",
        },
        ease: "expo.inOut",
      }, "-=0.2");
    }, comp);

    return () => ctx.revert();
  }, [phase, onComplete]);

  return (
    <div className="loader-wrapper" ref={comp}>
      {/* 3-line stacked Framer Motion text reveal */}
      <div className="loader-text-block">
        {content.map((line, index) => (
          <div key={index} style={{ overflow: 'hidden', paddingRight: '0.5em', marginRight: '-0.5em' }}>        
            <motion.h1
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              transition={{
                duration: 0.9,
                delay: index * 0.12,
                ease: [0.16, 1, 0.3, 1]
              }}
              style={{
                margin: 0,
                fontSize: 'clamp(3rem, 10vw, 8rem)',
                fontWeight: 900,
                fontStyle: line.italic ? 'italic' : 'normal',
                color: line.color,
                lineHeight: 1.1,
                letterSpacing: '-0.02em',
                textTransform: 'uppercase',
                paddingRight: line.italic ? '0.1em' : '0',
              }}
            >
              {line.text}
            </motion.h1>
          </div>
        ))}
      </div>

      {/* GSAP Panel Shutter */}
      <div className="panel-container">
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            className="panel"
            style={{ marginLeft: i === 0 ? 0 : '-1px' }}
            ref={(el) => { panelsRef.current[i] = el; }}
          />
        ))}
      </div>
    </div>
  );
};

export default IntroLoader;
