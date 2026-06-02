import { motion } from "framer-motion";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect, useState, type ReactNode } from "react";

type Props = {
  eyebrow?: string;
  title: string;
  titleNode?: ReactNode;
  subtitle?: string;
  heroImage: string;
  children: ReactNode;
};

export default function PageShell({ eyebrow, title, titleNode, subtitle, heroImage, children }: Props) {
  const [darkMode, setDarkMode] = useState(false);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar darkMode={darkMode} toggleDark={() => setDarkMode((d) => !d)} />

      {/* Cinematic hero header */}
      <section className="relative min-h-[70vh] md:min-h-[80vh] w-full overflow-hidden flex items-end pt-28 pb-16 md:pb-24">
        <motion.div
          initial={{ scale: 1.15, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 1.6, ease: "easeOut" }}
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url('${heroImage}')` }}
        />
        <div className="absolute inset-0" style={{ background: "var(--gradient-hero)" }} />
        <div className="relative z-10 max-w-7xl mx-auto px-6 w-full">
          {eyebrow && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.8 }}
              className="text-xs tracking-[0.4em] uppercase font-medium mb-4"
              style={{ color: "hsl(var(--gold-light))" }}
            >
              {eyebrow}
            </motion.p>
          )}
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.9 }}
            className="font-display text-4xl md:text-6xl lg:text-7xl font-bold text-white leading-[1.05] max-w-4xl"
          >
            {titleNode ?? title}
          </motion.h1>
          {subtitle && (
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="mt-5 text-lg md:text-xl text-white/80 font-light max-w-2xl leading-relaxed"
            >
              {subtitle}
            </motion.p>
          )}
        </div>
      </section>

      <main className="relative">{children}</main>
      <Footer />
    </div>
  );
}