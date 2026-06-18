import { useMotionValue, useSpring } from "motion/react";
import type { RefObject } from "react";

export function useMagnetic(ref: RefObject<HTMLElement | null>) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  const springX = useSpring(x, { stiffness: 150, damping: 15 });
  const springY = useSpring(y, { stiffness: 150, damping: 15 });

  function onPointerMove(e: PointerEvent) {
    const el = ref.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) * 0.3;
    const deltaY = (e.clientY - centerY) * 0.3;
    x.set(deltaX);
    y.set(deltaY);
  }

  function onPointerLeave() {
    x.set(0);
    y.set(0);
  }

  return {
    x: springX,
    y: springY,
    handlers: { onPointerMove, onPointerLeave },
  };
}
