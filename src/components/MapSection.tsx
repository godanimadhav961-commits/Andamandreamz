import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Anchor, Camera, TreePalm, Flame, Waves, Landmark, Shell, Mountain } from "lucide-react";
import andamanMap from "@/assets/andaman-map.png";

interface Island {
  name: string;
  x: number;
  y: number;
  desc: string;
  tag: string;
  tagline: string;
  highlights: string[];
  image: string;
  Icon: typeof Anchor;
  accentColor: string;
  slug: string;
}

const islands: Island[] = [
  {
    name: "Port Blair",
    x: 47,
    y: 66,
    desc: "The capital gateway — your arrival point to paradise. Home to the historic Cellular Jail and vibrant Ross Island.",
    tag: "Capital City",
    tagline: "Gateway to Paradise",
    highlights: ["Cellular Jail", "Ross Island", "Aberdeen Bazaar"],
    image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=600&q=80",
    Icon: Landmark,
    accentColor: "hsl(40, 90%, 58%)",
    slug: "port-blair",
  },
  {
    name: "Havelock Island",
    x: 57,
    y: 54,
    desc: "Home to Radhanagar Beach — Asia's most stunning beach. World-class diving & snorkelling in crystal-clear waters.",
    tag: "Most Popular",
    tagline: "Asia's Finest Beach",
    highlights: ["Radhanagar Beach", "Elephant Beach", "Scuba Diving"],
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=80",
    Icon: Waves,
    accentColor: "hsl(186, 62%, 52%)",
    slug: "havelock",
  },
  {
    name: "Neil Island",
    x: 56,
    y: 60,
    desc: "Untouched coral gardens and barefoot island bliss. Nature Bridge, pristine beaches and the calmest waters.",
    tag: "Hidden Gem",
    tagline: "The Quiet Paradise",
    highlights: ["Natural Bridge", "Bharatpur Beach", "Coral Snorkelling"],
    image: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=600&q=80",
    Icon: Shell,
    accentColor: "hsl(142, 60%, 45%)",
    slug: "neil",
  },
  {
    name: "Ross Island",
    x: 50,
    y: 69,
    desc: "Haunting British colonial ruins amid roaming deer and peacocks — a living history museum in the tropics.",
    tag: "Historical",
    tagline: "Colonial Heritage",
    highlights: ["Colonial Ruins", "Deer & Peacocks", "Sunset Views"],
    image: "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600&q=80",
    Icon: Camera,
    accentColor: "hsl(14, 85%, 62%)",
    slug: "ross-island",
  },
  {
    name: "Jolly Buoy",
    x: 38,
    y: 71,
    desc: "A pristine no-plastic marine sanctuary. The clearest snorkelling waters in all of Andaman.",
    tag: "Eco Zone",
    tagline: "Coral Sanctuary",
    highlights: ["No-Plastic Zone", "Coral Reef", "Marine Wildlife"],
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=600&q=80",
    Icon: TreePalm,
    accentColor: "hsl(160, 60%, 40%)",
    slug: "jolly-buoy",
  },
  {
    name: "Ross & Smith Islands",
    x: 51,
    y: 11,
    desc: "Twin islands connected by a natural sandbar that appears at low tide — one of the world's most unique formations.",
    tag: "Unique",
    tagline: "The Twin Islands",
    highlights: ["Natural Sandbar", "Twin Beach", "Remote Location"],
    image: "https://images.unsplash.com/photo-1518684079-3c830dcef090?w=600&q=80",
    Icon: Anchor,
    accentColor: "hsl(200, 70%, 55%)",
    slug: "ross-smith",
  },
  {
    name: "Long Island",
    x: 54,
    y: 41,
    desc: "Remote island with serene beaches and hidden trekking trails. Pure off-the-beaten-path Andaman bliss.",
    tag: "Off-Beat",
    tagline: "Remote Wilderness",
    highlights: ["La Vida Beach", "Jungle Trekking", "Deserted Shores"],
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=80",
    Icon: Mountain,
    accentColor: "hsl(80, 50%, 45%)",
    slug: "long-island",
  },
  {
    name: "Barren Island",
    x: 81,
    y: 50,
    desc: "South Asia's only active volcano — a dramatic, primordial spectacle witnessed by sea.",
    tag: "Volcanic",
    tagline: "Active Volcano",
    highlights: ["Active Volcano", "Lava Fields", "Sea Cruise"],
    image: "https://images.unsplash.com/photo-1564865878688-9a244444042a?w=600&q=80",
    Icon: Flame,
    accentColor: "hsl(0, 80%, 55%)",
    slug: "barren",
  },
];

