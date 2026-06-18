import { useRef, useEffect } from "react";
import {
  useMotionValue,
  useSpring,
  useTransform,
  useInView,
} from "motion/react";

export function useCountUp(targetValue: number, duration = 1500) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  const hasAnimated = useRef(false);

  const motionValue = useMotionValue(0);
  const springValue = useSpring(motionValue, {
    stiffness: 60,
    damping: 30,
  });
  const count = useTransform(springValue, (v) => Math.round(v));

  useEffect(() => {
    if (!isInView || hasAnimated.current) return;
    hasAnimated.current = true;

    const frameDuration = 16; // ~60fps
    const totalFrames = Math.round(duration / frameDuration);
    const increment = targetValue / totalFrames;
    let current = 0;
    let frame = 0;
    let frameId: number;

    function animate() {
      if (frame < totalFrames) {
        current += increment;
        motionValue.set(current);
        frame++;
        frameId = requestAnimationFrame(animate);
      } else {
        motionValue.set(targetValue);
      }
    }

    frameId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(frameId);
  }, [isInView, targetValue, duration, motionValue]);

  return { count, ref, isInView };
}
