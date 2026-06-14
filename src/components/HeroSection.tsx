import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { ChevronDown, ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";

const heroSlides = [
  {
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1920&q=90",
    label: "Radhanagar Beach",
  },
  {
    image: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=1920&q=90",
    label: "Havelock Island",
  },
  {
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=90",
    label: "Turquoise Waters",
  },
  {
    image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=1920&q=90",
    label: "Coral Paradise",
  },
  {
    image: "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1920&q=90",
    label: "Aerial Island View",
  },
];

const headlineWords = ["Discover", "the", "Last", "Untouched", "Paradise", "on", "Earth"];
const glowWords = ["Last", "Untouched", "Paradise"];

export default function HeroSection() {
  const navigate = useNavigate();
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const [wordsVisible, setWordsVisible] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef<number | null>(null);

  const { scrollYProgress } = useScroll({ target: containerRef, offset: ["start start", "end start"] });
  const parallaxY = useTransform(scrollYProgress, [0, 1], ["0%", "25%"]);
  const parallaxOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  useEffect(() => {
    const timer = setTimeout(() => setWordsVisible(true), 400);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (paused) return;
    const interval = setInterval(() => {
      setCurrent((c) => (c + 1) % heroSlides.length);
    }, 6000);
    return () => clearInterval(interval);
  }, [paused]);

  const prev = () => setCurrent((c) => (c - 1 + heroSlides.length) % heroSlides.length);
  const next = () => setCurrent((c) => (c + 1) % heroSlides.length);

  const handleTouchStart = (e: React.TouchEvent) => { touchStart.current = e.touches[0].clientX; };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStart.current === null) return;
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 50) {
      if (diff > 0) next();
      else prev();
    }
    touchStart.current = null;
  };

  return (
    <section
      id="home"
      ref={containerRef}
      className="relative min-h-screen flex items-center justify-center overflow-hidden"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Cinematic Background with parallax */}
      <motion.div className="absolute inset-0" style={{ y: parallaxY }}>
        <AnimatePresence mode="sync">
          <motion.div
            key={current}
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url('${heroSlides[current].image}')`,
              scale: 1.05,
            }}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1.03 }}
            exit={{ opacity: 0, scale: 1 }}
            transition={{ duration: 2, ease: "easeInOut" }}
          />
        </AnimatePresence>
      </motion.div>

      {/* Multi-layer cinematic gradient */}
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "linear-gradient(180deg, hsla(200,80%,5%,0.15) 0%, hsla(200,80%,5%,0.05) 25%, hsla(200,80%,5%,0.35) 60%, hsla(200,80%,5%,0.92) 100%)"
      }} />
      <div className="absolute inset-0 pointer-events-none" style={{
        background: "linear-gradient(90deg, hsla(200,80%,5%,0.4) 0%, transparent 35%, transparent 65%, hsla(200,80%,5%,0.3) 100%)"
      }} />

      {/* Animated sunlight rays */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(6)].map((_, i) => (
          <motion.div
            key={`ray-${i}`}
            className="absolute top-0 origin-top"
            style={{
              left: `${15 + i * 14}%`,
              width: `${60 + i * 20}px`,
              height: "70%",
              background: "linear-gradient(180deg, hsla(44,95%,75%,0.06) 0%, transparent 100%)",
              transformOrigin: "top center",
              transform: `rotate(${-15 + i * 6}deg)`,
            }}
            animate={{ opacity: [0.3, 0.7, 0.3], scaleX: [0.8, 1.2, 0.8] }}
            transition={{ duration: 4 + i * 0.8, repeat: Infinity, delay: i * 0.6, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* Ocean wave shimmer overlay */}
      <div className="absolute bottom-0 left-0 right-0 h-64 pointer-events-none overflow-hidden">
        {[...Array(3)].map((_, i) => (
          <motion.div
            key={`wave-${i}`}
            className="absolute bottom-0 left-0 right-0"
            style={{
              height: `${80 + i * 30}px`,
              background: `linear-gradient(180deg, transparent, hsla(186,62%,42%,${0.04 + i * 0.03}))`,
              borderRadius: "50% 50% 0 0 / 20px 20px 0 0",
            }}
            animate={{ scaleX: [1, 1.05, 0.97, 1], x: [0, 20, -10, 0] }}
            transition={{ duration: 6 + i * 2, repeat: Infinity, delay: i * 1.2, ease: "easeInOut" }}
          />
        ))}
      </div>

      {/* Sea mist / floating particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(28)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute rounded-full"
            style={{
              width: Math.random() * 6 + 1,
              height: Math.random() * 6 + 1,
              background: i % 4 === 0
                ? "hsla(186, 62%, 72%, 0.6)"
                : i % 4 === 1
                ? "hsla(40, 90%, 78%, 0.45)"
                : i % 4 === 2
                ? "hsla(0, 0%, 100%, 0.35)"
                : "hsla(44, 95%, 75%, 0.3)",
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [-30, 30, -30],
              x: [-15, 15, -15],
              opacity: [0.1, 0.8, 0.1],
              scale: [0.5, 1.2, 0.5],
            }}
            transition={{
              duration: Math.random() * 6 + 6,
              repeat: Infinity,
              delay: Math.random() * 5,
              ease: "easeInOut",
            }}
          />
        ))}
      </div>

      {/* Slide controls */}
      <div className="absolute bottom-20 left-1/2 -translate-x-1/2 flex items-center gap-4 z-20">
        <button onClick={prev} className="p-2 rounded-full glass border border-white/20 text-white/80 hover:text-white hover:glow-teal transition-all duration-300" aria-label="Previous slide">
          <ChevronLeft size={18} />
        </button>
        <div className="flex gap-2">
          {heroSlides.map((_, i) => (
            <button key={i} onClick={() => setCurrent(i)}
              className={`rounded-full transition-all duration-500 ${i === current ? "w-8 h-2 bg-white" : "w-2 h-2 bg-white/40 hover:bg-white/70"}`}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
        <button onClick={() => setPaused((p) => !p)} className="p-2 rounded-full glass border border-white/20 text-white/80 hover:text-white hover:glow-teal transition-all duration-300" aria-label={paused ? "Play" : "Pause"}>
          {paused ? <Play size={18} /> : <Pause size={18} />}
        </button>
        <button onClick={next} className="p-2 rounded-full glass border border-white/20 text-white/80 hover:text-white hover:glow-teal transition-all duration-300" aria-label="Next slide">
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Slide label */}
      <AnimatePresence mode="wait">
        <motion.div
          key={`label-${current}`}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.5 }}
          className="absolute bottom-[5.5rem] right-6 text-white/50 text-xs tracking-widest uppercase z-20"
        >
          📍 {heroSlides[current].label}
        </motion.div>
      </AnimatePresence>

      {/* Main content */}
      <motion.div
        style={{ opacity: parallaxOpacity }}
        className="relative z-10 text-center px-6 max-w-5xl mx-auto pt-24 md:pt-28"
      >
        {/* Badge */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="mb-6"
        >
          <span className="inline-flex items-center gap-2 px-5 py-2 text-xs tracking-[0.3em] uppercase rounded-full glass text-white/90 border border-white/20 font-medium">
            <span className="w-1.5 h-1.5 rounded-full bg-gold animate-pulse" style={{ background: "hsl(var(--gold))" }} />
            Andaman & Nicobar Islands · Elite Expeditions
          </span>
        </motion.div>

        {/* Word-by-word headline */}
        <h1 className="font-display text-5xl md:text-7xl lg:text-8xl font-bold text-white leading-tight mb-6">
          <div className="flex flex-wrap justify-center gap-x-4 gap-y-1">
            {headlineWords.map((word, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, y: 30, filter: "blur(8px)" }}
                animate={wordsVisible ? {
                  opacity: 1, y: 0, filter: "blur(0px)",
                } : {}}
                transition={{ duration: 0.7, delay: 0.4 + i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                className={glowWords.includes(word) ? "italic" : ""}
                style={glowWords.includes(word) ? {
                  color: "hsl(var(--ocean-light))",
                  textShadow: "0 0 40px hsla(186,55%,65%,0.6), 0 0 80px hsla(186,55%,65%,0.3)",
                } : {}}
              >
                {word}
              </motion.span>
            ))}
          </div>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 1.6 }}
          className="text-lg md:text-xl text-white/70 max-w-2xl mx-auto mb-3 font-light leading-relaxed tracking-wide"
        >
          Luxury private journeys across the Andaman Islands.
        </motion.p>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.9, delay: 1.9 }}
          className="text-sm text-white/45 max-w-xl mx-auto mb-10 tracking-[0.15em] uppercase font-light"
        >
          Crafted for the discerning few · Experienced by the fortunate many
        </motion.p>

        {/* CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, delay: 2.1 }}
          className="flex flex-wrap items-center justify-center gap-4"
        >
          <a
            href="#destinations"
            className="group relative flex items-center gap-2 px-8 py-4 rounded-full font-medium text-white transition-all duration-400 hover:scale-105 overflow-hidden"
            style={{ background: "var(--gradient-ocean)", boxShadow: "var(--shadow-ocean)" }}
          >
            <span className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-full" style={{ background: "white" }} />
            🌴 Explore Packages
          </a>
          <button
            onClick={() => navigate("/dream-trip")}
            className="group relative flex items-center gap-2 px-8 py-4 rounded-full font-medium text-white transition-all duration-400 hover:scale-105 overflow-hidden"
            style={{ background: "var(--gradient-sunset)", boxShadow: "var(--shadow-gold)" }}
          >
            <span className="absolute inset-0 opacity-0 group-hover:opacity-20 transition-opacity duration-300 rounded-full" style={{ background: "white" }} />
            ✈️ Plan My Dream Trip
          </button>
          <a
            href="#contact"
            className="flex items-center gap-2 px-8 py-4 rounded-full font-medium text-white transition-all duration-400 hover:scale-105 glass border border-white/30"
          >
            💬 Free Consultation
          </a>
        </motion.div>

        {/* Stats */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 2.5 }}
          className="mt-16 flex flex-wrap justify-center gap-10"
        >
          {[
            { value: "12,000+", label: "Happy Travelers" },
            { value: "250+", label: "Tours Completed" },
            { value: "4.9★", label: "Average Rating" },
            { value: "10 Yrs", label: "Expert Experience" },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.5, delay: 2.6 + i * 0.1 }}
              className="text-center"
            >
              <div className="text-2xl font-display font-bold text-white"
                style={{ textShadow: "0 0 20px hsla(40,90%,58%,0.4)" }}>
                {stat.value}
              </div>
              <div className="text-xs tracking-widest uppercase text-white/50 mt-1">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        animate={{ y: [0, 12, 0], opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 text-white/60 z-20 flex flex-col items-center gap-1"
      >
        <span className="text-[10px] tracking-[0.3em] uppercase">Scroll</span>
        <ChevronDown size={20} />
      </motion.div>
    </section>
  );
}
