import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import andamanMap from "@/assets/andaman-map.png";

const islands = [
  {
    name: "Port Blair",
    x: 47,
    y: 66,
    desc: "The capital gateway — your arrival point to paradise. Home to the historic Cellular Jail.",
    tag: "Capital",
    color: "hsl(var(--gold))",
  },
  {
    name: "Havelock Island",
    x: 57,
    y: 54,
    desc: "Home to Radhanagar Beach — Asia's most stunning beach. World-class diving & snorkelling.",
    tag: "Most Popular",
    color: "hsl(var(--gold))",
  },
  {
    name: "Neil Island",
    x: 56,
    y: 60,
    desc: "Untouched coral gardens and laid-back island vibes. Perfect for a serene escape.",
    tag: "Hidden Gem",
    color: "hsl(var(--gold))",
  },
  {
    name: "Ross Island",
    x: 50,
    y: 69,
    desc: "Haunting British colonial ruins amid deer and peacocks. A living history museum.",
    tag: "Historical",
    color: "hsl(var(--gold))",
  },
  {
    name: "Jolly Buoy",
    x: 38,
    y: 71,
    desc: "A pristine marine sanctuary — no plastic, only wonder. Snorkelling paradise.",
    tag: "Eco Zone",
    color: "hsl(var(--gold))",
  },
  {
    name: "Ross & Smith Islands",
    x: 51,
    y: 11,
    desc: "Twin islands connected by a natural sandbar. Truly one of a kind in the world.",
    tag: "Unique",
    color: "hsl(var(--gold))",
  },
  {
    name: "Long Island",
    x: 54,
    y: 41,
    desc: "Remote island with serene beaches and hidden trekking trails. Off-the-beaten-path bliss.",
    tag: "Off-Beat",
    color: "hsl(var(--gold))",
  },
  {
    name: "Barren Island",
    x: 81,
    y: 50,
    desc: "South Asia's only active volcano — breathtaking and dramatic by sea.",
    tag: "Volcanic",
    color: "hsl(var(--gold))",
  },
];

// Boat route paths connecting key islands
const boatRoutes = [
  { from: { x: 47, y: 66 }, to: { x: 57, y: 54 }, label: "Port Blair → Havelock" },
  { from: { x: 57, y: 54 }, to: { x: 56, y: 60 }, label: "Havelock → Neil" },
  { from: { x: 47, y: 66 }, to: { x: 50, y: 69 }, label: "Port Blair → Ross" },
  { from: { x: 47, y: 66 }, to: { x: 38, y: 71 }, label: "Port Blair → Jolly Buoy" },
  { from: { x: 57, y: 54 }, to: { x: 81, y: 50 }, label: "Havelock → Barren" },
  { from: { x: 54, y: 41 }, to: { x: 57, y: 54 }, label: "Long → Havelock" },
];

