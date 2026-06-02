import { useState } from "react";
import { motion } from "framer-motion";
import { Phone, Mail, MapPin, Clock, Check, MessageCircle } from "lucide-react";
import PageShell from "@/components/PageShell";
import SEOHelmet from "@/components/SEOHelmet";
import { toast } from "@/hooks/use-toast";

// Letter-by-letter cascade with gradient sweep — distinct hero animation for Contact
function AnimatedContactTitle() {
  const text = "Let's plan something unforgettable.";
  const letters = text.split("");
  return (
    <span className="relative inline-block">
      {letters.map((ch, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 24, filter: "blur(8px)" }}
          animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
          transition={{ delay: 0.35 + i * 0.025, duration: 0.55, ease: "easeOut" }}
          className="inline-block"
          style={{ whiteSpace: ch === " " ? "pre" : "normal" }}
        >
          {ch}
        </motion.span>
      ))}
      <motion.span
        initial={{ x: "-110%", opacity: 0 }}
        animate={{ x: "110%", opacity: [0, 1, 0] }}
        transition={{ delay: 1.4, duration: 1.4, ease: "easeInOut" }}
        className="pointer-events-none absolute inset-0"
        style={{
          background: "linear-gradient(110deg, transparent 30%, hsla(40,90%,75%,0.55) 50%, transparent 70%)",
          mixBlendMode: "overlay",
        }}
      />
    </span>
  );
}

const channels = [
  {
    icon: Phone,
    label: "Call us",
    value: "+91 99332 02248",
    sub: "Mon–Sat · 9am to 6pm IST",
    href: "tel:+919933202248",
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Chat instantly",
    sub: "Fastest response — usually under 10 minutes",
    href: "https://wa.me/919933202248",
  },
  {
    icon: Mail,
    label: "Email",
    value: "hello@andamanfiesta.com",
    sub: "We reply within 24 hours",
    href: "mailto:hello@andamanfiesta.com",
  },
  {
    icon: MapPin,
    label: "Visit us",
    value: "Aberdeen Bazaar, Port Blair",
    sub: "Andaman & Nicobar Islands · 744101",
    href: "https://maps.google.com/?q=Aberdeen+Bazaar+Port+Blair",
  },
];

export default function Contact() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "Custom itinerary", message: "" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      toast({ title: "Please complete the required fields." });
      return;
    }
    setSubmitted(true);
  };

  return (
    <>
      <SEOHelmet
        title="Contact Andaman Fiesta | Book Your Andaman Vacation"
        description="Contact Andaman Fiesta for custom packages, group bookings, or special requests. Call, WhatsApp or email us — replies within 24 hours."
        path="/contact"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Contact", path: "/contact" },
        ]}
        jsonLd={{
          "@context": "https://schema.org",
          "@type": "ContactPage",
          name: "Contact Andaman Fiesta",
          description: "Reach Andaman Fiesta for bookings, custom itineraries and travel questions.",
        }}
      />
      <PageShell
        eyebrow="Say Hello"
        title="Let's plan something unforgettable."
        titleNode={<AnimatedContactTitle />}
        subtitle="Tell us when you'd like to travel and what you'd love to do — we'll come back with a fully personal itinerary, usually within 24 hours."
        heroImage="https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=1920&q=90"
      >
        <section className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-5 gap-12">
          {/* Form */}
          <div className="lg:col-span-3">
            <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">Send a message</span>
            <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-8">Tell us about your dream trip</h2>

            {submitted ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="rounded-3xl p-10 text-center border border-border bg-card shadow-card"
              >
                <div
                  className="w-16 h-16 mx-auto rounded-full flex items-center justify-center mb-5"
                  style={{ background: "var(--gradient-ocean)" }}
                >
                  <Check size={28} className="text-white" />
                </div>
                <h3 className="font-display text-2xl font-bold mb-2">Message received 🌴</h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Our Andaman experts will reach out within 24 hours with a personalised plan.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <Field label="Full name *">
                    <input
                      value={form.name}
                      onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                      className="w-full px-5 py-3.5 rounded-2xl border bg-card text-sm focus:outline-none focus:border-primary"
                      style={{ borderColor: "hsl(var(--border))" }}
                    />
                  </Field>
                  <Field label="Email *">
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                      className="w-full px-5 py-3.5 rounded-2xl border bg-card text-sm focus:outline-none focus:border-primary"
                      style={{ borderColor: "hsl(var(--border))" }}
                    />
                  </Field>
                </div>
                <div className="grid md:grid-cols-2 gap-4">
                  <Field label="Phone">
                    <input
                      type="tel"
                      value={form.phone}
                      onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                      className="w-full px-5 py-3.5 rounded-2xl border bg-card text-sm focus:outline-none focus:border-primary"
                      style={{ borderColor: "hsl(var(--border))" }}
                    />
                  </Field>
                  <Field label="Subject">
                    <select
                      value={form.subject}
                      onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
                      className="w-full px-5 py-3.5 rounded-2xl border bg-card text-sm focus:outline-none focus:border-primary"
                      style={{ borderColor: "hsl(var(--border))" }}
                    >
                      <option>Custom itinerary</option>
                      <option>Group booking</option>
                      <option>Honeymoon package</option>
                      <option>Existing booking</option>
                      <option>Press / partnerships</option>
                    </select>
                  </Field>
                </div>
                <Field label="Tell us about your dream trip *">
                  <textarea
                    rows={6}
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder="When would you like to travel? How many guests? Any must-do experiences?"
                    className="w-full px-5 py-3.5 rounded-2xl border bg-card text-sm focus:outline-none focus:border-primary resize-none"
                    style={{ borderColor: "hsl(var(--border))" }}
                  />
                </Field>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 px-8 py-4 rounded-full font-semibold text-white transition-all duration-300 hover:scale-105"
                  style={{ background: "var(--gradient-sunset)", boxShadow: "var(--shadow-gold)" }}
                >
                  ✨ Send my request
                </button>
              </form>
            )}
          </div>

          {/* Channels */}
          <aside className="lg:col-span-2 space-y-4">
            <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">Reach us directly</span>
            <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-6">Other ways to talk</h2>
            {channels.map((c, i) => (
              <motion.a
                key={c.label}
                href={c.href}
                target={c.href.startsWith("http") ? "_blank" : undefined}
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.08 }}
                className="flex items-start gap-4 p-5 rounded-2xl border border-border bg-card card-hover"
              >
                <div
                  className="w-11 h-11 rounded-2xl flex-shrink-0 flex items-center justify-center"
                  style={{ background: "var(--gradient-ocean)" }}
                >
                  <c.icon size={18} className="text-white" />
                </div>
                <div>
                  <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground mb-0.5">{c.label}</div>
                  <div className="font-display text-lg font-semibold">{c.value}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{c.sub}</div>
                </div>
              </motion.a>
            ))}

            <div
              className="rounded-2xl p-5 border flex items-start gap-3 mt-6"
              style={{
                borderColor: "hsla(var(--coral) / 0.3)",
                background: "hsla(var(--coral) / 0.05)",
              }}
            >
              <Clock size={18} style={{ color: "hsl(var(--coral))" }} className="mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <div className="font-semibold mb-0.5">24/7 in-trip support</div>
                <div className="text-muted-foreground">
                  Guests on tour get a dedicated WhatsApp line — any time, any island.
                </div>
              </div>
            </div>
          </aside>
        </section>
      </PageShell>
    </>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-xs font-semibold tracking-wider uppercase text-muted-foreground mb-2 block">{label}</span>
      {children}
    </label>
  );
}