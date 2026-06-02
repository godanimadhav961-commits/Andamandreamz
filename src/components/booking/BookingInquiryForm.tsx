import { motion } from "framer-motion";
import { Send, User, Phone, Mail, MessageSquare } from "lucide-react";
import { useState } from "react";
import { toast } from "@/hooks/use-toast";

export default function BookingInquiryForm({ service }: { service: string }) {
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      toast({
        title: "Inquiry Sent!",
        description: `We've received your request for ${service}. Our concierge will contact you shortly.`,
      });
    }, 1500);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      whileInView={{ opacity: 1, scale: 1 }}
      viewport={{ once: true }}
      className="bg-card rounded-[48px] p-8 md:p-12 border border-border shadow-2xl relative overflow-hidden"
    >
      <div className="absolute top-0 right-0 p-12 opacity-[0.03] pointer-events-none">
        <Send size={240} />
      </div>
      
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        <div>
          <span className="text-xs tracking-[0.3em] uppercase text-primary font-bold mb-4 block">Reservation Desk</span>
          <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Request a Priority Booking.</h2>
          <p className="text-muted-foreground text-lg mb-8 leading-relaxed">
            Need a specific ferry seat or a premium vehicle? Tell us your requirements and we'll handle the logistics with priority access.
          </p>
          <div className="space-y-4">
            <div className="flex items-center gap-4 text-sm font-medium">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <Phone size={18} />
              </div>
              <span>24/7 Priority Support</span>
            </div>
            <div className="flex items-center gap-4 text-sm font-medium">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                <MessageSquare size={18} />
              </div>
              <span>WhatsApp Updates</span>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Name</label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input required type="text" placeholder="John Doe" className="w-full pl-11 pr-4 py-3 rounded-xl bg-muted/50 border-none focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
              </div>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Phone</label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" size={16} />
                <input required type="tel" placeholder="+91 00000 00000" className="w-full pl-11 pr-4 py-3 rounded-xl bg-muted/50 border-none focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm" />
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="text-xs font-bold uppercase tracking-widest text-muted-foreground">Requirements</label>
            <textarea required rows={3} placeholder={`Tell us about your ${service} needs...`} className="w-full px-4 py-3 rounded-xl bg-muted/50 border-none focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm resize-none"></textarea>
          </div>
          <button
            disabled={loading}
            className="w-full py-4 rounded-xl bg-primary text-white font-bold text-sm shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-2"
          >
            {loading ? "Sending..." : "Send Inquiry →"}
          </button>
        </form>
      </div>
    </motion.div>
  );
}
