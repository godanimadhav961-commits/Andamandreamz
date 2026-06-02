import { motion } from "framer-motion";

interface GoldBadgeProps {
  text: string;
  className?: string;
}

export function GoldBadge({ text, className = "" }: GoldBadgeProps) {
  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className={`inline-flex items-center px-4 py-1.5 rounded-full border border-gold/40 bg-gold/5 backdrop-blur-md shadow-sm relative overflow-hidden group ${className}`}
    >
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-gold/10 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000" />
      <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-gold animate-shimmer bg-gradient-to-r from-gold via-white to-gold bg-[length:200%_auto] bg-clip-text text-transparent whitespace-nowrap">
        {text}
      </span>
    </motion.div>
  );
}
