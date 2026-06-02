import { motion, AnimatePresence } from "framer-motion";
import { useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronLeft, ChevronRight, ChevronDown, ChevronUp, Star } from "lucide-react";
import { packages } from "@/data/packages";
import { useCurrency } from "@/hooks/useCurrency";

export default function PackagesSection() {
  const navigate = useNavigate();
  const [expandedId, setExpandedId] = useState<number | null>(null);
  const [revealedPrice, setRevealedPrice] = useState<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { format } = useCurrency();

  const scrollLeft = () => scrollRef.current?.scrollBy({ left: -380, behavior: "smooth" });
  const scrollRight = () => scrollRef.current?.scrollBy({ left: 380, behavior: "smooth" });

  return (
    <section id="packages" className="py-28 relative overflow-hidden bg-background">
      {/* Background accents */}
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "var(--gradient-ocean)" }} />
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[800px] h-[400px] rounded-full blur-3xl opacity-[0.06] pointer-events-none"
        style={{ background: "hsl(var(--ocean-teal))" }} />

      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="flex items-end justify-between mb-12"
        >
          <div>
            <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">
              Curated Journeys
            </span>
            <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-3">
              Signature Packages
            </h2>
            <p className="text-muted-foreground max-w-xl text-lg font-light">
              Each package is a masterpiece — handcrafted by our expedition experts.
            </p>
          </div>
          <div className="hidden md:flex gap-3">
            <button onClick={scrollLeft} className="p-3 rounded-full border border-border hover:border-primary text-foreground hover:text-primary transition-all duration-300 hover:scale-105">
              <ChevronLeft size={20} />
            </button>
            <button onClick={scrollRight} className="p-3 rounded-full border border-border hover:border-primary text-foreground hover:text-primary transition-all duration-300 hover:scale-105">
              <ChevronRight size={20} />
            </button>
          </div>
        </motion.div>

        {/* Horizontal scroll cards */}
        <div
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto pb-4 snap-x snap-mandatory"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {packages.map((pkg, i) => (
            <motion.div
              key={pkg.id}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="flex-shrink-0 snap-start w-[340px] md:w-[380px] rounded-3xl overflow-hidden group cursor-pointer"
              style={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                boxShadow: "var(--shadow-card)",
              }}
            >
              {/* Image */}
              <div className="relative h-52 overflow-hidden">
                <motion.div
                  className="absolute inset-0 bg-cover bg-center"
                  style={{ backgroundImage: `url('${pkg.image}')` }}
                  whileHover={{ scale: 1.08 }}
                  transition={{ duration: 0.6, ease: "easeOut" }}
                />
                <div className="absolute inset-0" style={{
                  background: "linear-gradient(180deg, transparent 50%, hsla(200,80%,8%,0.8) 100%)"
                }} />
                {/* Badge */}
                <div
                  className="absolute top-4 left-4 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold tracking-wider text-white"
                  style={{ background: pkg.badgeColor, boxShadow: `0 4px 12px ${pkg.badgeColor}60` }}
                >
                  {pkg.badgeIcon}
                  {pkg.badge}
                </div>
                {/* Duration */}
                <div className="absolute top-4 right-4 px-3 py-1.5 rounded-full text-[10px] font-medium text-white glass border border-white/20">
                  {pkg.duration}
                </div>
                {/* Rating */}
                <div className="absolute bottom-4 left-4 flex items-center gap-1">
                  <Star size={12} fill="hsl(var(--gold))" color="hsl(var(--gold))" />
                  <span className="text-white text-xs font-semibold">{pkg.rating}</span>
                  <span className="text-white/60 text-xs">({pkg.reviews} reviews)</span>
                </div>
              </div>

              {/* Content */}
              <div className="p-6">
                <div className="text-xs tracking-[0.2em] uppercase text-primary mb-1 font-medium">{pkg.subtitle}</div>
                <h3 className="font-display text-xl font-bold text-foreground mb-3">{pkg.title}</h3>

                {/* Highlights */}
                <div className="flex flex-wrap gap-1.5 mb-5">
                  {pkg.highlights.slice(0, 3).map((h) => (
                    <span key={h} className="px-2.5 py-1 rounded-full text-[10px] font-medium"
                      style={{ background: "hsl(var(--muted))", color: "hsl(var(--muted-foreground))" }}>
                      ✦ {h}
                    </span>
                  ))}
                  {pkg.highlights.length > 3 && (
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-medium text-primary" style={{ background: "hsl(var(--muted))" }}>
                      +{pkg.highlights.length - 3} more
                    </span>
                  )}
                </div>

                {/* Price reveal */}
                <div
                  className="flex items-center justify-between mb-5 p-3 rounded-2xl cursor-pointer transition-all duration-300"
                  style={{ background: "hsl(var(--muted))" }}
                  onMouseEnter={() => setRevealedPrice(pkg.id)}
                  onMouseLeave={() => setRevealedPrice(null)}
                >
                  <div>
                    <div className="text-xs text-muted-foreground mb-0.5">Starting from</div>
                    <AnimatePresence mode="wait">
                      {revealedPrice === pkg.id ? (
                        <motion.div
                          key="price"
                          initial={{ opacity: 0, y: -8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.25 }}
                          className="font-display text-2xl font-bold"
                          style={{ color: "hsl(var(--gold))" }}
                        >
                          {format(pkg.priceValue)}
                        </motion.div>
                      ) : (
                        <motion.div
                          key="hover"
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{ duration: 0.25 }}
                          className="text-sm font-medium text-foreground"
                        >
                          Hover to reveal price ✦
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <div className="text-xs text-muted-foreground">{pkg.pricePerPerson}</div>
                  </div>
                  <motion.div
                    animate={{ rotate: revealedPrice === pkg.id ? 15 : 0 }}
                    className="text-2xl"
                  >
                    {revealedPrice === pkg.id ? "💰" : "🏝️"}
                  </motion.div>
                </div>

                {/* Actions */}
                <div className="flex gap-3">
                  <Link
                    to={`/packages/${pkg.slug}`}
                    className="flex-1 text-center py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-300 hover:scale-105 hover:shadow-lg"
                    style={{ background: "var(--gradient-ocean)" }}
                  >
                    View Details →
                  </Link>
                  <button
                    onClick={() => setExpandedId(expandedId === pkg.id ? null : pkg.id)}
                    className="px-4 py-2.5 rounded-full text-sm font-medium border transition-all duration-300 hover:scale-105 flex items-center gap-1.5"
                    style={{ borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
                  >
                    Itinerary
                    {expandedId === pkg.id ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                  </button>
                </div>

                {/* Expanding itinerary panel */}
                <AnimatePresence>
                  {expandedId === pkg.id && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      transition={{ duration: 0.4, ease: "easeInOut" }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 pt-4 border-t border-border space-y-2">
                        <div className="text-xs font-semibold tracking-wider uppercase text-muted-foreground mb-3">Day-by-Day Itinerary</div>
                        {pkg.itinerary.map((day, idx) => (
                          <motion.div
                            key={idx}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.06 }}
                            className="flex gap-3 items-start"
                          >
                            <div className="w-5 h-5 rounded-full flex-shrink-0 flex items-center justify-center text-[9px] font-bold text-white mt-0.5"
                              style={{ background: "var(--gradient-ocean)" }}>
                              {idx + 1}
                            </div>
                            <p className="text-xs text-muted-foreground leading-relaxed">{day}</p>
                          </motion.div>
                        ))}
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          onClick={() => navigate(`/dream-trip?package=${pkg.slug}`)}
                          className="w-full mt-4 py-3 rounded-2xl text-sm font-semibold text-white"
                          style={{ background: "var(--gradient-sunset)" }}
                        >
                          ✨ Customize This Package
                        </motion.button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Bottom CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center mt-10"
        >
          <p className="text-muted-foreground text-sm mb-4">
            Can't find what you're looking for? We craft fully custom itineraries.
          </p>
          <button
            onClick={() => navigate("/dream-trip")}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold text-white transition-all duration-300 hover:scale-105"
            style={{ background: "var(--gradient-sunset)", boxShadow: "var(--shadow-gold)" }}
          >
            ✨ Build a Custom Package
          </button>
        </motion.div>
      </div>
    </section>
  );
}
