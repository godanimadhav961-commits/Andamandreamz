import { motion } from "framer-motion";
import { Instagram, Facebook, Youtube, Twitter, Mail, Phone, MapPin } from "lucide-react";
import { GoldBadge } from "@/components/ui/GoldBadge";
import { useState } from "react";
import { SiteConfig } from "@/config/siteConfig";

export default function Footer() {
  const [email, setEmail] = useState("");
  const socials = [
    { Icon: Instagram, href: SiteConfig.socialLinks.instagram },
    { Icon: Facebook, href: SiteConfig.socialLinks.facebook },
    { Icon: Youtube, href: SiteConfig.socialLinks.youtube },
    { Icon: Twitter, href: SiteConfig.socialLinks.twitter },
  ];

  return (
    <footer
      id="contact"
      className="relative pt-20 pb-8 overflow-hidden"
      style={{ background: "hsl(210, 50%, 6%)" }}
    >
      {/* Top border glow */}
      <div
        className="absolute top-0 left-0 right-0 h-px"
        style={{ background: "var(--gradient-ocean)" }}
      />

      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
          {/* Brand */}
          <div className="lg:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <span className="text-3xl">{SiteConfig.brand.logoEmoji}</span>
              <div>
                <div className="font-display font-bold text-xl text-white">{SiteConfig.shortName}</div>
                <div className="text-[10px] tracking-[0.2em] uppercase text-white/40">
                  {SiteConfig.brand.eyebrow}
                </div>
              </div>
            </div>
            <p className="text-white/50 leading-relaxed mb-6 max-w-sm font-light">
              {SiteConfig.seo.description}
            </p>
            <div className="flex gap-3 mb-6">
              <GoldBadge text="Partner of Andaman Tourism Board" />
              <GoldBadge text="Member of IATO & TAAI" />
            </div>
            <div className="flex gap-3">
              {socials.map(({ Icon, href }, i) => (
                <a
                  key={i}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2.5 rounded-full glass border border-white/10 text-white/60 hover:text-white hover:glow-teal transition-all duration-300"
                >
                  <Icon size={16} />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="font-display font-semibold text-white mb-5">Explore</h4>
            <ul className="space-y-3">
              {["Havelock Island", "Neil Island", "Radhanagar Beach", "Ross Island", "Cellular Jail", "Scuba Diving"].map(
                (link) => (
                  <li key={link}>
                    <a href="#" className="text-white/50 hover:text-primary transition-colors text-sm">
                      {link}
                    </a>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Contact + Newsletter */}
          <div>
            <h4 className="font-display font-semibold text-white mb-5">Get in Touch</h4>
            <ul className="space-y-3 mb-6">
              <li className="flex items-center gap-2 text-white/50 text-sm">
                <Phone size={14} className="text-primary" />
                {SiteConfig.contact.phoneDisplay}
              </li>
              <li className="flex items-center gap-2 text-white/50 text-sm">
                <Mail size={14} className="text-primary" />
                {SiteConfig.contact.email}
              </li>
              <li className="flex items-start gap-2 text-white/50 text-sm">
                <MapPin size={14} className="text-primary mt-0.5 flex-shrink-0" />
                {SiteConfig.contact.address}
              </li>
              <li className="flex items-center gap-2 text-sm">
                <Phone size={14} style={{ color: "hsl(var(--coral))" }} />
                <span style={{ color: "hsl(var(--coral))" }}>Emergency: {SiteConfig.contact.emergency}</span>
              </li>
            </ul>
            <div>
              <p className="text-white/50 text-xs mb-3">Newsletter — Island stories & exclusive deals:</p>
              <div className="flex gap-2">
                <input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="flex-1 px-4 py-2.5 rounded-full text-sm bg-white/5 border border-white/10 text-white placeholder:text-white/30 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                />
                <button
                  className="px-4 py-2.5 rounded-full text-sm font-medium text-white transition-all duration-300 hover:scale-105"
                  style={{ background: "var(--gradient-ocean)" }}
                >
                  Join
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Divider */}
        <div className="border-t border-white/5 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/30 text-sm">
            © {new Date().getFullYear()} {SiteConfig.companyName}. All rights reserved.
          </p>
          <motion.p
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1 }}
            className="font-display text-center italic text-lg"
            style={{ color: "hsl(var(--ocean-light))" }}
          >
            "Andaman isn't just a destination — it's a feeling."
          </motion.p>
          <p className="text-white/30 text-sm">Privacy · Terms · Sitemap</p>
        </div>
      </div>
    </footer>
  );
}
