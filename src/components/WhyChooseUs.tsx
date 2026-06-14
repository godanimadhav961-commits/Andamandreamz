import { useEffect, useRef, useState } from "react";
import { motion, useInView } from "framer-motion";

const features = [
  {
    icon: "🌊",
    title: "Local Andaman Experts",
    desc: "Born and raised — we know every hidden cove, secret beach and coral trail.",
  },
  {
    icon: "✈️",
    title: "End-to-End Planning",
    desc: "From flights to final sunset — we handle every detail flawlessly.",
  },
  {
    icon: "🏨",
    title: "Premium Resort Partnerships",
    desc: "Exclusive tie-ups with luxury resorts, boutique stays and overwater villas.",
  },
  {
    icon: "🛥",
    title: "Private Island Experiences",
    desc: "Charter private boats and access untouched islands inaccessible to most.",
  },
  {
    icon: "⭐",
    title: "5-Star Satisfaction",
    desc: "4.9 stars across 12,000+ trips. Your dream vacation, guaranteed.",
  },
  {
    icon: "🐠",
    title: "Marine Life Experts",
    desc: "Certified dive instructors and marine biologists on every underwater tour.",
  },
];

function AnimatedCounter({ target, suffix = "" }: { target: number; suffix?: string }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const start = 0;
    const duration = 2000;
    const step = (timestamp: number, startTime: number) => {
      const progress = Math.min((timestamp - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.floor(eased * target));
      if (progress < 1) requestAnimationFrame((ts) => step(ts, startTime));
    };
    requestAnimationFrame((ts) => step(ts, ts));
  }, [inView, target]);

  return (
    <span ref={ref}>
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

export default function WhyChooseUs() {
  return (
    <section id="packages" className="py-24 relative overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0"
        style={{ background: "var(--gradient-ocean)" }}
      />
      <div className="absolute inset-0 opacity-10">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage:
              "url('https://images.unsplash.com/photo-1518020382113-a7e8fc38eac9?w=1920&q=60')",
          }}
        />
      </div>

      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: "hsl(var(--gold))" }}>
            Why Travel With Us
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-white mt-3 mb-4">
            The Andaman Difference
          </h2>
          <p className="text-white/70 max-w-xl mx-auto text-lg font-light">
            We don't just plan vacations — we craft once-in-a-lifetime experiences.
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-8 mb-16 max-w-2xl mx-auto">
          {[
            { target: 12000, suffix: "+", label: "Families Served" },
            { target: 17, suffix: " Yrs", label: "of Excellence" },
            { target: 4.9, suffix: "/5", label: "Google Rating" },
          ].map((stat) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="text-center"
            >
              <div className="font-display text-4xl md:text-5xl font-bold" style={{ color: "hsl(var(--gold))" }}>
                {typeof stat.target === "number" && stat.target % 1 === 0 ? (
                  <AnimatedCounter target={stat.target} suffix={stat.suffix} />
                ) : (
                  <span>{stat.target}{stat.suffix}</span>
                )}
              </div>
              <div className="text-white/60 text-sm mt-1 tracking-wider uppercase">
                {stat.label}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Features Grid */}
        <motion.div 
          variants={{
            hidden: { opacity: 0 },
            show: {
              opacity: 1,
              transition: {
                staggerChildren: 0.15
              }
            }
          }}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {features.map((feat) => (
            <motion.div
              key={feat.title}
              variants={{
                hidden: { opacity: 0, y: 30 },
                show: { opacity: 1, y: 0, transition: { duration: 0.6 } }
              }}
              className="glass rounded-2xl p-6 group hover:glow-teal transition-all duration-400 card-hover"
              style={{ border: "1px solid hsla(186, 62%, 72%, 0.2)" }}
            >
              <div className="text-3xl mb-4">{feat.icon}</div>
              <h3 className="font-display text-xl font-semibold text-white mb-2">
                {feat.title}
              </h3>
              <p className="text-white/65 text-sm leading-relaxed">{feat.desc}</p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
