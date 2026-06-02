"use client";

import { CSSProperties, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

interface Sparkle {
  id: string;
  x: string;
  y: string;
  color: string;
  delay: number;
  scale: number;
  lifespan: number;
}

interface SparklesTextProps {
  className?: string;
  text: string;
  sparklesCount?: number;
  colors?: { first: string; second: string };
}

export function SparklesText({
  text,
  colors = { first: "#FFD27A", second: "#5CE1E6" },
  className,
  sparklesCount = 8,
}: SparklesTextProps) {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);

  useEffect(() => {
    const generateStar = (): Sparkle => ({
      id: `${Math.random()}-${Date.now()}`,
      x: `${Math.random() * 100}%`,
      y: `${Math.random() * 100}%`,
      color: Math.random() > 0.5 ? colors.first : colors.second,
      delay: Math.random() * 2,
      scale: Math.random() * 1 + 0.3,
      lifespan: Math.random() * 10 + 5,
    });
    setSparkles(Array.from({ length: sparklesCount }, generateStar));
    const interval = setInterval(() => {
      setSparkles((curr) =>
        curr.map((s) => (s.lifespan <= 0 ? generateStar() : { ...s, lifespan: s.lifespan - 0.1 }))
      );
    }, 100);
    return () => clearInterval(interval);
  }, [colors.first, colors.second, sparklesCount]);

  return (
    <span className={cn("relative inline-block", className)}>
      {sparkles.map((s) => (
        <SparkleDot key={s.id} {...s} />
      ))}
      <span className="relative z-10">{text}</span>
    </span>
  );
}

function SparkleDot({ x, y, color, delay, scale }: Sparkle) {
  return (
    <motion.svg
      initial={{ opacity: 0, scale: 0 }}
      animate={{ opacity: [0, 1, 0], scale: [0, scale, 0], rotate: [0, 180] }}
      transition={{ duration: 1.8, repeat: Infinity, delay, ease: "easeInOut" }}
      className="pointer-events-none absolute z-20"
      style={{ left: x, top: y, width: 14, height: 14 } as CSSProperties}
      viewBox="0 0 21 21"
    >
      <path
        d="M9.82 1.31c.3-.94 1.63-.94 1.93 0l1.62 5.04a1 1 0 00.63.64l5.04 1.62c.95.3.95 1.63 0 1.93l-5.04 1.62a1 1 0 00-.63.64l-1.62 5.04c-.3.94-1.63.94-1.93 0L8.2 11.8a1 1 0 00-.64-.64L2.52 9.54c-.94-.3-.94-1.63 0-1.93l5.04-1.62a1 1 0 00.64-.64L9.82 1.31z"
        fill={color}
      />
    </motion.svg>
  );
}