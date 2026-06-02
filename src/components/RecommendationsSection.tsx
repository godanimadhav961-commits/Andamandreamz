import { useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Sparkles, ArrowRight, Star } from "lucide-react";
import { packages, type Package } from "@/data/packages";
import { useCurrency } from "@/hooks/useCurrency";

const VIEW_KEY = "ae_recent_views";
const MAX = 3;

export function recordPackageView(slug: string) {
  try {
    const raw = localStorage.getItem(VIEW_KEY);
    const arr: string[] = raw ? JSON.parse(raw) : [];
    const next = [slug, ...arr.filter((s) => s !== slug)].slice(0, 8);
    localStorage.setItem(VIEW_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

function pickRecommendations(): { items: Package[]; reason: string } {
  let recent: string[] = [];
  try {
    const raw = localStorage.getItem(VIEW_KEY);
    recent = raw ? JSON.parse(raw) : [];
  } catch {
    recent = [];
  }

  if (!recent.length) {
    const top = [...packages].sort((a, b) => b.rating * b.reviews - a.rating * a.reviews).slice(0, MAX);
    return { items: top, reason: "Most-loved by recent travellers" };
  }

  const lastSlug = recent[0];
  const last = packages.find((p) => p.slug === lastSlug);
  const recentSet = new Set(recent);
  const pool = packages.filter((p) => !recentSet.has(p.slug));

  const scored = pool
    .map((p) => {
      let score = p.rating * 10;
      if (last) {
        const lastWords = new Set(last.title.toLowerCase().split(/\s+/));
        for (const w of p.title.toLowerCase().split(/\s+/)) if (lastWords.has(w)) score += 5;
        if (Math.abs(p.priceValue - last.priceValue) < 20000) score += 3;
      }
      return { p, score };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, MAX)
    .map((x) => x.p);

  return {
    items: scored,
    reason: last ? `Because you explored "${last.title}"` : "Hand-picked for you",
  };
}

export default function RecommendationsSection() {
  const { format } = useCurrency();
  const [data, setData] = useState<{ items: Package[]; reason: string } | null>(null);

  useEffect(() => {
    setData(pickRecommendations());
  }, []);

  if (!data || !data.items.length) return null;

  return (
    <section className="py-24 relative overflow-hidden" style={{ background: "hsl(var(--background))" }}>
      <div className="absolute inset-0 opacity-[0.04] pointer-events-none"
        style={{ background: "radial-gradient(circle at 30% 50%, hsl(var(--primary)), transparent 60%)" }} />

      <div className="max-w-7xl mx-auto px-6 relative">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex items-end justify-between gap-6 mb-10 flex-wrap"
        >
          <div>
            <span className="inline-flex items-center gap-2 text-xs tracking-[0.3em] uppercase text-primary font-medium">
              <Sparkles size={14} /> Personalised for you
            </span>
            <h2 className="font-display text-3xl md:text-5xl font-bold mt-3">Recommended Escapes</h2>
            <p className="text-muted-foreground mt-2 text-sm md:text-base">{data.reason}</p>
          </div>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {data.items.map((p, i) => (
            <motion.div
              key={p.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1 }}
              className="group relative rounded-2xl overflow-hidden border border-border bg-card"
              style={{ boxShadow: "0 20px 50px -25px hsl(var(--primary) / 0.3)" }}
            >
              <Link to={`/packages/${p.slug}`} className="block">
                <div className="relative h-56 overflow-hidden">
                  <img
                    src={p.image}
                    alt={p.title}
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                  <div
                    className="absolute top-3 left-3 text-[10px] tracking-[0.2em] uppercase px-2 py-1 rounded-full text-white font-medium"
                    style={{ background: p.badgeColor }}
                  >
                    {p.badge}
                  </div>
                  <div className="absolute bottom-3 left-4 right-4 text-white">
                    <div className="text-xs opacity-80">{p.duration}</div>
                    <div className="font-display font-semibold text-xl leading-tight">{p.title}</div>
                  </div>
                </div>
                <div className="p-5">
                  <div className="flex items-center gap-1.5 text-xs text-muted-foreground mb-2">
                    <Star size={12} className="fill-amber-400 text-amber-400" />
                    <span className="font-medium text-foreground">{p.rating}</span>
                    <span>· {p.reviews} reviews</span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 mb-4">{p.subtitle}</p>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">From</div>
                      <div className="font-display font-bold text-lg">{format(p.priceValue)}</div>
                    </div>
                    <span className="inline-flex items-center gap-1 text-sm text-primary font-medium group-hover:gap-2 transition-all">
                      View <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}