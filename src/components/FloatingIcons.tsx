import { motion } from "framer-motion";
import { type LucideIcon } from "lucide-react";
import { useEffect, useState } from "react";

interface FloatingIconsProps {
  icon: LucideIcon;
  count?: number;
  className?: string;
}

export default function FloatingIcons({ icon: Icon, count = 10, className = "" }: FloatingIconsProps) {
  const [icons, setIcons] = useState<{ id: number; x: number; y: number; size: number; duration: number; delay: number }[]>([]);

  useEffect(() => {
    const newIcons = Array.from({ length: count }).map((_, i) => ({
      id: i,
      x: Math.random() * 100,
      y: Math.random() * 100,
      size: Math.random() * (40 - 20) + 20,
      duration: Math.random() * (20 - 10) + 10,
      delay: Math.random() * 5,
    }));
    setIcons(newIcons);
  }, [count]);

  return (
    <div className={`absolute inset-0 overflow-hidden pointer-events-none ${className}`}>
      {icons.map((icon) => (
        <motion.div
          key={icon.id}
          className="absolute text-primary/10"
          initial={{ 
            x: `${icon.x}%`, 
            y: `${icon.y}%`, 
            opacity: 0, 
            scale: 0.5,
            rotate: 0 
          }}
          animate={{ 
            y: [`${icon.y}%`, `${icon.y - 10}%`, `${icon.y}%`],
            opacity: [0.1, 0.2, 0.1],
            scale: [1, 1.1, 1],
            rotate: [0, 15, -15, 0]
          }}
          transition={{
            duration: icon.duration,
            repeat: Infinity,
            delay: icon.delay,
            ease: "easeInOut",
          }}
          style={{ width: icon.size, height: icon.size }}
        >
          <Icon size={icon.size} strokeWidth={1.5} />
        </motion.div>
      ))}
    </div>
  );
}
