import { motion } from "framer-motion";
import { Instagram, Facebook, Youtube, Twitter, Mail, Phone, MapPin, Send } from "lucide-react";
import { Link } from "react-router-dom";
import { GoldBadge } from "@/components/ui/GoldBadge";
import { useState } from "react";
import { SiteConfig } from "@/config/siteConfig";
import { toast } from "sonner";

const exploreLinks = [
  { label: "Havelock Island", href: "/sightseeing/havelock-island" },
  { label: "Neil Island", href: "/sightseeing/neil-island" },
  { label: "Radhanagar Beach", href: "/sightseeing/radhanagar-beach" },
  { label: "Ross Island", href: "/sightseeing/ross-island" },
  { label: "Cellular Jail", href: "/sightseeing/cellular-jail" },
  { label: "Scuba Diving", href: "/sightseeing/scuba-diving" },
];

const quickLinks = [
  { label: "Ferry Services", href: "/ferry" },
  { label: "Rent A Car", href: "/rentals" },
  { label: "Blog & Island Stories", href: "/blog" },
  { label: "About Andaman Fiesta", href: "/about" },
  { label: "Contact Us", href: "/contact" },
  { label: "Build Your Trip", href: "/dream-trip" },
];

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const socials = [
    { Icon: Instagram, href: SiteConfig.socialLinks.instagram, label: "Instagram" },
    { Icon: Facebook, href: SiteConfig.socialLinks.facebook, label: "Facebook" },
    { Icon: Youtube, href: SiteConfig.socialLinks.youtube, label: "YouTube" },
    { Icon: Twitter, href: SiteConfig.socialLinks.twitter, label: "X / Twitter" },
  ];

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes("@")) {
      toast.error("Please enter a valid email address.");
      return;
    }
    setSubscribing(true);
    await new Promise((r) => setTimeout(r, 800));
    toast.success("🌊 Welcome aboard! Exclusive island stories are on their way.");
    setEmail("");
    setSubscribing(false);
  };

  return (
    <footer
      id="contact"
      className="relative pt-16 pb-8 overflow-hidden"
      style={{ background: "hsl(210, 50%, 6%)" }}
    >
      {/* Top border glow */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: "var(--gradient-ocean)" }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
          {/* Brand — spans 2 cols on large */}
          <div className="sm:col-span-2 lg:col-span-1">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-3xl">{SiteConfig.brand.logoEmoji}</span>
              <div>
                <div className="font-display font-bold text-xl text-white">{SiteConfig.shortName}</div>
                <div className="text-[10px] tracking-[0.2em] uppercase text-white/40">
                  {SiteConfig.brand.eyebrow}
                </div>
              </div>
            </div>
            <p className="text-white/50 leading-relaxed mb-5 text-sm font-light">
              {SiteConfig.seo.description}
            </p>
            <div className="flex flex-wrap gap-2 mb-5">
              <GoldBadge text="Partner of Andaman Tourism Board" />
              <GoldBadge text="IATO & TAAI Member" />
            </div>
            <div className="flex gap-3">
              {socials.map(({ Icon, href, label }, i) => (
                <a
                  key={i}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="p-2.5 rounded-full glass border border-white/10 text-white/60 hover:text-white hover:glow-teal transition-all duration-300"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Explore */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Explore
            </h4>
            <ul className="space-y-2.5">
              {exploreLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-white/50 hover:text-primary transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Quick Links
            </h4>
            <ul className="space-y-2.5">
              {quickLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.href}
                    className="text-white/50 hover:text-primary transition-colors text-sm"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <h4 className="font-display font-semibold text-white mb-4 text-sm uppercase tracking-wider">
              Get in Touch
            </h4>
            <ul className="space-y-3 mb-6">
              <li>
                <a
                  href={`tel:${SiteConfig.contact.phoneDisplay.replace(/\s/g, "")}`}
                  className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm"
                >
                  <Phone size={14} className="text-primary flex-shrink-0" />
                  {SiteConfig.contact.phoneDisplay}
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${SiteConfig.contact.email}`}
                  className="flex items-center gap-2 text-white/50 hover:text-white transition-colors text-sm"
                >
                  <Mail size={14} className="text-primary flex-shrink-0" />
                  {SiteConfig.contact.email}
                </a>
              </li>
              <li className="flex items-start gap-2 text-white/50 text-sm">
                <MapPin size={14} className="text-primary mt-0.5 flex-shrink-0" />
                {SiteConfig.contact.address}
              </li>
              <li>
                <a
                  href={`tel:${SiteConfig.contact.emergency?.replace(/\s/g, "") ?? ""}`}
                  className="flex items-center gap-2 text-sm hover:opacity-90 transition-opacity"
                >
                  <Phone size={14} style={{ color: "hsl(var(--coral))" }} className="flex-shrink-0" />
                  <span style={{ color: "hsl(var(--coral))" }}>
                    Emergency: {SiteConfig.contact.emergency}
                  </span>
                </a>
              </li>
            </ul>

            {/* Newsletter */}
            <div>
              <p className="text-white/40 text-xs mb-3 uppercase tracking-wider">
                Island Stories &amp; Exclusive Deals
              </p>
              <form onSubmit={handleSubscribe} className="flex gap-2">
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 min-w-0 px-3 py-2.5 rounded-full text-sm bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  type="submit"
                  disabled={subscribing}
                  aria-label="Subscribe to newsletter"
                  className="px-3 py-2.5 rounded-full text-sm font-medium text-white transition-all duration-300 hover:scale-105 disabled:opacity-60 flex-shrink-0"
                  style={{ background: "var(--gradient-ocean)" }}
                >
                  <Send size={15} />
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-center">
          <p className="text-white/30 text-xs sm:text-sm">
            © {new Date().getFullYear()} {SiteConfig.companyName}. All rights reserved.
          </p>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="font-display italic text-base sm:text-lg"
            style={{ color: "hsl(var(--ocean-light))" }}
          >
            "Andaman isn't just a destination — it's a feeling."
          </motion.p>
          <div className="flex items-center gap-3 text-white/30 text-xs sm:text-sm">
            <Link to="/about" className="hover:text-white/60 transition-colors">Privacy</Link>
            <span>·</span>
            <Link to="/about" className="hover:text-white/60 transition-colors">Terms</Link>
            <span>·</span>
            <Link to="/contact" className="hover:text-white/60 transition-colors">Sitemap</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
