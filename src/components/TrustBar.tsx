import { Star } from "lucide-react";
import { motion } from "framer-motion";

export default function TrustBar() {
  return (
    <div className="w-full bg-[#0c2340] border-y border-white/10 py-10 overflow-hidden relative">
      {/* Decorative gradient background elements */}
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-ocean-teal/10 rounded-full blur-[100px] pointer-events-none" />
      
      <div className="max-w-7xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-10 relative z-10">
        <motion.div 
          initial={{ opacity: 0, x: -20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex flex-wrap items-center justify-center md:justify-start gap-12"
        >
          {/* Main Rating */}
          <div className="flex items-center gap-4">
            <div className="flex gap-1">
              {[...Array(5)].map((_, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, scale: 0 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  transition={{ delay: i * 0.1 }}
                  viewport={{ once: true }}
                >
                  <Star size={20} fill="#EAB308" className="text-[#EAB308]" />
                </motion.div>
              ))}
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-bold leading-none text-white">4.9/5</span>
              <span className="text-[10px] uppercase tracking-[0.25em] text-white/60 mt-2 font-medium">
                Verified Reviews
              </span>
            </div>
          </div>
          
          <div className="hidden md:block w-px h-12 bg-white/10" />
          
          {/* Platform Logos */}
          <div className="flex items-center gap-10">
             <div className="flex flex-col items-start gap-2">
               <span className="text-[11px] font-bold tracking-tight text-white uppercase opacity-70">
                 Google
               </span>
               <div className="flex gap-1">
                 {[...Array(5)].map((_, i) => (
                   <Star key={i} size={8} fill="#EAB308" className="text-[#EAB308]" />
                 ))}
               </div>
             </div>
             
             <div className="flex flex-col items-start gap-2">
               <span className="text-[11px] font-bold tracking-tight text-white uppercase opacity-70">
                 TripAdvisor
               </span>
               <div className="flex gap-1.5">
                 {[...Array(5)].map((_, i) => (
                   <div key={i} className="w-2.5 h-2.5 rounded-full bg-[#00AF87]" />
                 ))}
               </div>
             </div>
          </div>
        </motion.div>

        {/* Branding Quote */}
        <motion.div 
          initial={{ opacity: 0, y: 10 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative group"
        >
          <div className="font-display italic text-2xl md:text-4xl font-light text-white flex flex-col items-center md:items-end">
            <span className="relative">
              <span className="relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-gold-light via-white to-gold-light animate-shimmer bg-[length:200%_auto]">
                "17 Years of Island Expertise"
              </span>
              <motion.div 
                className="absolute -inset-1 bg-gold/20 blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500"
              />
            </span>
            <span className="text-[10px] uppercase tracking-[0.4em] text-gold/60 mt-3 font-medium not-italic">
              Since 2008 • Local Andaman Experts
            </span>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
