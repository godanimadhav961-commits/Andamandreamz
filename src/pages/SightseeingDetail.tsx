import { Link, useNavigate, useParams } from "react-router-dom";
import { CalendarPlus, CheckCircle2, History, MapPin, Sparkles, Clock } from "lucide-react";
import SEOHelmet from "@/components/SEOHelmet";
import { sightseeingSpots } from "@/data/fiesta";
import Timeline from "@/components/Timeline";
import PageShell from "@/components/PageShell";
import { motion } from "framer-motion";

const jailTimeline = [
  { year: "1896", title: "Construction Begins", description: "The British began constructing the jail to exile Indian freedom fighters." },
  { year: "1906", title: "Completion", description: "The massive seven-wing structure was completed, housing 693 cells." },
  { year: "1942", title: "Japanese Occupation", description: "The islands were occupied by Japanese forces during WWII." },
  { year: "1945", title: "British Return", description: "The British regained control before India's independence." },
  { year: "1979", title: "National Memorial", description: "Declared a National Memorial by the Government of India." },
];

// Animated title component similar to About.tsx
function AnimatedSightseeingTitle({ title }: { title: string }) {
  const words = title.split(" ");
  return (
    <span className="inline-block">
      {words.map((w, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 40, rotateX: -60 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 0.4 + i * 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block mr-3"
          style={{ transformOrigin: "bottom" }}
        >
          {w}
        </motion.span>
      ))}
    </span>
  );
}

export default function SightseeingDetail() {
  const { slug } = useParams();
  const spot = sightseeingSpots.find((item) => item.slug === slug) ?? sightseeingSpots[0];
  const Icon = spot.icon;
  const isGallery = spot.layout === "Gallery-First";

  return (
    <>
      <SEOHelmet
        title={`${spot.title} | Sightseeing with Andaman Fiesta`}
        description={spot.summary}
        path={`/sightseeing/${spot.slug}`}
        breadcrumbs={[
          { name: "Home", path: "/" }, 
          { name: "Sightseeing", path: "/#fiesta-services" }, 
          { name: spot.name, path: `/sightseeing/${spot.slug}` }
        ]}
      />

      <PageShell
        eyebrow={`${spot.layout} Sightseeing`}
        title={spot.title}
        titleNode={<AnimatedSightseeingTitle title={spot.title} />}
        subtitle={spot.summary}
        heroImage="https://images.unsplash.com/photo-1589197331516-4d83961a252a?w=1920&q=90"
      >
        <section className="max-w-5xl mx-auto px-6 py-20">
          {spot.layout === "Timeline" ? (
            <div className="mb-20">
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="flex items-center gap-2 mb-10 text-primary uppercase tracking-[0.3em] font-bold text-xs"
              >
                <History size={16} /> Historical Legacy
              </motion.div>
              <Timeline items={jailTimeline} />
            </div>
          ) : isGallery ? (
            <div className="grid gap-6 md:grid-cols-3 mb-20">
              {["Sunset viewpoint", "Munda Pahad trail", "Mangrove drive"].map((label, idx) => (
                <motion.div 
                  key={label}
                  initial={{ opacity: 0, scale: 0.95 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="aspect-[4/3] rounded-[32px] border border-border bg-muted/30 p-8 flex flex-col justify-end group hover:bg-muted/50 transition-all shadow-sm"
                >
                  <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center mb-4 shadow-sm">
                    <Sparkles size={18} className="text-gold" />
                  </div>
                  <div className="font-display text-2xl font-bold">{label}</div>
                  <p className="text-xs text-muted-foreground mt-2 uppercase tracking-widest font-semibold">Featured Spot</p>
                </motion.div>
              ))}
            </div>
          ) : (
            <div className="space-y-6 mb-20">
              {spot.highlights.map((item, index) => (
                <motion.div 
                  key={item}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="flex gap-6 rounded-[32px] border border-border bg-card p-8 shadow-card hover:shadow-xl transition-all group"
                >
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary font-bold text-lg group-hover:scale-110 transition-transform">
                    {index + 1}
                  </div>
                  <div>
                    <h2 className="font-display text-2xl font-bold mb-2">{item}</h2>
                    <p className="text-muted-foreground leading-relaxed">
                      Fiesta concierge adds this stop with the right timing, transfer buffer, and local context so it fits cleanly into your island day.
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          )}

          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="rounded-[40px] border border-gold/30 bg-card p-10 md:p-12 shadow-2xl relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-12 opacity-5 pointer-events-none">
              <Icon size={200} />
            </div>
            <div className="relative z-10">
              <h2 className="font-display text-3xl md:text-4xl font-bold mb-4">Itinerary-ready details</h2>
              <p className="text-muted-foreground mb-8 max-w-xl">
                Ready to explore? This location is optimized for seamless integration into your travel plan.
              </p>
              <div className="grid gap-4 sm:grid-cols-3 mb-10">
                {[
                  { label: "Local timing guidance", icon: Clock },
                  { label: "Pickup coordination", icon: MapPin },
                  { label: "Fiesta concierge notes", icon: CheckCircle2 }
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-3 rounded-2xl bg-muted/50 p-4 text-sm font-bold">
                    <item.icon size={18} className="text-primary flex-shrink-0" /> {item.label}
                  </div>
                ))}
              </div>
              <Link 
                to="/dream-trip" 
                className="inline-flex items-center gap-3 rounded-full bg-primary px-8 py-4 text-sm font-bold text-white shadow-lg hover:scale-105 transition-all"
              >
                <CalendarPlus size={18} /> Add to Itinerary
              </Link>
            </div>
          </motion.div>
        </section>
      </PageShell>
    </>
  );
}
