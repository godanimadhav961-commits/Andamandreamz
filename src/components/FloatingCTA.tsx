import { motion, AnimatePresence } from "framer-motion";
import { useState } from "react";
import { X, Check } from "lucide-react";

const travelStyles = [
  { id: "honeymoon", icon: "💑", label: "Honeymoon", desc: "Romantic private escapes" },
  { id: "family", icon: "👨‍👩‍👧‍👦", label: "Family", desc: "Fun for every age" },
  { id: "adventure", icon: "🤿", label: "Adventure", desc: "Dive deep, explore wild" },
  { id: "luxury", icon: "👑", label: "Luxury Escape", desc: "Ultra-premium everything" },
  { id: "solo", icon: "🧭", label: "Solo Explorer", desc: "Free-spirited journey" },
  { id: "group", icon: "🌍", label: "Group Trip", desc: "Meet amazing people" },
];

export default function FloatingCTA() {
  const [open, setOpen] = useState(false);
  const [selectedStyle, setSelectedStyle] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({ name: "", email: "", phone: "", dates: "", message: "" });
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setOpen(false);
      setSubmitted(false);
      setStep(1);
      setSelectedStyle(null);
      setForm({ name: "", email: "", phone: "", dates: "", message: "" });
    }, 2500);
  };

  return (
    <>
      {/* Floating button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 3, type: "spring", stiffness: 200 }}
        onClick={() => setOpen(true)}
        className="fixed bottom-8 right-6 z-50 flex items-center gap-3 px-6 py-4 rounded-full font-semibold text-white shadow-2xl"
        style={{
          background: "var(--gradient-sunset)",
          boxShadow: "0 8px 30px hsla(14,85%,62%,0.5), 0 0 60px hsla(40,90%,58%,0.2)",
        }}
        whileHover={{ scale: 1.07, boxShadow: "0 12px 40px hsla(14,85%,62%,0.7), 0 0 80px hsla(40,90%,58%,0.3)" }}
        whileTap={{ scale: 0.96 }}
      >
        <motion.span
          animate={{ rotate: [0, 15, -10, 0] }}
          transition={{ duration: 2, repeat: Infinity, delay: 4 }}
          className="text-xl"
        >
          ✈️
        </motion.span>
        <span className="hidden sm:inline">Plan My Trip</span>
        {/* Pulse ring */}
        <motion.div
          className="absolute inset-0 rounded-full pointer-events-none"
          animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          style={{ border: "2px solid hsla(14,85%,62%,0.5)" }}
        />
      </motion.button>

      {/* Modal */}
      <AnimatePresence>
        {open && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm"
              onClick={() => setOpen(false)}
            />

            {/* Centering wrapper */}
            <div
              className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
              onClick={() => setOpen(false)}
            >
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 40 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 40 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="relative w-full max-w-[560px] max-h-[92vh] my-auto rounded-3xl overflow-y-auto"
              style={{
                background: "hsl(210, 50%, 7%)",
                border: "1px solid hsla(186,62%,52%,0.25)",
                boxShadow: "0 40px 100px -20px hsla(200,80%,5%,0.8), 0 0 0 1px hsla(186,62%,52%,0.1)",
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="relative p-8 pb-0">
                <button
                  onClick={() => setOpen(false)}
                  className="absolute top-6 right-6 p-2 rounded-full glass text-white/60 hover:text-white transition-colors"
                >
                  <X size={18} />
                </button>
                <div className="text-xs tracking-[0.3em] uppercase mb-2" style={{ color: "hsl(var(--gold))" }}>
                  Free Consultation
                </div>
                <h2 className="font-display text-3xl font-bold text-white mb-1">
                  Plan Your Dream Trip
                </h2>
                <p className="text-white/50 text-sm font-light mb-6">
                  Tell us your dream, we'll craft the perfect expedition.
                </p>

                {/* Step indicator */}
                <div className="flex items-center gap-3 mb-8">
                  {[1, 2].map((s) => (
                    <div key={s} className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm font-semibold transition-all duration-300"
                        style={{
                          background: step >= s ? "var(--gradient-ocean)" : "hsla(186,62%,52%,0.1)",
                          color: step >= s ? "white" : "hsla(0,0%,100%,0.3)",
                          border: step >= s ? "none" : "1px solid hsla(186,62%,52%,0.2)",
                        }}
                      >
                        {step > s ? <Check size={14} /> : s}
                      </div>
                      <span className="text-xs text-white/40">{s === 1 ? "Travel Style" : "Your Details"}</span>
                      {s < 2 && <div className="w-8 h-px bg-white/10" />}
                    </div>
                  ))}
                </div>
              </div>

              <div className="p-8 pt-0">
                {submitted ? (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="text-center py-12"
                  >
                    <motion.div
                      animate={{ scale: [0, 1.2, 1] }}
                      transition={{ duration: 0.5 }}
                      className="text-6xl mb-4"
                    >
                      🎉
                    </motion.div>
                    <h3 className="font-display text-2xl font-bold text-white mb-2">We'll be in touch!</h3>
                    <p className="text-white/60">Our travel expert will reach out within 2 hours.</p>
                  </motion.div>
                ) : step === 1 ? (
                  <AnimatePresence mode="wait">
                    <motion.div
                      key="step1"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                    >
                      <p className="text-white/60 text-sm mb-5">Select your travel style:</p>
                      <div className="grid grid-cols-2 gap-3 mb-8">
                        {travelStyles.map((style) => (
                          <motion.button
                            key={style.id}
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => setSelectedStyle(style.id)}
                            className="p-4 rounded-2xl text-left transition-all duration-300 relative overflow-hidden"
                            style={{
                              background: selectedStyle === style.id
                                ? "hsla(186,62%,42%,0.2)"
                                : "hsla(186,62%,52%,0.05)",
                              border: `1px solid ${selectedStyle === style.id ? "hsla(186,62%,52%,0.6)" : "hsla(186,62%,52%,0.12)"}`,
                            }}
                          >
                            {selectedStyle === style.id && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="absolute top-2 right-2 w-4 h-4 rounded-full flex items-center justify-center"
                                style={{ background: "hsl(var(--ocean-teal))" }}
                              >
                                <Check size={10} color="white" />
                              </motion.div>
                            )}
                            <div className="text-2xl mb-2">{style.icon}</div>
                            <div className="text-white text-sm font-semibold">{style.label}</div>
                            <div className="text-white/40 text-xs">{style.desc}</div>
                          </motion.button>
                        ))}
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() => selectedStyle && setStep(2)}
                        disabled={!selectedStyle}
                        className="w-full py-4 rounded-full font-semibold text-white transition-all duration-300 disabled:opacity-40"
                        style={{ background: "var(--gradient-ocean)" }}
                      >
                        Continue → Fill Your Details
                      </motion.button>
                    </motion.div>
                  </AnimatePresence>
                ) : (
                  <AnimatePresence mode="wait">
                    <motion.form
                      key="step2"
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -20 }}
                      transition={{ duration: 0.3 }}
                      onSubmit={handleSubmit}
                      className="space-y-4"
                    >
                      {[
                        { key: "name", label: "Full Name", placeholder: "Your name", type: "text" },
                        { key: "email", label: "Email Address", placeholder: "your@email.com", type: "email" },
                        { key: "phone", label: "WhatsApp Number", placeholder: "+91 98765 43210", type: "tel" },
                        { key: "dates", label: "Preferred Travel Dates", placeholder: "e.g. March 15–22, 2026", type: "text" },
                      ].map(({ key, label, placeholder, type }) => (
                        <motion.div
                          key={key}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: ["name","email","phone","dates"].indexOf(key) * 0.08 }}
                        >
                          <label className="block text-white/60 text-xs tracking-wider uppercase mb-1.5">{label}</label>
                          <input
                            type={type}
                            placeholder={placeholder}
                            value={form[key as keyof typeof form]}
                            onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                            required
                            className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder:text-white/25 focus:outline-none focus:ring-1 transition-all duration-300"
                            style={{
                              background: "hsla(186,62%,52%,0.06)",
                              border: "1px solid hsla(186,62%,52%,0.15)",
                            }}
                            onFocus={(e) => e.currentTarget.style.borderColor = "hsla(186,62%,52%,0.5)"}
                            onBlur={(e) => e.currentTarget.style.borderColor = "hsla(186,62%,52%,0.15)"}
                          />
                        </motion.div>
                      ))}
                      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.32 }}>
                        <label className="block text-white/60 text-xs tracking-wider uppercase mb-1.5">Special Requests</label>
                        <textarea
                          placeholder="Tell us your dream experience..."
                          value={form.message}
                          onChange={(e) => setForm({ ...form, message: e.target.value })}
                          rows={3}
                          className="w-full px-4 py-3 rounded-xl text-sm text-white placeholder:text-white/25 focus:outline-none resize-none transition-all duration-300"
                          style={{
                            background: "hsla(186,62%,52%,0.06)",
                            border: "1px solid hsla(186,62%,52%,0.15)",
                          }}
                          onFocus={(e) => e.currentTarget.style.borderColor = "hsla(186,62%,52%,0.5)"}
                          onBlur={(e) => e.currentTarget.style.borderColor = "hsla(186,62%,52%,0.15)"}
                        />
                      </motion.div>

                      <div className="flex gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => setStep(1)}
                          className="px-6 py-3 rounded-full text-sm text-white/60 border transition-all hover:text-white"
                          style={{ borderColor: "hsla(186,62%,52%,0.2)" }}
                        >
                          ← Back
                        </button>
                        <motion.button
                          whileHover={{ scale: 1.03 }}
                          whileTap={{ scale: 0.97 }}
                          type="submit"
                          className="flex-1 py-3 rounded-full font-semibold text-white"
                          style={{ background: "var(--gradient-sunset)" }}
                        >
                          ✨ Submit & Get Free Quote
                        </motion.button>
                      </div>
                      <p className="text-white/30 text-xs text-center">No charges · No spam · 100% private</p>
                    </motion.form>
                  </AnimatePresence>
                )}
              </div>
            </motion.div>
            </div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
