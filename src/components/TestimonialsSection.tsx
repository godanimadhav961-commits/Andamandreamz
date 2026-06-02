import { motion, AnimatePresence } from "framer-motion";
import { ChevronLeft, ChevronRight, Star, Quote, CheckCircle2, Camera } from "lucide-react";
import { BentoGrid, BentoGridItem } from "@/components/ui/BentoGrid";
import { GoldBadge } from "@/components/ui/GoldBadge";

const testimonials = [
  {
    name: "Priya & Rahul Sharma",
    role: "Honeymooners · Mumbai",
    avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&q=80",
    quote: "It felt like a honeymoon in absolute paradise. The private beach setup, the sunset cruise — everything was beyond our wildest dreams. We're already planning to come back!",
    rating: 5,
    location: "Havelock Island",
    trip: "Honeymoon Escape",
    bg: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=600&q=60",
  },
  {
    name: "Arjun Mehta",
    role: "Adventure Traveler · Delhi",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80",
    quote: "Best vacation of my entire life. The scuba diving at Elephant Beach was surreal — I saw turtles, rays, and clownfish all in one dive. The team was professional and so knowledgeable.",
    rating: 5,
    location: "Neil Island",
    trip: "Adventure Package",
    bg: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=600&q=60",
  },
  {
    name: "Kavitha & Family",
    role: "Family Traveler · Bangalore",
    avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=200&q=80",
    quote: "We traveled with two kids and the team made everything so easy and stress-free. The island hopping was magical — my kids still talk about the glass-bottom boat ride every day!",
    rating: 5,
    location: "Port Blair & Neil Island",
    trip: "Family Adventure",
    bg: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=600&q=60",
  },
  {
    name: "Siddharth Nair",
    role: "Solo Explorer · Chennai",
    avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&q=80",
    quote: "As a solo traveler, I was nervous but the team made me feel safe and included. The Cellular Jail night show was deeply moving. An experience I'll carry forever.",
    rating: 5,
    location: "Port Blair",
    trip: "Solo Adventure",
    bg: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=600&q=60",
  },
];

export default function TestimonialsSection() {
  return (
    <section id="testimonials" className="py-28 relative overflow-hidden">
      <div className="absolute inset-0" style={{
        background: "radial-gradient(ellipse at 60% 50%, hsl(196,70%,12%) 0%, hsl(210,50%,6%) 100%)"
      }} />
      <div className="absolute top-0 left-0 right-0 h-px" style={{ background: "var(--gradient-ocean)" }} />
      <div className="absolute bottom-0 left-0 right-0 h-px" style={{ background: "var(--gradient-ocean)" }} />

      {/* Decorative quote marks */}
      <div className="absolute top-16 left-8 opacity-5 pointer-events-none">
        <Quote size={120} color="hsl(var(--ocean-light))" />
      </div>
      <div className="absolute bottom-16 right-8 opacity-5 pointer-events-none rotate-180">
        <Quote size={120} color="hsl(var(--gold))" />
      </div>

      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: "hsl(var(--gold))" }}>
            Real Stories
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mt-3 mb-4">
            Voices from Paradise
          </h2>
          <p className="text-white/50 text-lg font-light">
            12,000+ travelers. Every single one, delighted.
          </p>
        </motion.div>

        <BentoGrid className="max-w-6xl mx-auto">
          {testimonials.map((t, i) => (
            <BentoGridItem
              key={i}
              title={t.name}
              description={t.quote}
              className={i === 0 || i === 3 ? "md:col-span-2" : ""}
              badge={
                <div className="flex gap-1">
                  <GoldBadge text="Guest Selfie" className="scale-75 origin-left" />
                  <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-green-500/10 border border-green-500/20">
                    <CheckCircle2 size={10} className="text-green-500" />
                    <span className="text-[8px] font-bold text-green-500 uppercase">Verified Review</span>
                  </div>
                </div>
              }
              header={
                <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-2xl overflow-hidden relative group">
                  <img 
                    src={t.bg} 
                    alt={t.name}
                    className="object-cover w-full h-full transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                  <div className="absolute bottom-4 left-4 flex items-center gap-3">
                    <img src={t.avatar} className="w-10 h-10 rounded-full border-2 border-white/20" alt={t.name} />
                    <div>
                       <div className="text-white text-xs font-bold">{t.role}</div>
                       <div className="flex items-center gap-0.5">
                         {[...Array(5)].map((_, i) => (
                           <Star key={i} size={8} fill="hsl(var(--gold))" className="text-gold" />
                         ))}
                       </div>
                    </div>
                  </div>
                  <div className="absolute top-4 right-4">
                    <Camera size={16} className="text-white/60" />
                  </div>
                </div>
              }
              icon={<Quote className="w-4 h-4 text-gold mb-2" />}
            />
          ))}
        </BentoGrid>
      </div>
    </section>
  );
}
