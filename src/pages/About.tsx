import { motion, useScroll, useTransform } from "framer-motion";
import { Award, Heart, Shield, Users, Leaf, Globe, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useRef, useState } from "react";
import PageShell from "@/components/PageShell";
import SEOHelmet from "@/components/SEOHelmet";

// Word-by-word reveal with shimmering gold underline — distinct from home's animation
function AnimatedAboutTitle() {
  const line1 = ["Born", "on", "the", "islands."];
  const line2 = ["Built", "for", "travellers", "who", "want", "more."];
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
              backgroundImage: i >= 2 ? "linear-gradient(90deg, hsl(var(--gold-light)), hsl(var(--gold)), hsl(var(--coral)))" : undefined,
              WebkitTextFillColor: i >= 2 ? "transparent" : undefined,
            }}
          >
            {w}
          </motion.span>
        ))}
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.6, duration: 1.1, ease: "easeOut" }}
          className="absolute -bottom-2 left-0 h-[3px] w-[55%] origin-left rounded-full"
          style={{ background: "linear-gradient(90deg, hsl(var(--gold)), transparent)" }}
        />
      </span>
    </span>
  );
}

const values = [
  {
    icon: Heart,
    title: "Customer Satisfaction",
    body: "Our 'Born and Raised' islander advantage ensures every traveler receives personalized care that goes beyond standard tourism.",
  },
  {
    icon: Shield,
    title: "Integrity",
    body: "A legacy of trust since 2008. We maintain transparent pricing and honest commitments to our guests and partners.",
  },
  {
    icon: Award,
    title: "Excellence",
    body: "Delivering unparalleled travel experiences that highlight the unique charm of the Andaman Islands with every detail.",
  },
  {
    icon: Leaf,
    title: "Sustainability",
    body: "Deeply committed to protecting our home's fragile ecosystem through eco-conscious practices and reef-positive travel.",
  },
  {
    icon: Sparkles,
    title: "Innovation",
    body: "Continuously evolving our offerings, from Seakart adventures to underwater sea walks, to keep the island magic fresh.",
  },
];

const stats = [
  { label: "Years of Legacy", value: "17+" },
  { label: "Families Served", value: "12,000+" },
  { label: "Google Rating", value: "4.9★" },
  { label: "On-Ground Support", value: "24/7" },
];

const milestones = [
  { year: "2008", tag: "Legacy", icon: "🏛️", title: "Founded in Port Blair", body: "Andaman Fiesta was born with a mission to deliver unparalleled travel experiences.", detail: "Started as a small local team with a deep connection to the islands, we focused on providing authentic hospitality that only native islanders could offer." },
  { year: "2015", tag: "Innovation", icon: "🚤", title: "Adventure Pioneer", body: "Introduced advanced water sports and curated activity clusters.", detail: "We were among the first to standardize high-safety protocols for Shore-Diving and Boat Diving, making world-class adventure accessible to families." },
  { year: "2019", tag: "Sustainability", icon: "🌿", title: "Eco-Focus Initiative", body: "Formalized our commitment to sustainable island tourism.", detail: "Launched partnerships for reef protection and plastic-free travel modules, ensuring the Emerald Isles remain pristine for future generations." },
  { year: "2024", tag: "Excellence", icon: "✨", title: "17+ Years of Service", body: "Continuing the vision to be the most trusted tour operator.", detail: "With over 12,000 families served and a 4.9/5 rating, our 'Islander Home' narrative continues to guide every journey we craft." },
];

