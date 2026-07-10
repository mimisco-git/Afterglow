import { useEffect, useRef, useState } from "react";

/** Blur-in reveal with per-instance stagger. Respects reduced motion via CSS. */
export default function Reveal({ children, delay = 0, as: Tag = "div", className = "", ...rest }) {
  const [on, setOn] = useState(false);
  const ref = useRef();
  useEffect(() => {
    const t = setTimeout(() => setOn(true), 40 + delay);
    return () => clearTimeout(t);
  }, [delay]);
  return (
    <Tag ref={ref} className={`rv ${on ? "on" : ""} ${className}`} {...rest}>
      {children}
    </Tag>
  );
}
