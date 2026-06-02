import { motion } from "framer-motion";
import { MessageCircle } from "lucide-react";
import { SiteConfig } from "@/config/siteConfig";
import { buildWhatsAppUrl, trackWhatsAppClick, type WhatsAppBookingContext } from "@/lib/whatsapp";

type Props = {
  context?: WhatsAppBookingContext;
  label?: string;
  variant?: "primary" | "ghost";
  className?: string;
};

/** Premium "Reserve via VIP Concierge" button — only renders when enabled in SiteConfig. */
export default function WhatsAppCTA({
  context,
  label = "Reserve via VIP Concierge",
  variant = "primary",
  className = "",
}: Props) {
  if (!SiteConfig.allowDirectWhatsAppBooking) return null;

  const href = buildWhatsAppUrl(context);
  const onClick = () => trackWhatsAppClick(context ?? {});

  if (variant === "ghost") {
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        onClick={onClick}
        className={`inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium border transition-all duration-300 hover:bg-muted ${className}`}
        style={{ borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
      >
        <MessageCircle size={15} className="text-[hsl(142,72%,42%)]" />
        {label}
      </a>
    );
  }

  return (
    <motion.a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onClick={onClick}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      className={`relative inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold text-white overflow-hidden ${className}`}
      style={{
        background: "linear-gradient(135deg, hsl(142, 72%, 29%), hsl(142, 72%, 42%))",
        boxShadow: "0 8px 24px hsla(142, 72%, 29%, 0.45)",
      }}
    >
      <motion.span
        animate={{ scale: [1, 1.15, 1] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="inline-flex"
      >
        <MessageCircle size={16} />
      </motion.span>
      <span>{label}</span>
    </motion.a>
  );
}