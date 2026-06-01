import React, { useState, useEffect } from 'react';
import './IntroLoader.css';

interface IntroLoaderProps {
  onComplete?: () => void;
}

const IntroLoader: React.FC<IntroLoaderProps> = ({ onComplete }) => {
  const [percent, setPercent] = useState(0);
  const [isComplete, setIsComplete] = useState(false);
  const [isClicked, setIsClicked] = useState(false);

  // Loading simulation timer
  useEffect(() => {
    let currentPercent = 0;
    let isFastSweep = false;
    let timer: ReturnType<typeof setInterval>;

    const runSimulation = () => {
      timer = setInterval(() => {
        if (isFastSweep) return;

        if (currentPercent < 50) {
          const step = Math.round(5 * Math.random()) + 2; // Jump faster (2-7%)
          currentPercent = Math.min(50, currentPercent + step);
          setPercent(currentPercent);
        } else if (currentPercent < 92) {
          const step = Math.round(3 * Math.random()) + 1; // Increment faster (1-4%)
          currentPercent = Math.min(92, currentPercent + step);
          setPercent(currentPercent);
        } else {
          // Slow down near the end if not yet fully loaded
          currentPercent = Math.min(95, currentPercent + 1);
          setPercent(currentPercent);
        }
      }, 60);
    };

    const triggerFastSweep = () => {
      if (isFastSweep) return;
      isFastSweep = true;
      clearInterval(timer);

      // Sweep to 100% rapidly
      const sweepTimer = setInterval(() => {
        setPercent((prev) => {
          if (prev < 100) {
            return prev + 1;
          } else {
            clearInterval(sweepTimer);
            return 100;
          }
        });
      }, 10); // Butter-smooth sweep (10ms per 1%)
    };

    runSimulation();

    // Trigger fast sweep immediately when page resources are fully loaded in the browser
    if (document.readyState === 'complete') {
      const delayTimer = setTimeout(triggerFastSweep, 250);
      return () => {
        clearInterval(timer);
        clearTimeout(delayTimer);
      };
    } else {
      const handleLoad = () => {
        triggerFastSweep();
      };
      window.addEventListener('load', handleLoad);
      
      // Fallback: if load event takes too long, force sweep after 1.8 seconds (faster loading)
      const fallbackTimer = setTimeout(triggerFastSweep, 1800);

      return () => {
        clearInterval(timer);
        window.removeEventListener('load', handleLoad);
        clearTimeout(fallbackTimer);
      };
    }
  }, []);

  // Handle visual transition sequence once percentage reaches 100%
  useEffect(() => {
    if (percent >= 100) {
      // 1. Mark loading as complete (triggers slide transition to "Welcome")
      const completeTimer = setTimeout(() => {
        setIsComplete(true);
        
        // 2. Trigger the capsule expansion animation to cover the viewport
        const clickTimer = setTimeout(() => {
          setIsClicked(true);
          
          // 3. Inform the parent app to reveal the content
          const endTimer = setTimeout(() => {
            if (onComplete) onComplete();
          }, 950); // Matches the 0.8s transition duration in CSS
          
          return () => clearTimeout(endTimer);
        }, 1000); // Wait on "Welcome" for 1 second

        return () => clearTimeout(clickTimer);
      }, 600); // Small pause after hitting 100%

      return () => clearTimeout(completeTimer);
    }
  }, [percent, onComplete]);

  // Track cursor position inside capsule to draw matching white blur/glow
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    e.currentTarget.style.setProperty('--mouse-x', `${x}px`);
    e.currentTarget.style.setProperty('--mouse-y', `${y}px`);
  };

  return (
    <div className="loading-screen">
      
      {/* 1. Header with Title (Cursive Name) and Bouncing Ball Game */}
      <div className={`loading-header ${isClicked ? 'loader-out' : ''}`}>
        <span className="loader-title select-none pointer-events-none font-serif-cursive italic font-medium lowercase text-zinc-900">
          vijay adithiya
        </span>
        <div className="loaderGame">
          <div className="loaderGame-container">
            <div className="loaderGame-in">
              {[...Array(27)].map((_, idx) => (
                <div key={idx} className="loaderGame-line" />
              ))}
            </div>
            <div className="loaderGame-ball" />
          </div>
        </div>
      </div>

      {/* 2. Scrolling Background Text Marquee (Standard uppercase sans-serif) */}
      <div className="loading-marquee select-none pointer-events-none font-sans-clean font-semibold uppercase">
        <div className="loading-marquee-inner">
          {[...Array(6)].map((_, i) => (
            <React.Fragment key={i}>
              <span>AI Developer</span>
              <span>Full Stack Engineer</span>
            </React.Fragment>
          ))}
        </div>
      </div>

      {/* 3. Capsule Loading Wrap */}
      <div
        className={`loading-wrap ${isClicked ? 'loading-clicked' : ''}`}
        onMouseMove={handleMouseMove}
      >
        <div className="loading-hover" />
        <div className={`loading-button ${isComplete ? 'loading-complete' : ''}`}>
          
          {/* Phase A: Loading percentage & block cursor */}
          <div className="loading-container select-none pointer-events-none">
            <div className="loading-content font-sans-clean font-medium">
              <div className="loading-content-in">
                Loading <span>{percent}%</span>
              </div>
            </div>
            <div className="loading-box" />
          </div>

          {/* Phase B: Welcome Message */}
          <div className="loading-content2 select-none pointer-events-none font-sans-clean font-medium">
            <span>Welcome</span>
          </div>

        </div>
      </div>

    </div>
  );
};

export default IntroLoader;
