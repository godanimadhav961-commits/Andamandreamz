import { motion } from "framer-motion";
import { Users, Star, Heart } from "lucide-react";

const perks = [
  { icon: "🌍", text: "Meet like-minded travelers from across India & beyond" },
  { icon: "🏝", text: "Expert-curated 7-night itinerary through the best islands" },
  { icon: "🛥", text: "Private boat charters & exclusive beach access" },
  { icon: "🍽", text: "Group dinners with fresh seafood on the shore" },
];

export default function GroupTravelSection() {
  return (
    <section className="py-24 bg-background relative overflow-hidden">
      {/* Subtle teal glow in corner */}
      <div
        className="absolute -top-32 -right-32 w-96 h-96 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: "hsl(var(--ocean-teal))" }}
      />
      <div
        className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full blur-3xl opacity-10 pointer-events-none"
        style={{ background: "hsl(var(--gold))" }}
      />

      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-14"
        >
          <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">
            Group Adventures
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4">
            Travel With Wonderful{" "}
            <span className="italic" style={{ color: "hsl(var(--ocean-teal))" }}>
              Unknown Travelers
            </span>
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg font-light">
            Some of the best friendships in life begin on a boat, at sunset, somewhere in the Andaman Sea.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-center">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="relative rounded-3xl overflow-hidden group"
            style={{ minHeight: "420px" }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-105"
              style={{
                backgroundImage:
                  "url('https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=900&q=85')",
              }}
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  "linear-gradient(180deg, transparent 40%, hsla(200, 80%, 8%, 0.7) 100%)",
              }}
            />
            {/* Floating badge */}
            <div className="absolute top-5 left-5">
              <div
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium text-white"
                style={{
                  background: "hsla(200,80%,8%,0.7)",
                  border: "1px solid hsla(186,62%,52%,0.3)",
                  backdropFilter: "blur(12px)",
                }}
              >
                <Users size={14} style={{ color: "hsl(var(--ocean-light))" }} />
                Next Departure: March 2026
              </div>
            </div>
            {/* Bottom stats */}
            <div className="absolute bottom-5 left-5 right-5 flex gap-4">
              {[
                { icon: <Star size={13} fill="currentColor" />, text: "4.9★ Rated", color: "hsl(var(--gold))" },
                { icon: <Users size={13} />, text: "Max 12 Travelers", color: "hsl(var(--ocean-light))" },
                { icon: <Heart size={13} />, text: "100% Loved", color: "hsl(var(--coral))" },
              ].map((s, i) => (
                <div
                  key={i}
                  className="flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium"
                  style={{
                    background: "hsla(200,80%,8%,0.65)",
                    border: "1px solid hsla(186,62%,52%,0.2)",
                    backdropFilter: "blur(10px)",
                    color: s.color,
                  }}
                >
                  {s.icon}
                  {s.text}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.9, ease: "easeOut" }}
          >
            <div
              className="rounded-3xl p-8 md:p-10"
              style={{
                background: "linear-gradient(135deg, hsla(186,62%,42%,0.08), hsla(196,72%,32%,0.04))",
                border: "1px solid hsla(186,62%,52%,0.15)",
              }}
            >
              <p className="text-muted-foreground text-lg font-light leading-relaxed mb-8">
                Imagine waking up on a private catamaran as the Andaman sun rises over turquoise waters — surrounded by{" "}
                <span className="text-foreground font-medium">strangers who quickly become lifelong friends</span>.
                Our curated group trips bring together curious, open-hearted travelers for an unforgettable shared journey.
              </p>

              <div className="space-y-4 mb-8">
                {perks.map((perk, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.5, delay: i * 0.1 }}
                    className="flex items-start gap-3"
                  >
                    <span className="text-xl mt-0.5">{perk.icon}</span>
                    <p className="text-muted-foreground text-sm leading-relaxed">{perk.text}</p>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-wrap gap-4">
                <motion.a
                  href="#contact"
                  whileHover={{ scale: 1.04, y: -2 }}
                  whileTap={{ scale: 0.97 }}
                  className="flex items-center gap-2 px-8 py-4 rounded-full font-semibold text-white transition-all duration-300"
                  style={{
                    background: "var(--gradient-ocean)",
                    boxShadow: "var(--shadow-ocean)",
                  }}
                >
                  🌍 Join a Curated Group Trip
                </motion.a>
                <a
                  href="#contact"
                  className="flex items-center gap-2 px-6 py-4 rounded-full font-medium text-foreground transition-all duration-300 hover:scale-105 border border-border hover:border-primary"
                >
                  View Upcoming Trips →
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
