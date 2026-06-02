import { motion } from "framer-motion";
import { Car, ShieldCheck, ArrowRight, Search, MapPin, Users, Luggage, Key, Clock } from "lucide-react";
import { useState } from "react";
import PageShell from "@/components/PageShell";
import SEOHelmet from "@/components/SEOHelmet";
import { Button } from "@/components/ui/button";
import { carRentals } from "@/data/fiesta";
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

function AnimatedCarTitle() {
  const line1 = ["Premium", "Fleet", "for"];
  const line2 = ["Uncharted", "Island", "Roads."];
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
              backgroundImage: i >= 0 ? "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--ocean-teal)), hsl(var(--primary-light)))" : undefined,
              WebkitTextFillColor: i >= 0 ? "transparent" : undefined,
            }}
          >
            {w}
          </motion.span>
        ))}
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.6, duration: 1.1, ease: "easeOut" }}
          className="absolute -bottom-2 left-0 h-[3px] w-[50%] origin-left rounded-full"
          style={{ background: "linear-gradient(90deg, hsl(var(--primary)), transparent)" }}
        />
        <motion.div
          animate={{ 
            x: [0, 15, 0],
            rotate: [0, 5, 0]
          }}
          transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -right-12 -top-4 text-6xl opacity-20 hidden md:block"
        >
          🚗
        </motion.div>
      </span>
    </span>
  );
}

export default function CarRentals() {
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
        title="Andaman Car Rentals | Island-wise Fleet | Andaman Fiesta"
        description="Book luxury sedans, family SUVs, and group travellers across Port Blair, Havelock, and Neil Island. Ferry-synced pickups and professional drivers."
        path="/car-rentals"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Car Rentals", path: "/car-rentals" },
        ]}
      />
      <PageShell
        eyebrow="Andaman Fiesta Fleet"
        title="Car rentals synced to island time."
        titleNode={<AnimatedCarTitle />}
        subtitle="Luxury sedans, Ertiga/Innova for families, and Tempo Travellers for groups with live ferry update support and professional islander drivers."
        heroImage="https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?w=1920&q=90"
      >
        <div className="absolute inset-0 z-0 pointer-events-none overflow-hidden">
          <FloatingIcons icon={Car} count={8} className="opacity-40" />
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
                  <MapPin size={14} className="text-primary" /> Location
                </label>
                <select className="w-full bg-muted/50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all">
                  <option>Port Blair</option>
                  <option>Havelock Island</option>
                  <option>Neil Island</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Key size={14} className="text-primary" /> Vehicle Type
                </label>
                <select className="w-full bg-muted/50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all">
                  <option>Any Vehicle</option>
                  <option>Luxury Sedan</option>
                  <option>SUV (Ertiga/Innova)</option>
                  <option>Tempo Traveller</option>
                </select>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-2">
                  <Users size={14} className="text-primary" /> Passengers
                </label>
                <select className="w-full bg-muted/50 border-none rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-primary/20 transition-all">
                  <option>1-4 People</option>
                  <option>5-7 People</option>
                  <option>8-12 People</option>
                  <option>13+ People</option>
                </select>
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
                  <><Search size={20} /> Find Vehicle</>
                )}
              </Button>
            </form>
            {searchDone && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                className="mt-6 p-4 rounded-xl bg-primary/10 border border-primary/20 text-center text-sm font-medium text-primary"
              >
                Vehicles available for your selection! Our concierge will contact you to finalize the pickup details.
              </motion.div>
            )}
          </motion.div>
        </section>

        {/* Fleet Section */}
        <section className="max-w-7xl mx-auto px-6 py-20 relative">
          <FloatingIcons icon={Key} count={5} className="opacity-20" />
          
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={premiumVariants}
            className="text-center mb-16 relative z-10"
          >
            <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">Island-Wise Fleet</span>
            <h2 className="font-display text-4xl md:text-5xl font-bold mt-4">Transparent Pricing. Local Expertise.</h2>
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid gap-10 md:grid-cols-3 relative z-10"
          >
            {carRentals.map((island) => (
              <motion.article 
                key={island.island}
                variants={premiumVariants}
                className="flex flex-col rounded-[32px] border border-border bg-card overflow-hidden shadow-card hover:shadow-2xl transition-all"
              >
                <div className="p-8 bg-muted/30 border-b border-border">
                  <div className="flex items-center gap-3 mb-2">
                    <div className="p-2 rounded-lg bg-primary/10">
                      <MapPin size={20} className="text-primary" />
                    </div>
                    <h2 className="font-display text-3xl font-bold">{island.island}</h2>
                  </div>
                  <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">Available Fleet</p>
                </div>
                <div className="p-6 space-y-4 flex-1">
                  {island.categories.map((category) => (
                    <div key={category.vehicle} className="rounded-2xl bg-muted/50 p-5 hover:bg-muted transition-colors group">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-bold text-lg">{category.vehicle}</h3>
                        <Car size={18} className="text-primary/40 group-hover:text-primary transition-colors" />
                      </div>
                      <p className="text-sm font-bold text-primary mb-3">{category.rate}</p>
                      <div className="flex items-center gap-4 text-[11px] text-muted-foreground mb-3">
                        <span className="flex items-center gap-1"><Users size={12} /> {category.vehicle.includes('Sedan') ? '4+1' : category.vehicle.includes('SUV') ? '6+1' : '12+1'}</span>
                        <span className="flex items-center gap-1"><Luggage size={12} /> {category.vehicle.includes('Sedan') ? '2 Large' : '4 Large'}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-muted-foreground">{category.use}</p>
                    </div>
                  ))}
                </div>
                <div className="p-6 mt-auto">
                  <Button className="w-full rounded-xl" variant="outline">
                    Book for {island.island}
                  </Button>
                </div>
              </motion.article>
            ))}
          </motion.div>

          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={premiumVariants}
            className="mt-20 bg-ocean-teal rounded-[48px] p-12 text-white relative overflow-hidden shadow-2xl"
          >
             <div className="absolute top-0 right-0 p-12 opacity-10 pointer-events-none">
                <ShieldCheck size={240} />
             </div>
             <div className="relative z-10 max-w-2xl">
                <span className="text-xs tracking-[0.3em] uppercase text-white/70 font-medium mb-4 block">The Fiesta Advantage</span>
                <h2 className="text-4xl font-display font-bold mb-8">Professional drivers, seamless pickups.</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-10">
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
                      <Clock size={24} className="text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-lg mb-1">Ferry Sync</div>
                      <div className="text-sm text-white/80 leading-relaxed">Our drivers monitor ferry delays in real-time. We'll be there whenever you arrive.</div>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-white/10 flex items-center justify-center flex-shrink-0">
                      <ShieldCheck size={24} className="text-white" />
                    </div>
                    <div>
                      <div className="font-bold text-lg mb-1">Local Guardians</div>
                      <div className="text-sm text-white/80 leading-relaxed">Not just drivers, but local islanders who ensure your safety and share authentic stories.</div>
                    </div>
                  </div>
                </div>
              </div>
           </motion.div>

           {/* Inquiry Form */}
           <div className="mt-24">
             <BookingInquiryForm service="Car Rentals" />
           </div>
         </section>
       </PageShell>
    </>
  );
}
