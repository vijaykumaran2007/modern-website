import React, { useRef } from "react";
import { useScroll, useTransform, motion, MotionValue, useMotionValueEvent } from "framer-motion";

export const ContainerScroll = ({
  titleComponent,
  children,
}: {
  titleComponent: string | React.ReactNode;
  children: React.ReactNode;
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const [isMobile, setIsMobile] = React.useState(false);
  const [isStraight, setIsStraight] = React.useState(false);

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    // scrollYProgress reaches 0.5 when the rotation becomes 0 (straight).
    // Let's set isStraight to true when we're at or very close to flat (>= 0.49).
    setIsStraight(latest >= 0.49);
  });

  React.useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth <= 768);
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => {
      window.removeEventListener("resize", checkMobile);
    };
  }, []);

  const scaleDimensions = () => {
    return isMobile ? [0.65, 0.9] : [0.8, 1.0];
  };

  // Tilts from a steep 50deg angle to flat 0deg as it scrolls to the center, then remains flat.
  const rotate = useTransform(scrollYProgress, [0, 0.5, 1], [50, 0, 0]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [
    scaleDimensions()[0],
    scaleDimensions()[1],
    scaleDimensions()[1],
  ]);
  const translate = useTransform(scrollYProgress, [0, 1], [0, -100]);

  return (
    <div
      className="w-full flex flex-col items-center justify-start relative p-2 md:pt-0 md:px-20 pb-8 md:pb-16"
      ref={containerRef}
    >
      <div
        className="pt-2 pb-4 md:pt-4 md:pb-6 w-full relative"
        style={{ perspective: "1000px" }}
      >
        <Header translate={translate} titleComponent={titleComponent} />
        <Card rotate={rotate} translate={translate} scale={scale} isStraight={isStraight}>
          {children}
        </Card>
      </div>
    </div>
  );
};

export const Header = ({
  translate,
  titleComponent,
}: {
  translate: MotionValue<number>;
  titleComponent: string | React.ReactNode;
}) => {
  return (
    <motion.div
      style={{ translateY: translate }}
      className="max-w-5xl mx-auto text-center z-10 relative"
    >
      {titleComponent}
    </motion.div>
  );
};

export const Card = ({
  rotate,
  scale,
  isStraight,
  children,
}: {
  rotate: MotionValue<number>;
  scale: MotionValue<number>;
  translate: MotionValue<number>;
  isStraight: boolean;
  children: React.ReactNode;
}) => {
  return (
    <motion.div
      style={{
        rotateX: rotate,
        scale,
        boxShadow:
          "0 0 #0000004d, 0 9px 20px #0000004a, 0 37px 37px #00000042, 0 84px 50px #00000026, 0 149px 60px #0000000a, 0 233px 65px #00000003",
      }}
      className="max-w-5xl -mt-12 mx-auto min-h-[35rem] md:h-[44rem] w-full border-4 border-[#6C6C6C] p-1.5 md:p-6 bg-[#222222] rounded-[30px] shadow-2xl flex flex-col"
    >
      <div className={`flex-1 w-full rounded-2xl bg-gray-100 dark:bg-zinc-900 p-2 md:p-4 flex flex-col transition-all duration-300 ${
        isStraight 
          ? "overflow-y-auto md:overflow-hidden pointer-events-auto" 
          : "overflow-hidden pointer-events-none"
      }`}>
        {children}
      </div>
    </motion.div>
  );
};
