import { motion, useScroll, useTransform } from "framer-motion";
import { useRef } from "react";

const experiences = [
  {
    icon: "🤿",
    title: "Scuba Diving",
    subtitle: "Dive into Another World",
    desc: "Plunge into vibrant coral gardens teeming with exotic marine life. PADI certified instructors guide you through Andaman's most breathtaking underwater ecosystems.",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=85",
    accent: "hsl(196, 72%, 32%)",
    accentLight: "hsl(196, 72%, 52%)",
    tags: ["PADI Certified", "10+ Dive Sites", "All Levels"],
  },
  {
    icon: "🚤",
    title: "Island Hopping",
    subtitle: "A New Paradise Every Hour",
    desc: "Cruise across turquoise waters by private yacht, discovering a new island paradise every hour. Each stop is more breathtaking than the last.",
    image: "https://images.unsplash.com/photo-1564689510742-4e9c7584181d?w=1200&q=85",
    accent: "hsl(14, 85%, 52%)",
    accentLight: "hsl(14, 85%, 68%)",
    tags: ["Private Yacht", "8 Islands", "Gourmet Lunch"],
  },
  {
    icon: "🌅",
    title: "Sunset Cruises",
    subtitle: "Golden Horizons, Perfect Moments",
    desc: "Sail into golden horizons that redefine romance. Champagne, fresh seafood, and Andaman sunsets that will stay with you forever.",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=85",
    accent: "hsl(40, 90%, 48%)",
    accentLight: "hsl(40, 90%, 68%)",
    tags: ["Champagne", "Live Music", "2 Hours"],
  },
  {
    icon: "🏖",
    title: "Private Beach Picnics",
    subtitle: "Your Island. Just for You.",
    desc: "A secluded stretch of pristine white sand, reserved exclusively for you — set up with luxury furnishings, fresh tropical fruits, and personal butler service.",
    image: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=1200&q=85",
    accent: "hsl(186, 62%, 35%)",
    accentLight: "hsl(186, 62%, 55%)",
    tags: ["Exclusive Beach", "Butler Service", "Gourmet Spread"],
  },
  {
    icon: "🐢",
    title: "Marine Life Tours",
    subtitle: "Witness the Ocean's Wonders",
    desc: "Snorkel with sea turtles, observe nesting patterns, and witness ocean magic up close with our marine biologist guides.",
    image: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=1200&q=85",
    accent: "hsl(200, 72%, 28%)",
    accentLight: "hsl(200, 72%, 48%)",
    tags: ["Marine Biologist", "Turtle Sightings", "Conservation"],
  },
];

export default function ExperiencesSection() {
  const containerRef = useRef<HTMLDivElement>(null);

  return (
    <section id="experiences" ref={containerRef} className="relative bg-background">
      {/* Section header */}
      <div className="py-20 text-center max-w-3xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
        >
          <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">
            Signature Experiences
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4">
            Live the Andaman Magic
          </h2>
          <p className="text-muted-foreground text-lg font-light leading-relaxed">
            Beyond beaches — immersive adventures that connect you with the living ocean and the soul of these islands.
          </p>
        </motion.div>
      </div>

      {/* Full-screen experience panels */}
      {experiences.map((exp, i) => (
        <ExperiencePanel key={exp.title} exp={exp} index={i} />
      ))}
    </section>
  );
}

function ExperiencePanel({ exp, index }: { exp: typeof experiences[0]; index: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const imageY = useTransform(scrollYProgress, [0, 1], ["-8%", "8%"]);
  const textX = useTransform(
    scrollYProgress,
    [0, 0.5, 1],
    [index % 2 === 0 ? "-5%" : "5%", "0%", index % 2 === 0 ? "5%" : "-5%"]
  );
  const opacity = useTransform(scrollYProgress, [0.1, 0.3, 0.7, 0.9], [0, 1, 1, 0]);

  const isReverse = index % 2 === 1;

  return (
    <div
      ref={ref}
      className={`relative min-h-[70vh] flex items-center overflow-hidden ${isReverse ? "flex-row-reverse" : ""}`}
    >
      {/* Background image with parallax */}
      <motion.div
        className="absolute inset-0 bg-cover bg-center"
        style={{ backgroundImage: `url('${exp.image}')`, y: imageY }}
      />
      {/* Dark overlay */}
      <div className="absolute inset-0" style={{
        background: isReverse
          ? `linear-gradient(270deg, hsla(200,80%,5%,0.92) 0%, hsla(200,80%,5%,0.7) 50%, transparent 100%)`
          : `linear-gradient(90deg, hsla(200,80%,5%,0.92) 0%, hsla(200,80%,5%,0.7) 50%, transparent 100%)`,
      }} />
      {/* Accent color wash */}
      <div className="absolute inset-0 opacity-10" style={{
        background: `radial-gradient(ellipse at ${isReverse ? "80%" : "20%"} 50%, ${exp.accent}, transparent 60%)`,
      }} />

      {/* Content */}
      <div className={`relative z-10 max-w-7xl mx-auto px-8 md:px-16 py-16 w-full flex ${isReverse ? "justify-end" : "justify-start"}`}>
        <motion.div
          style={{ x: textX, opacity }}
          className="max-w-xl"
        >
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7 }}
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="text-4xl">{exp.icon}</span>
              <span
                className="text-xs tracking-[0.3em] uppercase font-semibold"
                style={{ color: exp.accentLight }}
              >
                {exp.subtitle}
              </span>
            </div>
            <h3
              className="font-display text-4xl md:text-5xl font-bold mb-5 leading-tight"
              style={{ color: "white", textShadow: `0 0 40px ${exp.accent}60` }}
            >
              {exp.title}
            </h3>
            <p className="text-white/75 leading-relaxed mb-6 text-lg font-light">{exp.desc}</p>

            <div className="flex flex-wrap gap-2 mb-8">
              {exp.tags.map((tag) => (
                <span
                  key={tag}
                  className="px-4 py-1.5 rounded-full text-xs font-medium text-white"
                  style={{
                    background: `${exp.accent}30`,
                    border: `1px solid ${exp.accent}50`,
                    color: exp.accentLight,
                  }}
                >
                  ✦ {tag}
                </span>
              ))}
            </div>

            <motion.button
              whileHover={{ scale: 1.05, boxShadow: `0 12px 40px ${exp.accent}60` }}
              whileTap={{ scale: 0.97 }}
              className="px-8 py-4 rounded-full text-sm font-semibold text-white transition-all duration-300"
              style={{
                background: `linear-gradient(135deg, ${exp.accent}, ${exp.accentLight})`,
                boxShadow: `0 8px 25px ${exp.accent}40`,
              }}
            >
              Book This Experience →
            </motion.button>
          </motion.div>
        </motion.div>
      </div>

      {/* Number indicator */}
      <div
        className={`absolute bottom-8 ${isReverse ? "left-8" : "right-8"} z-10 font-display text-8xl font-bold pointer-events-none`}
        style={{ color: `${exp.accent}15` }}
      >
        {String(index + 1).padStart(2, "0")}
      </div>
    </div>
  );
}
