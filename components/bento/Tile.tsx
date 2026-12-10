"use client";

import { motion, useReducedMotion } from "framer-motion";

// A bento tile: rounded card with a cursor spotlight and a staggered pop-in.
export function Tile({
  children,
  className = "",
  i = 0,
  href,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  i?: number;
  href?: string;
  style?: React.CSSProperties;
}) {
  const reduce = useReducedMotion();
  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--mx", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--my", `${e.clientY - r.top}px`);
  };
  const cls = `tile-spot group relative overflow-hidden rounded-3xl border border-white/10 ${className}`;
  const anim = {
    initial: reduce ? false : { opacity: 0, y: 18, scale: 0.98 },
    animate: { opacity: 1, y: 0, scale: 1 },
    transition: { duration: 0.5, delay: reduce ? 0 : 0.05 + i * 0.06, ease: [0.22, 1, 0.36, 1] as const },
    whileHover: reduce ? undefined : { y: -3 },
  };
  if (href) {
    const ext = href.startsWith("http");
    return (
      <motion.a
        {...anim}
        href={href}
        target={ext ? "_blank" : undefined}
        rel={ext ? "noopener noreferrer" : undefined}
        onMouseMove={onMove}
        className={cls}
        style={style}
      >
        {children}
      </motion.a>
    );
  }
  return (
    <motion.div {...anim} onMouseMove={onMove} className={cls} style={style}>
      {children}
    </motion.div>
  );
}
