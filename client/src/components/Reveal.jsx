import { useEffect, useRef, useState } from "react";

/**
 * Blur-in reveal driven by the viewport: elements assemble as you scroll,
 * with per-instance stagger. Respects reduced motion via CSS.
 */
export default function Reveal({ children, delay = 0, as: Tag = "div", className = "", ...rest }) {
  const [on, setOn] = useState(false);
  const ref = useRef();

  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setTimeout(() => setOn(true), delay);
          io.disconnect();
        }
      },
      { threshold: 0.15, rootMargin: "0px 0px -6% 0px" }
    );
    io.observe(node);
    return () => io.disconnect();
  }, [delay]);

  return (
    <Tag ref={ref} className={`rv ${on ? "on" : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
