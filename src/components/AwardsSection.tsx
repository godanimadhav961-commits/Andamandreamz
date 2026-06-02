import { motion } from "framer-motion";

const awards = [
  { icon: "🏆", title: "Best Island Tour Operator", year: "2024", org: "India Travel Awards" },
  { icon: "⭐", title: "5-Star Rated Agency", year: "2023–2024", org: "Google & TripAdvisor" },
  { icon: "🌿", title: "Eco-Responsible Tourism", year: "2024", org: "Andaman Tourism Board" },
  { icon: "🎖", title: "Excellence in Hospitality", year: "2023", org: "South Asia Travel Expo" },
  { icon: "🛡", title: "IATA Certified Agency", year: "Since 2014", org: "International Air Transport" },
];

export default function AwardsSection() {
  return (
    <section className="py-14 relative overflow-hidden" style={{ background: "hsl(var(--ocean-deep))" }}>
      <div className="absolute inset-0 opacity-5" style={{
        backgroundImage: "radial-gradient(circle at 2px 2px, hsl(var(--gold)) 1px, transparent 0)",
        backgroundSize: "32px 32px",
      }} />
      <div className="max-w-7xl mx-auto px-6 relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mb-10"
        >
          <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: "hsl(var(--gold))" }}>
            Recognition & Trust
          </span>
          <h3 className="font-display text-2xl font-bold text-white mt-2">
            Awarded for Excellence
          </h3>
        </motion.div>
        <div className="flex flex-wrap justify-center gap-4">
          {awards.map((award, i) => (
            <motion.div
              key={award.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              whileHover={{ scale: 1.05, y: -4 }}
              className="flex items-center gap-4 px-6 py-4 rounded-2xl cursor-pointer"
              style={{
                background: "hsla(186,62%,52%,0.07)",
                border: "1px solid hsla(186,62%,52%,0.2)",
              }}
            >
              <span className="text-3xl">{award.icon}</span>
              <div>
                <div className="text-white text-sm font-semibold">{award.title}</div>
                <div className="text-white/40 text-xs">{award.org} · {award.year}</div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
