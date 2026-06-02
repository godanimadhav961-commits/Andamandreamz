import { motion } from "framer-motion";
import { Ship, Clock, ShieldCheck, ArrowRight, Search, Calendar, MapPin, Anchor } from "lucide-react";
import { useState } from "react";
import PageShell from "@/components/PageShell";
import SEOHelmet from "@/components/SEOHelmet";
import { Button } from "@/components/ui/button";
import { ferries } from "@/data/fiesta";
import BookingInquiryForm from "@/components/booking/BookingInquiryForm";
import FloatingIcons from "@/components/FloatingIcons";

const premiumVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.98 },
  visible: { 
    opacity: 1, 
    y: 0, 
    scale: 1,
    transition: { 
      duration: 0.8, 
      ease: [0.22, 1, 0.36, 1] 
    } 
  }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.3
    }
  }
};

function AnimatedFerryTitle() {
  const line1 = ["Smooth", "Sailings", "Across"];
  const line2 = ["The", "Emerald", "Isles."];
  return (
    <span className="inline-block">
      <span className="block">
        {line1.map((w, i) => (
          <motion.span
            key={`a-${i}`}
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
      <span className="block relative">
        {line2.map((w, i) => (
          <motion.span
            key={`b-${i}`}
            initial={{ opacity: 0, y: 40, rotateX: -60 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: 0.85 + i * 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block mr-3 bg-clip-text"
            style={{
              transformOrigin: "bottom",
              backgroundImage: i >= 1 ? "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--primary-light)), hsl(var(--ocean-teal)))" : undefined,
              WebkitTextFillColor: i >= 1 ? "transparent" : undefined,
            }}
          >
            {w}
          </motion.span>
        ))}
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.6, duration: 1.1, ease: "easeOut" }}
          className="absolute -bottom-2 left-0 h-[3px] w-[60%] origin-left rounded-full"
          style={{ background: "linear-gradient(90deg, hsl(var(--primary)), transparent)" }}
        />
        <motion.div
          animate={{ 
            x: [0, 10, 0],
            y: [0, -5, 0],
            rotate: [0, 2, 0]
          }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-16 -top-8 text-6xl opacity-20 hidden md:block"
        >
          🚢
        </motion.div>
      </span>
    </span>
  );
}

export default function FerryServices() {
  const [loading, setLoading] = useState(false);
  const [searchDone, setSearchDone] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setSearchDone(true);
    }, 1500);
  };

  return (
    <>
      <SEOHelmet
        title="Ferry Services & Scheduling | Andaman Fiesta"
        description="Book inter-island ferries in Andaman. Nautika, Makruzz, Green Ocean and Govt Ferries. Real-time availability and instant ticketing."
        path="/ferry-services"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Ferry Services", path: "/ferry-services" },
        ]}
      />
      <PageShell
        eyebrow="Inter-Island Transit"
        title="Ferry Services & Scheduling"
        titleNode={<AnimatedFerryTitle />}
        subtitle="Andaman’s lifeline. We coordinate seamless transitions between islands with real-time tracking and instant ticketing."
        heroImage="https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1920&q=90"
      >
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <FloatingIcons icon={Ship} count={8} className="opacity-40" />
        </div>

        {/* Search Form */}
        <section className="relative -mt-20 z-20 max-w-5xl mx-auto px-6 mb-24">
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="bg-card/80 backdrop-blur-xl p-8 md:p-10 rounded-[32px] border border-white/20 shadow-2xl"
          >
            <form onSubmit={handleSearch} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <MapPin size={14} className="text-primary" /> From
                </label>
                <select className="w-full bg-muted/50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all">
                  <option>Port Blair</option>
                  <option>Havelock Island</option>
                  <option>Neil Island</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Anchor size={14} className="text-primary" /> To
                </label>
                <select className="w-full bg-muted/50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all">
                  <option>Havelock Island</option>
                  <option>Neil Island</option>
                  <option>Port Blair</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Calendar size={14} className="text-primary" /> Travel Date
                </label>
                <input type="date" className="w-full bg-muted/50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all" />
              </div>
              <Button 
                disabled={loading}
                className="w-full h-[48px] rounded-xl bg-primary hover:bg-primary/90 text-white font-bold transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <Search size={20} />
                  </motion.div>
                ) : (
                  <><Search size={20} /> Search Ferries</>
                )}
              </Button>
            </form>
            {searchDone && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-6 p-4 rounded-xl bg-primary/10 border border-primary/20 text-center text-sm font-medium text-primary"
              >
                Multiple sailings found! Please contact our concierge for live seat selection and priority booking.
              </motion.div>
            )}
          </motion.div>
        </section>

        {/* Fleet Section */}
        <section className="max-w-7xl mx-auto px-6 py-20 relative">
          <FloatingIcons icon={Anchor} count={5} className="opacity-20" />
          
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={premiumVariants}
            className="text-center mb-16 relative z-10"
          >
            <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">Premier Fleet</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold mt-4">Navigate with the best.</h2>
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20 relative z-10"
          >
            {ferries.map((ferry) => (
              <motion.div
                key={ferry.name}
                variants={premiumVariants}
                className="bg-card p-4 rounded-[32px] border border-border shadow-card hover:border-primary/50 transition-all group overflow-hidden"
              >
                <div className="relative aspect-[16/9] rounded-2xl overflow-hidden mb-6">
                  <img src={ferry.image} alt={ferry.name} className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                  <div className="absolute top-4 left-4 px-3 py-1 rounded-full bg-white/90 backdrop-blur-sm text-[10px] font-bold uppercase tracking-wider text-primary">
                    {ferry.speed}
                  </div>
                </div>
                <div className="px-4 pb-4">
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="text-2xl font-bold">{ferry.name}</h3>
                    <Ship className="text-primary/40 group-hover:text-primary transition-colors" size={24} />
                  </div>
                  <div className="text-sm text-primary font-medium mb-4">{ferry.type}</div>
                  <p className="text-muted-foreground text-sm mb-6 flex items-center gap-2">
                    <MapPin size={14} className="text-gold" /> {ferry.route}
                  </p>
                  <button className="w-full py-4 rounded-2xl bg-muted group-hover:bg-primary group-hover:text-white transition-all font-bold text-sm flex items-center justify-center gap-2">
                    Check Availability <ArrowRight size={16} />
                  </button>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={premiumVariants}
            className="bg-ocean-deep rounded-[48px] p-12 text-white relative overflow-hidden shadow-2xl"
          >
             <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
                <ShieldCheck size={240} />
             </div>
             <div className="relative z-10 max-w-2xl">
                <span className="text-xs tracking-[0.3em] uppercase text-gold font-medium mb-4 block">The Fiesta Advantage</span>
                <h2 className="text-4xl font-display font-bold mb-8">Why book ferries with us?</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
                      <Clock className="text-gold" />
                    </div>
                    <div>
                      <div className="font-bold text-lg mb-1">Instant Confirmation</div>
                      <div className="text-sm text-white/60 leading-relaxed">No waiting lists. Get your e-tickets immediately sent to your WhatsApp.</div>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
                      <ShieldCheck className="text-gold" />
                    </div>
                    <div>
                      <div className="font-bold text-lg mb-1">Priority Boarding</div>
                      <div className="text-sm text-white/60 leading-relaxed">Personal assistance at jetties for smooth boarding and luggage handling.</div>
                    </div>
                  </div>
                </div>
              </div>
           </motion.div>

           {/* Inquiry Form */}
           <div className="mt-24">
             <BookingInquiryForm service="Ferry Bookings" />
           </div>
         </section>
       </PageShell>
    </>
  );
}
