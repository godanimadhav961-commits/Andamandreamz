import { motion } from "framer-motion";
import { CalendarPlus, Check, Hotel, Ship, Sparkles, Timer, WalletCards, Car } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { carRentals, faqItems, hotelCollections, sightseeingSpots } from "@/data/fiesta";
import { BentoGrid, BentoGridItem } from "@/components/ui/BentoGrid";
import { GoldBadge } from "@/components/ui/GoldBadge";

export default function FiestaServicesSection() {
  const navigate = useNavigate();

  return (
    <section id="fiesta-services" className="relative overflow-hidden bg-background py-24">
      <div className="mx-auto max-w-7xl px-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="mb-14 max-w-3xl"
        >
          <span className="text-xs font-semibold uppercase tracking-[0.3em] text-primary">
            Fleet, Stays & Heritage
          </span>
          <h2 className="mt-3 font-display text-4xl font-bold md:text-5xl">
            Local logistics, shaped like a concierge desk.
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-muted-foreground">
            Andaman Fiesta pairs island-wise car rentals, curated hotel collections, ferry-aware timing, and sightseeing that can be dropped directly into the bespoke trip builder.
          </p>
        </motion.div>

        <BentoGrid className="mb-12">
          <BentoGridItem
            title="Car Rentals"
            description="Starting-from local rates with island-wise fleet management. Luxury Sedans to Tempo Travellers."
            header={
              <div className="flex flex-1 w-full h-full min-h-[8rem] rounded-xl bg-gradient-to-br from-primary/20 to-primary/5 p-6 relative overflow-hidden group">
                 <div className="grid grid-cols-2 gap-3 w-full relative z-10">
                    {carRentals.map(island => (
                      <div key={island.island} className="p-3 rounded-xl bg-white/5 border border-white/10 backdrop-blur-sm transition-all group-hover:bg-white/10">
                        <div className="text-xs font-bold uppercase text-gold mb-1">{island.island}</div>
                        <div className="text-[10px] text-white/50">{island.categories[0].rate}</div>
                      </div>
                    ))}
                 </div>
                 <Car className="absolute -bottom-4 -right-4 w-24 h-24 text-primary opacity-10 group-hover:rotate-12 transition-transform" />
              </div>
            }
            className="md:col-span-2"
            icon={<Car className="w-4 h-4 text-primary" />}
            badge={<GoldBadge text="Island-Wise Fleet" />}
            onClick={() => navigate("/rentals")}
          />
          <BentoGridItem
            title="Hotel Collections"
            description="Curated stays by island. From overwater villas to boutique retreats."
            onClick={() => {
              const el = document.getElementById("destinations");
              if (el) {
                el.scrollIntoView({ behavior: "smooth" });
              } else {
                navigate("/#destinations");
              }
            }}
            header={
              <div className="flex flex-1 w-full h-full min-h-[8rem] rounded-xl bg-gradient-to-br from-gold/20 to-gold/5 p-6 flex-col justify-center relative overflow-hidden group">
                 <Hotel className="w-16 h-16 text-gold mx-auto mb-4 opacity-40 group-hover:scale-110 transition-transform" />
                 <div className="text-center">
                    <div className="text-sm font-bold text-gold">Premium Selection</div>
                    <div className="text-[10px] text-gold/60 mt-1 uppercase tracking-widest">Handpicked Stays</div>
                 </div>
                 <div className="absolute inset-0 bg-gold/5 opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            }
            icon={<Hotel className="w-4 h-4 text-gold" />}
            badge={<GoldBadge text="Curated" />}
          />
        </BentoGrid>

        <div className="grid gap-5 lg:grid-cols-3">
          <div className="rounded-3xl border border-border bg-card p-8 shadow-card lg:col-span-2 relative overflow-hidden group">
             <div className="absolute top-0 right-0 p-8 opacity-5 group-hover:opacity-10 transition-opacity">
                <Timer size={120} />
             </div>
             <div className="relative z-10">
                <div className="flex items-center gap-2 text-sm font-bold text-primary mb-4 uppercase tracking-widest">
                  <Timer size={16} /> Sightseeing & Heritage
                </div>
                <h3 className="font-display text-3xl font-bold mb-6">Add history and nature to the plan</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {sightseeingSpots.map(({ icon: Icon, ...spot }) => {
                    const isClickable = !!spot.slug;
                    return isClickable ? (
                      <Link
                        key={spot.slug}
                        to={`/sightseeing/${spot.slug}`}
                        className="rounded-2xl border border-border bg-muted/20 p-5 transition-all hover:border-primary/50 hover:bg-muted/40 hover:translate-x-1 cursor-pointer group/card"
                      >
                        <Icon size={20} className="text-gold mb-3 group-hover/card:scale-110 transition-transform" />
                        <div className="text-sm font-bold">{spot.title}</div>
                        <div className="mt-1 text-[9px] uppercase tracking-[0.2em] text-muted-foreground">{spot.layout}</div>
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground line-clamp-2">{spot.summary}</p>
                      </Link>
                    ) : (
                      <div
                        key={spot.name}
                        className="rounded-2xl border border-border bg-muted/10 p-5 opacity-60 cursor-default"
                      >
                        <Icon size={20} className="text-muted-foreground mb-3" />
                        <div className="text-sm font-bold">{spot.title}</div>
                        <div className="mt-1 text-[9px] uppercase tracking-[0.2em] text-muted-foreground">{spot.layout}</div>
                        <p className="mt-3 text-xs leading-relaxed text-muted-foreground line-clamp-2">{spot.summary}</p>
                      </div>
                    );
                  })}
                </div>
             </div>
          </div>

          <div className="rounded-3xl border border-border bg-card p-8 shadow-card flex flex-col">
            <div className="flex items-center gap-2 text-sm font-bold text-gold mb-4 uppercase tracking-widest">
              <Sparkles size={16} /> Bespoke Island FAQ
            </div>
            <h3 className="font-display text-3xl font-bold mb-6">Concierge answers</h3>
            <div className="space-y-6 flex-1">
              {faqItems.slice(0, 3).map((item) => (
                <div key={item.q} className="group/faq">
                  <div className="flex items-start gap-3 text-sm font-bold group-hover/faq:text-primary transition-colors">
                    <Check size={16} className="mt-0.5 text-primary flex-shrink-0" /> {item.q}
                  </div>
                  <p className="mt-2 pl-7 text-xs leading-relaxed text-muted-foreground">{item.a}</p>
                </div>
              ))}
            </div>
            <Link
              to="/contact"
              className="mt-8 inline-flex w-full justify-center rounded-full bg-gold px-6 py-4 text-sm font-bold text-ocean-deep shadow-gold transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              Contact Concierge
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
