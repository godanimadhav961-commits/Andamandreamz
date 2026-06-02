import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

export default function CTASection() {
  const navigate = useNavigate();
  return (
    <section className="relative py-32 overflow-hidden">
      {/* Background */}
      <div
        className="absolute inset-0 bg-cover bg-center bg-fixed"
        style={{
          backgroundImage:
            "url('https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=90')",
        }}
      />
      <div
        className="absolute inset-0"
        style={{
          background:
            "linear-gradient(135deg, hsla(200, 80%, 10%, 0.85) 0%, hsla(14, 80%, 30%, 0.7) 50%, hsla(40, 90%, 30%, 0.85) 100%)",
        }}
      />

      {/* Glow orbs */}
      <div
        className="absolute top-1/2 left-1/3 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl opacity-30"
        style={{ background: "hsl(var(--ocean-teal))" }}
      />
      <div
        className="absolute top-1/2 right-1/4 -translate-y-1/2 w-96 h-96 rounded-full blur-3xl opacity-20"
        style={{ background: "hsl(var(--gold))" }}
      />

      <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 1 }}
        >
          <span className="text-xs tracking-[0.3em] uppercase font-medium" style={{ color: "hsl(var(--gold-light))" }}>
            Your Paradise Awaits
          </span>
          <h2 className="font-display text-5xl md:text-7xl font-bold text-white mt-4 mb-6 leading-tight">
            Your Paradise{" "}
            <span className="italic" style={{ color: "hsl(var(--ocean-light))" }}>
              Is Waiting.
            </span>
          </h2>
          <p className="text-white/70 text-xl font-light max-w-2xl mx-auto mb-10 leading-relaxed">
            Stop dreaming about the perfect island getaway. Let us make it real —
            crafted to your wishes, delivered beyond expectations.
          </p>
          <motion.button
            onClick={() => navigate("/dream-trip")}
            whileHover={{ scale: 1.06 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-3 px-10 py-5 rounded-full font-semibold text-lg text-white transition-all duration-300"
            style={{
              background: "var(--gradient-sunset)",
              boxShadow: "0 0 40px hsla(40, 90%, 58%, 0.5), 0 20px 60px -10px hsla(14, 85%, 62%, 0.4)",
            }}
          >
            ✨ Build Your Dream Trip
          </motion.button>
          <p className="text-white/40 text-sm mt-4">
            Free consultation · No hidden charges · 100% customizable
          </p>
        </motion.div>
      </div>
    </section>
  );
}