export default function MapSection() {
  const [hovered, setHovered] = useState<number | null>(null);
  const [showRoutes, setShowRoutes] = useState(false);
  const mapRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleExplore = (name: string) => {
    const slug = name.toLowerCase().split(" ")[0];
    navigate(`/dream-trip?island=${slug}`);
  };

  return (
    <section
      className="py-24 relative overflow-hidden"
      style={{ background: "hsl(var(--ocean-deep))" }}
    >
      {/* Subtle dot texture */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            "radial-gradient(circle at 2px 2px, hsl(var(--ocean-light)) 1px, transparent 0)",
          backgroundSize: "28px 28px",
        }}
      />

      {/* Floating particles */}
      {[...Array(18)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full pointer-events-none"
          style={{
            width: i % 3 === 0 ? 3 : 2,
            height: i % 3 === 0 ? 3 : 2,
            left: `${(i * 17 + 5) % 95}%`,
            top: `${(i * 23 + 8) % 90}%`,
            background:
              i % 2 === 0
                ? "hsla(var(--gold), 0.5)"
                : "hsla(var(--ocean-light), 0.4)",
          }}
          animate={{
            y: [0, -18, 0],
            opacity: [0.3, 0.8, 0.3],
            scale: [1, 1.4, 1],
          }}
          transition={{
            duration: 3 + (i % 4),
            repeat: Infinity,
            delay: i * 0.25,
            ease: "easeInOut",
          }}
        />
      ))}

      <div className="max-w-7xl mx-auto px-6 relative z-10">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-12"
        >
          <span
            className="text-xs tracking-[0.3em] uppercase font-medium"
            style={{ color: "hsl(var(--gold))" }}
          >
            🗺️ Interactive Map
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mt-3 mb-4">
            Explore the Andaman Islands
          </h2>
          <p className="text-white/60 max-w-lg mx-auto text-lg font-light">
            Click on an island to discover its hidden paradise.
          </p>
        </motion.div>

        {/* Map Container */}
        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: "easeOut" }}
          className="relative rounded-3xl overflow-hidden"
          style={{
            border: "1px solid hsla(186, 62%, 52%, 0.3)",
            boxShadow:
              "0 30px 80px -10px hsla(200, 80%, 8%, 0.7), 0 0 0 1px hsla(186, 62%, 52%, 0.1), inset 0 1px 0 hsla(0,0%,100%,0.05)",
          }}
          onMouseEnter={() => setShowRoutes(true)}
          onMouseLeave={() => setShowRoutes(false)}
        >
          {/* Deep ocean gradient overlay on top of map */}
          <div
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background:
                "linear-gradient(180deg, hsla(200,80%,8%,0.35) 0%, hsla(200,80%,8%,0.1) 30%, hsla(200,80%,8%,0.1) 70%, hsla(200,80%,8%,0.45) 100%)",
            }}
          />
          {/* Left/right vignette */}
          <div
            className="absolute inset-0 z-10 pointer-events-none"
            style={{
              background:
                "linear-gradient(90deg, hsla(200,80%,8%,0.4) 0%, transparent 15%, transparent 85%, hsla(200,80%,8%,0.4) 100%)",
            }}
          />

          {/* Map image — padding-bottom matches the intrinsic aspect ratio (767/994) so pin % coordinates map 1:1 to the image at every viewport size */}
          <div ref={mapRef} className="relative w-full" style={{ paddingBottom: `${(767 / 994) * 100}%` }}>
            <img
              src={andamanMap}
              alt="Andaman Islands Map"
              className="absolute inset-0 w-full h-full"
              style={{ objectFit: "fill" }}
              draggable={false}
            />

            {/* SVG overlay for boat routes */}
            <svg
              className="absolute inset-0 w-full h-full z-20 pointer-events-none"
              viewBox="0 0 100 100"
              preserveAspectRatio="none"
            >
              <defs>
                <filter id="routeGlow">
                  <feGaussianBlur stdDeviation="0.4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {boatRoutes.map((route, i) => (
                <motion.line
                  key={i}
                  x1={route.from.x}
                  y1={route.from.y}
                  x2={route.to.x}
                  y2={route.to.y}
                  stroke="hsla(40, 90%, 65%, 0.55)"
                  strokeWidth="0.35"
                  strokeDasharray="1.2 1.5"
                  filter="url(#routeGlow)"
                  initial={{ pathLength: 0, opacity: 0 }}
                  animate={{
                    pathLength: showRoutes ? 1 : 0,
                    opacity: showRoutes ? 1 : 0,
                  }}
                  transition={{ duration: 0.8, delay: i * 0.1, ease: "easeInOut" }}
                />
              ))}
              {/* Animated boat dot on routes when hovered */}
              {showRoutes &&
                boatRoutes.map((route, i) => (
                  <motion.circle
                    key={`boat-${i}`}
                    r="0.7"
                    fill="hsl(var(--gold))"
                    filter="url(#routeGlow)"
                    initial={{
                      cx: route.from.x,
                      cy: route.from.y,
                      opacity: 0,
                    }}
                    animate={{
                      cx: [route.from.x, route.to.x],
                      cy: [route.from.y, route.to.y],
                      opacity: [0, 1, 1, 0],
                    }}
                    transition={{
                      duration: 3,
                      delay: i * 0.4 + 0.5,
                      repeat: Infinity,
                      repeatDelay: 1,
                      ease: "easeInOut",
                    }}
                  />
                ))}
            </svg>

            {/* Island Pins */}
            {islands.map((island, i) => (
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
              >
                {/* Ripple rings */}
                {[1, 2, 3].map((ring) => (
                  <motion.div
                    key={ring}
                    className="absolute rounded-full border"
                    style={{
                      borderColor: "hsla(40, 90%, 65%, 0.5)",
                      width: 8 + ring * 10,
                      height: 8 + ring * 10,
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                    }}
                    animate={{
                      scale: [0.5, 1.5, 0.5],
                      opacity: [0.6, 0, 0.6],
                    }}
                    transition={{
                      duration: 2.5,
                      repeat: Infinity,
                      delay: ring * 0.5 + i * 0.2,
                      ease: "easeInOut",
                    }}
                  />
                ))}

                {/* Pin body */}
                <motion.div
                  animate={{ y: [0, -4, 0] }}
                  transition={{
                    duration: 2.5,
                    repeat: Infinity,
                    delay: i * 0.3,
                    ease: "easeInOut",
                  }}
                  className="relative cursor-pointer"
                >
                  {/* Pin needle */}
                  <div
                    className="absolute left-1/2 -translate-x-1/2 w-0.5 h-3"
                    style={{
                      bottom: "-12px",
                      background:
                        "linear-gradient(180deg, hsl(var(--gold)), transparent)",
                    }}
                  />
                  {/* Pin head */}
                  <motion.div
                    whileHover={{ scale: 1.4 }}
                    className="w-4 h-4 rounded-full relative"
                    style={{
                      background:
                        "radial-gradient(circle at 35% 35%, hsl(44,95%,75%), hsl(40,90%,50%))",
                      boxShadow:
                        "0 0 10px hsla(40,90%,58%,0.9), 0 0 25px hsla(40,90%,58%,0.5), 0 2px 8px hsla(0,0%,0%,0.4)",
                    }}
                  >
                    {/* Inner glint */}
                    <div
                      className="absolute top-1 left-1 w-1.5 h-1.5 rounded-full"
                      style={{ background: "hsla(0,0%,100%,0.6)" }}
                    />
                  </motion.div>
                </motion.div>

                {/* Tooltip */}
                <AnimatePresence>
                  {hovered === i && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.92 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.92 }}
                      transition={{ duration: 0.2 }}
                      className="absolute z-50 w-52"
                      style={{
                        bottom: "calc(100% + 6px)",
                        left: "50%",
                        transform: "translateX(-50%)",
                      }}
                    >
                      <div
                        className="rounded-2xl p-4 text-left"
                        style={{
                          background: "hsla(200, 80%, 7%, 0.88)",
                          border: "1px solid hsla(186, 62%, 52%, 0.45)",
                          backdropFilter: "blur(20px)",
                          WebkitBackdropFilter: "blur(20px)",
                          boxShadow:
                            "0 16px 40px hsla(200,80%,8%,0.6), 0 0 0 1px hsla(186,62%,52%,0.15)",
                        }}
                      >
                        <div
                          className="text-[9px] tracking-[0.25em] uppercase font-semibold mb-1.5 px-2 py-0.5 rounded-full inline-block"
                          style={{
                            color: "hsl(var(--gold))",
                            background: "hsla(40,90%,58%,0.12)",
                            border: "1px solid hsla(40,90%,58%,0.25)",
                          }}
                        >
                          {island.tag}
                        </div>
                        <div className="text-white font-display font-bold text-sm mb-1.5 mt-1">
                          {island.name}
                        </div>
                        <p className="text-white/55 text-xs leading-relaxed mb-3">
                          {island.desc}
                        </p>
                        <button
                          onClick={(e) => { e.stopPropagation(); handleExplore(island.name); }}
                          className="w-full text-center py-1.5 rounded-lg text-xs font-semibold tracking-wide cursor-pointer hover:brightness-110 active:scale-95 transition-all"
                          style={{
                            background:
                              "linear-gradient(135deg, hsl(var(--ocean-teal)), hsl(var(--ocean-mid)))",
                            color: "white",
                          }}
                        >
                          ✦ Explore Island
                        </button>
                      </div>
                      {/* Arrow */}
                      <div
                        className="w-3 h-3 mx-auto rotate-45 -mt-1.5"
                        style={{
                          background: "hsla(200, 80%, 7%, 0.88)",
                          borderRight: "1px solid hsla(186, 62%, 52%, 0.45)",
                          borderBottom: "1px solid hsla(186, 62%, 52%, 0.45)",
                        }}
                      />
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            ))}

            {/* Compass rose */}
            <div className="absolute top-4 right-5 z-30 text-center">
              <motion.div
                animate={{ rotate: [0, 5, -5, 0] }}
                transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
                className="font-display text-xs"
                style={{ color: "hsla(40,90%,65%,0.7)" }}
              >
                <div className="text-xl mb-0.5">✦</div>
                <div className="text-[10px] tracking-widest">N</div>
              </motion.div>
            </div>

            {/* Scale bar */}
            <div className="absolute bottom-4 left-5 z-30 flex items-center gap-2">
              <div
                className="w-14 h-0.5 rounded-full"
                style={{
                  background:
                    "linear-gradient(90deg, hsla(186,62%,52%,0.8), hsla(40,90%,58%,0.8))",
                }}
              />
              <span
                className="text-[10px] tracking-wider"
                style={{ color: "hsla(0,0%,100%,0.45)" }}
              >
                ~150 km
              </span>
            </div>

            {/* Hover hint */}
            <motion.div
              className="absolute bottom-4 right-5 z-30 text-[10px] tracking-wide"
              style={{ color: "hsla(0,0%,100%,0.35)" }}
              animate={{ opacity: showRoutes ? 0 : 1 }}
            >
              Hover to reveal sea routes ✦
            </motion.div>
          </div>
        </motion.div>

        {/* Island chips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="flex flex-wrap justify-center gap-3 mt-8"
        >
          {islands.map((island, i) => (
            <motion.button
              key={island.name}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.97 }}
              onMouseEnter={() => setHovered(i)}
              onMouseLeave={() => setHovered(null)}
              className="px-4 py-1.5 rounded-full text-sm transition-all duration-300 border"
              style={{
                background:
                  hovered === i
                    ? "hsla(186, 62%, 42%, 0.3)"
                    : "hsla(186, 62%, 52%, 0.08)",
                borderColor:
                  hovered === i
                    ? "hsla(186, 62%, 52%, 0.7)"
                    : "hsla(186, 62%, 52%, 0.2)",
                color:
                  hovered === i
                    ? "hsl(var(--ocean-light))"
                    : "hsla(0,0%,100%,0.5)",
                boxShadow:
                  hovered === i
                    ? "0 0 16px hsla(186,62%,52%,0.25)"
                    : "none",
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