const boatRoutes = [
  { from: { x: 47, y: 66 }, to: { x: 57, y: 54 } },
  { from: { x: 57, y: 54 }, to: { x: 56, y: 60 } },
  { from: { x: 47, y: 66 }, to: { x: 50, y: 69 } },
  { from: { x: 47, y: 66 }, to: { x: 38, y: 71 } },
  { from: { x: 57, y: 54 }, to: { x: 81, y: 50 } },
  { from: { x: 54, y: 41 }, to: { x: 57, y: 54 } },
];

export default function MapSection() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [selected, setSelected] = useState<number | null>(null);
  const [showRoutes, setShowRoutes] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const activeIdx = hovered ?? selected;
  const active = activeIdx != null ? islands[activeIdx] : null;

  const handleExplore = useCallback((slug: string) => {
    navigate(`/dream-trip?island=${slug}`);
  }, [navigate]);

  const handlePinClick = useCallback((i: number) => {
    setSelected((prev) => prev === i ? null : i);
  }, []);

  // Determine popup direction so it doesn't go off-screen
  const getPopupStyle = (island: Island): React.CSSProperties => {
    const flipLeft = island.x > 70;
    const flipDown = island.y < 20;
    return {
      bottom: flipDown ? "auto" : "calc(100% + 14px)",
      top: flipDown ? "calc(100% + 14px)" : "auto",
      left: flipLeft ? "auto" : "50%",
      right: flipLeft ? "50%" : "auto",
      transform: flipLeft ? "translateX(40%)" : "translateX(-50%)",
    };
  };

  return (
    <section
      id="destinations"
      className="py-16 md:py-24 relative overflow-hidden"
      style={{ background: "hsl(var(--ocean-deep))" }}
    >
      {/* Dot texture */}
      <div
        className="absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: "radial-gradient(circle at 2px 2px, hsl(var(--ocean-light)) 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Ambient particles */}
      {[...Array(16)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: i % 3 === 0 ? 3 : 2,
            height: i % 3 === 0 ? 3 : 2,
            left: `${(i * 17 + 5) % 95}%`,
            top: `${(i * 23 + 8) % 90}%`,
            background: i % 2 === 0 ? "hsla(var(--gold), 0.45)" : "hsla(var(--ocean-light), 0.35)",
          }}
          animate={{ y: [0, -16, 0], opacity: [0.3, 0.7, 0.3], scale: [1, 1.3, 1] }}
          transition={{ duration: 3.5 + (i % 4), repeat: Infinity, delay: i * 0.3, ease: "easeInOut" }}
        />
      ))}

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">

        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-10 md:mb-14"
        >
          <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: "hsl(var(--gold))" }}>
            🗺️ Interactive Map
          </span>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-bold text-white mt-3 mb-4">
            Explore the Andaman Islands
          </h2>
          <p className="text-white/55 max-w-md mx-auto text-base md:text-lg font-light">
            Hover over any island pin to discover its hidden paradise.
          </p>
        </motion.div>

        {/* Layout: Map + Info Panel side by side on desktop */}
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_340px] gap-6 xl:gap-8 items-start">

          {/* ── Map Container ── */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="relative rounded-2xl md:rounded-3xl overflow-hidden"
            style={{
              border: "1px solid hsla(186, 62%, 52%, 0.25)",
              boxShadow: "0 30px 80px -10px hsla(200, 80%, 8%, 0.8), 0 0 0 1px hsla(186, 62%, 52%, 0.08), inset 0 1px 0 hsla(0,0%,100%,0.04)",
            }}
            onMouseEnter={() => setShowRoutes(true)}
            onMouseLeave={() => { setShowRoutes(false); setHovered(null); }}
          >
            {/* Gradient overlays */}
            <div
              className="absolute inset-0 z-10 pointer-events-none"
              style={{ background: "linear-gradient(180deg, hsla(200,80%,8%,0.3) 0%, hsla(200,80%,8%,0.05) 25%, hsla(200,80%,8%,0.05) 75%, hsla(200,80%,8%,0.4) 100%)" }}
            />
            <div
              className="absolute inset-0 z-10 pointer-events-none"
              style={{ background: "linear-gradient(90deg, hsla(200,80%,8%,0.35) 0%, transparent 12%, transparent 88%, hsla(200,80%,8%,0.35) 100%)" }}
            />

            {/* Map image */}
            <div ref={mapRef} className="relative w-full" style={{ paddingBottom: `${(767 / 994) * 100}%` }}>
              <img
                src={andamanMap}
                alt="Andaman Islands Map"
                className="absolute inset-0 w-full h-full select-none"
                style={{ objectFit: "fill" }}
                draggable={false}
              />

              {/* SVG: Sea routes + animated ferries */}
              <svg
                className="absolute inset-0 w-full h-full z-20 pointer-events-none"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                <defs>
                  <filter id="routeGlow" x="-20%" y="-20%" width="140%" height="140%">
                    <feGaussianBlur stdDeviation="0.35" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {boatRoutes.map((route, i) => (
                  <motion.line
                    key={i}
                    x1={route.from.x} y1={route.from.y}
                    x2={route.to.x} y2={route.to.y}
                    stroke="hsla(40, 90%, 65%, 0.5)"
                    strokeWidth="0.3"
                    strokeDasharray="1 1.6"
                    filter="url(#routeGlow)"
                    initial={{ pathLength: 0, opacity: 0 }}
                    animate={{ pathLength: showRoutes ? 1 : 0, opacity: showRoutes ? 1 : 0 }}
                    transition={{ duration: 0.7, delay: i * 0.08, ease: "easeInOut" }}
                  />
                ))}

                {showRoutes && boatRoutes.map((route, i) => (
                  <motion.circle
                    key={`ferry-${i}`}
                    r="0.65"
                    fill="hsl(var(--gold))"
                    filter="url(#routeGlow)"
                    initial={{ cx: route.from.x, cy: route.from.y, opacity: 0 }}
                    animate={{
                      cx: [route.from.x, route.to.x, route.from.x],
                      cy: [route.from.y, route.to.y, route.from.y],
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 4,
                      delay: i * 0.5 + 0.3,
                      repeat: Infinity,
                      repeatDelay: 0.5,
                      ease: "easeInOut",
                    }}
                  />
                ))}
              </svg>

              {/* Island Pins */}
              {islands.map((island, i) => {
                const isActive = hovered === i || selected === i;
                return (
                  <div
                    key={island.name}
                    className="absolute z-30"
                    style={{
                      left: `${island.x}%`,
                      top: `${island.y}%`,
                      transform: "translate(-50%, -100%)",
                    }}
                    onMouseEnter={() => setHovered(i)}
                    onMouseLeave={() => setHovered(null)}
                    onClick={() => handlePinClick(i)}
                  >
                    {/* Ripple rings */}
                    {isActive && [1, 2].map((ring) => (
                      <motion.div
                        key={ring}
                        className="absolute rounded-full border"
                        style={{
                          borderColor: island.accentColor,
                          width: 10 + ring * 12,
                          height: 10 + ring * 12,
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                          opacity: 0.4,
                        }}
                        animate={{ scale: [0.6, 1.8], opacity: [0.5, 0] }}
                        transition={{ duration: 1.5, delay: ring * 0.4, repeat: Infinity, ease: "easeOut" }}
                      />
                    ))}
                    {!isActive && (
                      <motion.div
                        className="absolute rounded-full border"
                        style={{
                          borderColor: "hsla(40, 90%, 65%, 0.3)",
                          width: 22,
                          height: 22,
                          top: "50%",
                          left: "50%",
                          transform: "translate(-50%, -50%)",
                        }}
                        animate={{ scale: [0.8, 1.4, 0.8], opacity: [0.4, 0, 0.4] }}
                        transition={{ duration: 2.8, repeat: Infinity, delay: i * 0.35, ease: "easeInOut" }}
                      />
                    )}

                    {/* Pin body */}
                    <motion.div
                      animate={{ y: isActive ? -2 : [0, -3, 0] }}
                      transition={isActive
                        ? { duration: 0.2 }
                        : { duration: 3, repeat: Infinity, delay: i * 0.4, ease: "easeInOut" }
                      }
                      className="relative cursor-pointer"
                    >
                      {/* Needle */}
                      <div
                        className="absolute left-1/2 -translate-x-1/2 w-0.5 h-3.5 rounded-b-full"
                        style={{ bottom: "-14px", background: `linear-gradient(180deg, ${island.accentColor}, transparent)` }}
                      />
                      {/* Head */}
                      <motion.div
                        whileHover={{ scale: 1.5 }}
                        whileTap={{ scale: 1.3 }}
                        className="w-5 h-5 rounded-full flex items-center justify-center relative"
                        style={{
                          background: isActive
                            ? `radial-gradient(circle at 35% 35%, ${island.accentColor}, ${island.accentColor}cc)`
                            : "radial-gradient(circle at 35% 35%, hsl(44,95%,75%), hsl(40,90%,50%))",
                          boxShadow: isActive
                            ? `0 0 14px ${island.accentColor}, 0 0 28px ${island.accentColor}66`
                            : "0 0 10px hsla(40,90%,58%,0.8), 0 0 20px hsla(40,90%,58%,0.4)",
                          transition: "background 0.25s, box-shadow 0.25s",
                        }}
                      >
                        <div className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full bg-white/60" />
                      </motion.div>
                    </motion.div>

                    {/* ── Beautiful Hover Popup Card ── */}
                    <AnimatePresence>
                      {(hovered === i) && (
                        <motion.div
                          initial={{ opacity: 0, y: 10, scale: 0.9 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: 6, scale: 0.92 }}
                          transition={{ duration: 0.22, ease: "easeOut" }}
                          className="absolute z-50 w-64 sm:w-72"
                          style={getPopupStyle(island)}
                          onMouseEnter={() => setHovered(i)}
                          onMouseLeave={() => setHovered(null)}
                        >
                          <div
                            className="rounded-2xl overflow-hidden"
                            style={{
                              background: "hsla(204, 70%, 6%, 0.96)",
                              border: `1px solid ${island.accentColor}44`,
                              backdropFilter: "blur(24px)",
                              WebkitBackdropFilter: "blur(24px)",
                              boxShadow: `0 20px 60px hsla(200,80%,4%,0.8), 0 0 0 1px ${island.accentColor}22, 0 0 30px ${island.accentColor}18`,
                            }}
                          >
                            {/* Island image */}
                            <div className="relative h-32 overflow-hidden">
                              <img
                                src={island.image}
                                alt={island.name}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                              <div
                                className="absolute inset-0"
                                style={{ background: `linear-gradient(180deg, transparent 30%, hsla(204,70%,6%,0.95) 100%)` }}
                              />
                              {/* Tag badge */}
                              <div
                                className="absolute top-3 left-3 text-[9px] tracking-[0.22em] uppercase font-bold px-2.5 py-1 rounded-full"
                                style={{
                                  color: island.accentColor,
                                  background: `${island.accentColor}1a`,
                                  border: `1px solid ${island.accentColor}44`,
                                  backdropFilter: "blur(8px)",
                                }}
                              >
                                ✦ {island.tag}
                              </div>
                            </div>

                            {/* Content */}
                            <div className="px-4 pb-4 -mt-2">
                              {/* Title block */}
                              <div className="mb-1.5">
                                <p className="text-[10px] uppercase tracking-[0.25em] font-medium mb-0.5" style={{ color: `${island.accentColor}cc` }}>
                                  Explore the Andaman · {island.tag}
                                </p>
                                <h3 className="font-display font-bold text-white text-base leading-tight">
                                  {island.name}
                                </h3>
                                <p className="text-[10px] font-medium mt-0.5" style={{ color: island.accentColor }}>
                                  {island.tagline}
                                </p>
                              </div>

                              {/* Description */}
                              <p className="text-white/55 text-[11px] leading-relaxed mb-3">
                                {island.desc}
                              </p>

                              {/* Highlights */}
                              <div className="flex flex-wrap gap-1.5 mb-3.5">
                                {island.highlights.map((h) => (
                                  <span
                                    key={h}
                                    className="text-[9px] px-2 py-0.5 rounded-full font-medium"
                                    style={{
                                      color: island.accentColor,
                                      background: `${island.accentColor}18`,
                                      border: `1px solid ${island.accentColor}30`,
                                    }}
                                  >
                                    {h}
                                  </span>
                                ))}
                              </div>

                              {/* CTA */}
                              <button
                                onClick={(e) => { e.stopPropagation(); handleExplore(island.slug); }}
                                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold tracking-wide text-white transition-all duration-300 hover:brightness-110 active:scale-95 group"
                                style={{
                                  background: `linear-gradient(135deg, ${island.accentColor}, ${island.accentColor}bb)`,
                                  boxShadow: `0 4px 16px ${island.accentColor}44`,
                                }}
                              >
                                ✦ Explore Island
                                <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
                              </button>
                            </div>
                          </div>

                          {/* Caret arrow — only when popup is above pin */}
                          {island.y >= 20 && (
                            <div
                              className="w-3 h-3 mx-auto rotate-45 -mt-1.5"
                              style={{
                                background: "hsla(204, 70%, 6%, 0.96)",
                                borderRight: `1px solid ${island.accentColor}44`,
                                borderBottom: `1px solid ${island.accentColor}44`,
                              }}
                            />
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}

              {/* Compass */}
              <div className="absolute top-3 right-4 z-30 text-center">
                <motion.div
                  animate={{ rotate: [0, 4, -4, 0] }}
                  transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
                  className="font-display text-xs"
                  style={{ color: "hsla(40,90%,65%,0.65)" }}
                >
                  <div className="text-lg mb-0.5">✦</div>
                  <div className="text-[9px] tracking-widest">N</div>
                </motion.div>
              </div>

              {/* Scale bar */}
              <div className="absolute bottom-3 left-4 z-30 flex items-center gap-2">
                <div className="w-14 h-0.5 rounded-full" style={{ background: "linear-gradient(90deg, hsla(186,62%,52%,0.7), hsla(40,90%,58%,0.7))" }} />
                <span className="text-[9px] tracking-wider" style={{ color: "hsla(0,0%,100%,0.4)" }}>~150 km</span>
              </div>

              {/* Hover hint */}
              <motion.div
                className="absolute bottom-3 right-4 z-30 text-[9px] tracking-wide"
                style={{ color: "hsla(0,0%,100%,0.3)" }}
                animate={{ opacity: showRoutes ? 0 : 1 }}
              >
                Hover for sea routes ✦
              </motion.div>
            </div>
          </motion.div>

          {/* ── Side Info Panel (desktop xl+) ── */}
          <div className="hidden xl:flex flex-col gap-4">
            <AnimatePresence mode="wait">
              {active ? (
                <motion.div
                  key={active.name}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -10 }}
                  transition={{ duration: 0.28 }}
                  className="rounded-2xl overflow-hidden"
                  style={{
                    border: `1px solid ${active.accentColor}40`,
                    boxShadow: `0 12px 40px hsla(200,80%,4%,0.6), 0 0 20px ${active.accentColor}15`,
                    background: "hsla(204, 70%, 6%, 0.85)",
                    backdropFilter: "blur(20px)",
                  }}
                >
                  {/* Hero image */}
                  <div className="relative h-48 overflow-hidden">
                    <img src={active.image} alt={active.name} className="w-full h-full object-cover" />
                    <div className="absolute inset-0" style={{ background: `linear-gradient(180deg, transparent 40%, hsla(204,70%,6%,0.98) 100%)` }} />
                    <div className="absolute top-3 left-3">
                      <span
                        className="text-[10px] tracking-[0.22em] uppercase font-bold px-2.5 py-1 rounded-full"
                        style={{
                          color: active.accentColor,
                          background: `${active.accentColor}20`,
                          border: `1px solid ${active.accentColor}50`,
                          backdropFilter: "blur(8px)",
                        }}
                      >
                        ✦ {active.tag}
                      </span>
                    </div>
                  </div>

                  <div className="px-5 pb-5 -mt-2">
                    <p className="text-[10px] uppercase tracking-[0.25em] mb-1 font-medium" style={{ color: `${active.accentColor}cc` }}>
                      Explore the Andaman · {active.tag}
                    </p>
                    <h3 className="font-display font-bold text-white text-xl leading-tight mb-1">
                      {active.name}
                    </h3>
                    <p className="text-sm font-medium mb-3" style={{ color: active.accentColor }}>
                      {active.tagline}
                    </p>
                    <p className="text-white/55 text-xs leading-relaxed mb-4">
                      {active.desc}
                    </p>

                    {/* Highlights */}
                    <div className="flex flex-col gap-1.5 mb-5">
                      {active.highlights.map((h) => (
                        <div key={h} className="flex items-center gap-2 text-xs">
                          <div className="w-1 h-1 rounded-full flex-shrink-0" style={{ background: active.accentColor }} />
                          <span className="text-white/60">{h}</span>
                        </div>
                      ))}
                    </div>

                    <button
                      onClick={() => handleExplore(active.slug)}
                      className="w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-bold text-white transition-all duration-300 hover:brightness-110 active:scale-95 group"
                      style={{
                        background: `linear-gradient(135deg, ${active.accentColor}, ${active.accentColor}bb)`,
                        boxShadow: `0 6px 24px ${active.accentColor}50`,
                      }}
                    >
                      ✦ Explore Island
                      <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="placeholder"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl p-6 text-center"
                  style={{
                    border: "1px solid hsla(186,62%,52%,0.12)",
                    background: "hsla(204,70%,6%,0.5)",
                    backdropFilter: "blur(20px)",
                  }}
                >
                  <motion.div
                    animate={{ y: [0, -6, 0], scale: [1, 1.05, 1] }}
                    transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                    className="text-4xl mb-4"
                  >
                    🗺️
                  </motion.div>
                  <p className="text-white/40 text-sm font-medium mb-1">
                    Hover over any island pin
                  </p>
                  <p className="text-white/25 text-xs">
                    to explore its paradise
                  </p>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Island list chips */}
            <div className="flex flex-col gap-1.5">
              {islands.map((island, i) => (
                <motion.button
                  key={island.name}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                  onMouseEnter={() => setHovered(i)}
                  onMouseLeave={() => setHovered(null)}
                  onClick={() => handlePinClick(i)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-left transition-all duration-200 border"
                  style={{
                    background: activeIdx === i ? `${island.accentColor}18` : "hsla(186,62%,52%,0.04)",
                    borderColor: activeIdx === i ? `${island.accentColor}50` : "hsla(186,62%,52%,0.12)",
                  }}
                >
                  <div
                    className="w-2 h-2 rounded-full flex-shrink-0"
                    style={{ background: activeIdx === i ? island.accentColor : "hsla(186,62%,52%,0.3)" }}
                  />
                  <span
                    className="text-xs font-medium flex-1"
                    style={{ color: activeIdx === i ? "white" : "hsla(0,0%,100%,0.45)" }}
                  >
                    {island.name}
                  </span>
                  <span
                    className="text-[9px] tracking-wide"
                    style={{ color: activeIdx === i ? island.accentColor : "hsla(0,0%,100%,0.2)" }}
                  >
                    {island.tag}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>
        </div>

        {/* ── Mobile Island Chips (below map) ── */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-wrap justify-center gap-2 mt-6 xl:hidden"
        >
          {islands.map((island, i) => (
            <motion.button
              key={island.name}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.96 }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              onClick={() => handlePinClick(i)}
              className="px-3.5 py-1.5 rounded-full text-xs font-medium transition-all duration-300 border"
              style={{
                background: activeIdx === i ? `${island.accentColor}25` : "hsla(186,62%,52%,0.07)",
                borderColor: activeIdx === i ? `${island.accentColor}70` : "hsla(186,62%,52%,0.18)",
                color: activeIdx === i ? "white" : "hsla(0,0%,100%,0.5)",
                boxShadow: activeIdx === i ? `0 0 14px ${island.accentColor}30` : "none",
              }}
            >
              {island.name}
            </motion.button>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