export default function About() {
  return (
    <>
      <SEOHelmet
        title="About Andaman Fiesta | Licensed Tour Operator in Andaman"
        description="Learn about Andaman Fiesta — a licensed Andaman tour operator since 2008 crafting authentic, island experiences from our Port Blair headquarters."
        path="/about"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "About", path: "/about" },
        ]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "AboutPage",
          name: "About Andaman Fiesta",
          description: "Story, mission, vision, and core values of Andaman Fiesta — a trusted tour operator based in Port Blair, Andaman & Nicobar Islands since 2008.",
        }}
      />
      <PageShell
        eyebrow="Our Legacy"
        title="Born on the islands. Built for travellers who want more."
        titleNode={<AnimatedAboutTitle />}
        subtitle="Since 2008, we've been sharing the unique charm of the Andaman Islands through the eyes of those who call them home."
        heroImage="https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1920&q=90"
      >
        {/* Intro */}
        <section className="max-w-4xl mx-auto px-6 py-20">
          <div className="grid md:grid-cols-4 gap-8 mb-16">
            {stats.map((s, i) => (
              <motion.div
                key={s.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="text-center"
              >
                <div
                  className="font-display text-4xl md:text-5xl font-bold mb-2"
                  style={{ color: "hsl(var(--gold))" }}
                >
                  {s.value}
                </div>
                <div className="text-xs tracking-[0.2em] uppercase text-muted-foreground">{s.label}</div>
              </motion.div>
            ))}
          </div>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
            className="prose prose-lg max-w-none text-foreground"
          >
            <p className="text-lg md:text-xl leading-relaxed text-foreground/80 font-light text-center mb-12 italic">
              "To deliver unparalleled travel experiences that highlight the unique charm of the Andaman Islands."
            </p>
            <p className="text-lg leading-relaxed text-foreground/70 font-light">
              Planning a romantic getaway or a family expedition? Andaman Fiesta was born from a deep-rooted love for our island home. From the heart of Port Blair and its historic monuments to the farthest hidden gems, we have conducted tours since 2008. As native islanders, we don't just guide you; we welcome you into our community.
            </p>
            <p className="text-lg leading-relaxed text-foreground/70 font-light mt-6">
              Headquartered in Port Blair, we've spent 17+ years perfecting the art of island travel. Whether it's the heritage of the Cellular Jail or the adventure of the deep sea, we ensure every detail is handled with integrity and excellence, just as we have since 2008.
            </p>
          </motion.div>
        </section>

        {/* Values — alternating cinematic cards */}
        <section className="relative py-24 overflow-hidden" style={{ background: "var(--gradient-ocean)" }}>
          <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1518837695005-2083093ee35b?w=1600&q=60')", backgroundSize: "cover" }} />
          <div className="relative max-w-7xl mx-auto px-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <span className="inline-flex items-center gap-2 text-xs tracking-[0.3em] uppercase font-medium" style={{ color: "hsl(var(--gold))" }}>
                <Sparkles size={14} /> What we stand for
              </span>
              <h2 className="font-display text-4xl md:text-6xl font-bold mt-4 text-white">
                Four promises.<br />
                <span style={{ background: "var(--gradient-sunset)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
                  Zero compromises.
                </span>
              </h2>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-5 md:gap-6">
              {values.map((v, i) => (
                <motion.div
                  key={v.title}
                  initial={{ opacity: 0, y: 60 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.7, delay: i * 0.12, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -8 }}
                  className="group relative rounded-3xl p-8 md:p-10 overflow-hidden glass"
                  style={{ border: "1px solid hsla(186,62%,72%,0.18)" }}
                >
                  {/* big watermark number */}
                  <div
                    className="absolute -top-6 -right-2 font-display text-[140px] md:text-[180px] font-bold leading-none pointer-events-none select-none transition-opacity duration-500 opacity-[0.06] group-hover:opacity-[0.14]"
                    style={{ color: "hsl(var(--gold))" }}
                  >
                    0{i + 1}
                  </div>
                  {/* glow on hover */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{ background: "radial-gradient(600px circle at 20% 0%, hsla(186,62%,52%,0.18), transparent 40%)" }}
                  />
                  <div className="relative">
                    <div
                      className="w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-transform duration-500 group-hover:scale-110 group-hover:rotate-3"
                      style={{ background: "var(--gradient-sunset)", boxShadow: "var(--shadow-gold)" }}
                    >
                      <v.icon size={22} className="text-white" />
                    </div>
                    <h3 className="font-display text-2xl md:text-3xl font-bold text-white mb-3">{v.title}</h3>
                    <p className="text-white/70 leading-relaxed text-[15px]">{v.body}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Timeline — vertical journey with scroll-driven gradient line */}
        <TimelineSection milestones={milestones} />

        {/* Awards / trust */}
        <section className="bg-muted/30 border-t border-border py-20">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <Award size={36} className="mx-auto mb-4" style={{ color: "hsl(var(--gold))" }} />
            <h2 className="font-display text-3xl md:text-4xl font-bold mb-3">Licensed. Insured. Loved.</h2>
            <p className="text-muted-foreground max-w-2xl mx-auto leading-relaxed mb-8">
              Government of India tour operator licence · IATO member · PADI dive partner ·
              Full third-party guest insurance · ISO certified for safety standards.
            </p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold text-white transition-all duration-300 hover:scale-105"
              style={{ background: "var(--gradient-sunset)", boxShadow: "var(--shadow-gold)" }}
            >
              <Users size={16} /> Talk to our team
            </Link>
          </div>
        </section>
      </PageShell>
    </>
  );
}

type Milestone = { year: string; tag: string; icon: string; title: string; body: string; detail: string };

function TimelineSection({ milestones }: { milestones: Milestone[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 30%"],
  });
  const lineHeight = useTransform(scrollYProgress, [0, 1], ["0%", "100%"]);

  return (
    <section ref={ref} className="relative py-24 bg-background overflow-hidden">
      {/* ambient blobs */}
      <div className="absolute top-1/4 -left-32 w-96 h-96 rounded-full opacity-20 blur-3xl" style={{ background: "hsl(var(--ocean-teal))" }} />
      <div className="absolute bottom-1/4 -right-32 w-96 h-96 rounded-full opacity-20 blur-3xl" style={{ background: "hsl(var(--gold))" }} />

      <div className="relative max-w-5xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-20"
        >
          <span className="inline-flex items-center gap-2 text-xs tracking-[0.3em] uppercase text-primary font-medium">
            <Sparkles size={14} /> Our journey
          </span>
          <h2 className="font-display text-4xl md:text-6xl font-bold mt-4">
            A decade,<br />
            <span style={{ background: "var(--gradient-ocean)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>
              one tide at a time.
            </span>
          </h2>
          <p className="text-muted-foreground mt-4 text-sm tracking-wider">Tap any milestone to read the story behind it.</p>
        </motion.div>

        <div className="relative">
          {/* base line */}
          <div
            className="absolute left-5 md:left-1/2 top-0 bottom-0 w-[2px] md:-translate-x-1/2"
            style={{ background: "hsl(var(--border))" }}
          />
          {/* animated progress line */}
          <motion.div
            className="absolute left-5 md:left-1/2 top-0 w-[2px] md:-translate-x-1/2 origin-top"
            style={{
              height: lineHeight,
              background: "var(--gradient-sunset)",
              boxShadow: "0 0 20px hsla(45,90%,55%,0.5)",
            }}
          />

          <div className="space-y-16 md:space-y-24">
            {milestones.map((m, i) => (
              <MilestoneRow key={m.year} m={m} index={i} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function MilestoneRow({ m, index }: { m: Milestone; index: number }) {
  const isLeft = index % 2 === 0;
  const [open, setOpen] = useState(false);

  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-100px" }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className={`relative flex items-center ${isLeft ? "md:flex-row" : "md:flex-row-reverse"}`}
    >
      {/* pulsing dot */}
      <div className="absolute left-5 md:left-1/2 -translate-x-1/2 z-10">
        {/* outer pulse rings */}
        <motion.div
          className="absolute inset-0 -m-2 rounded-full"
          style={{ background: "hsla(45,90%,55%,0.35)" }}
          animate={{ scale: [1, 1.9, 1], opacity: [0.55, 0, 0.55] }}
          transition={{ duration: 2.4, repeat: Infinity, ease: "easeOut", delay: index * 0.25 }}
        />
        <motion.div
          initial={{ scale: 0 }}
          whileInView={{ scale: 1 }}
          viewport={{ once: true }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="relative w-7 h-7 rounded-full flex items-center justify-center text-xs"
          style={{ background: "var(--gradient-sunset)", boxShadow: "0 0 24px hsla(45,90%,55%,0.6)" }}
        >
          <span className="text-[11px]">{m.icon}</span>
        </motion.div>
      </div>

      {/* card */}
      <div className={`pl-14 md:pl-0 w-full md:w-[calc(50%-2.5rem)] ${isLeft ? "md:pr-10 md:text-right" : "md:pl-10"}`}>
        <motion.button
          type="button"
          onClick={() => setOpen((o) => !o)}
          whileHover={{ scale: 1.02, y: -4 }}
          transition={{ duration: 0.3 }}
          className="text-left inline-block w-full rounded-2xl p-6 md:p-7 bg-card border border-border shadow-lg hover:shadow-2xl hover:border-primary/40 transition-all cursor-pointer"
        >
          <div className={`flex items-center gap-2 mb-2 ${isLeft ? "md:justify-end" : ""}`}>
            <span className="text-[10px] tracking-[0.25em] uppercase px-2.5 py-1 rounded-full font-semibold"
              style={{ background: "hsla(45,90%,55%,0.12)", color: "hsl(var(--gold))" }}>
              {m.tag}
            </span>
          </div>
          <div
            className="font-display text-3xl md:text-4xl font-bold mb-2"
            style={{ background: "var(--gradient-sunset)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}
          >
            {m.year}
          </div>
          <h3 className="font-display text-xl md:text-2xl font-bold mb-2">{m.title}</h3>
          <p className="text-muted-foreground leading-relaxed text-sm md:text-[15px]">{m.body}</p>

          <motion.div
            initial={false}
            animate={{ height: open ? "auto" : 0, opacity: open ? 1 : 0, marginTop: open ? 16 : 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="overflow-hidden"
          >
            <div className={`pt-4 border-t border-border text-sm leading-relaxed text-foreground/75 ${isLeft ? "md:text-right" : ""}`}>
              {m.detail}
            </div>
          </motion.div>

          <div className={`mt-4 text-[11px] tracking-widest uppercase font-medium text-primary/70 flex items-center gap-1.5 ${isLeft ? "md:justify-end" : ""}`}>
            {open ? "Hide story" : "Read story"}
            <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.3 }}>↓</motion.span>
          </div>
        </motion.button>
      </div>

      {/* spacer */}
      <div className="hidden md:block w-[calc(50%-2.5rem)]" />
    </motion.div>
  );
}