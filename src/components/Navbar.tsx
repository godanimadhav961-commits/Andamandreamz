import { useState, useEffect, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, Moon, Sun, ChevronDown, Sparkles, MapPin } from "lucide-react";
import { Link, useLocation } from "react-router-dom";
import { GoldBadge } from "@/components/ui/GoldBadge";
import CurrencySwitcher from "@/components/CurrencySwitcher";
import { SiteConfig } from "@/config/siteConfig";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

const navLinks = [
  { label: "Destinations", href: "/#destinations" },
  { label: "Packages", href: "/#packages" },
  { label: "Experiences", href: "/#experiences" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const moreLinks = [
  { label: "Ferry Services", href: "/ferry" },
  { label: "Rent A Car", href: "/rentals" },
  { label: "Blog & Stories", href: "/blog" },
];

interface NavbarProps {
  darkMode: boolean;
  toggleDark: () => void;
}

export default function Navbar({ darkMode, toggleDark }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const handleNavClick = (e: React.MouseEvent, href: string) => {
    if (href.startsWith("/#")) {
      const hash = href.slice(2);
      if (location.pathname === "/") {
        e.preventDefault();
        document.getElementById(hash)?.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", `/#${hash}`);
      }
    } else if (href === location.pathname) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    setMobileOpen(false);
  };

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled ? "glass shadow-card py-2.5" : "bg-transparent py-4"
      }`}
    >
      <div className="max-w-[1400px] mx-auto px-4 lg:px-6 xl:px-8 flex items-center justify-between gap-2">

        {/* ── Logo ── */}
        <Link
          to="/"
          onClick={(e) => handleNavClick(e, "/")}
          className="flex items-center gap-2.5 group flex-shrink-0"
        >
          <span className="text-xl lg:text-2xl">{SiteConfig.brand.logoEmoji}</span>
          <div className="hidden sm:block">
            <div className="font-display font-bold text-base lg:text-lg leading-tight text-foreground group-hover:text-primary transition-colors">
              {SiteConfig.shortName}
            </div>
            <div className="text-[9px] tracking-[0.2em] uppercase text-muted-foreground hidden lg:block">
              {SiteConfig.brand.eyebrow}
            </div>
          </div>
        </Link>

        {/* ── Official Badge (xl+ only) ── */}
        <div className="hidden xl:flex items-center gap-3 flex-shrink-0">
          <div className="w-px h-7 bg-border/40" />
          <GoldBadge text="Partner of Andaman Tourism Board" />
        </div>

        {/* ── Desktop Nav Links ── */}
        <div className="hidden lg:flex items-center gap-0.5 xl:gap-1 flex-1 justify-center mx-2">
          {navLinks.map((link) => (
            <Fragment key={link.label}>
              <Link
                to={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className={`relative group px-2.5 xl:px-3 py-2 rounded-lg text-[12px] xl:text-[13px] font-semibold transition-colors duration-200 whitespace-nowrap ${
                  link.label === "Experiences"
                    ? "text-primary"
                    : "text-foreground/80 hover:text-primary hover:bg-primary/5"
                }`}
              >
                {link.label === "Experiences" ? (
                  <span className="flex items-center gap-1">
                    <Sparkles size={11} className="text-primary" />
                    Experiences
                  </span>
                ) : (
                  link.label
                )}
                <span className="absolute bottom-0 left-2.5 right-2.5 h-0.5 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform duration-300 rounded-full origin-left" />
              </Link>

              {link.label === "Contact" && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <button className="relative group px-2.5 xl:px-3 py-2 rounded-lg text-[12px] xl:text-[13px] font-semibold text-foreground/80 hover:text-primary hover:bg-primary/5 transition-colors outline-none flex items-center gap-1 whitespace-nowrap">
                      More
                      <ChevronDown size={12} className="group-data-[state=open]:rotate-180 transition-transform" />
                      <span className="absolute bottom-0 left-2.5 right-2.5 h-0.5 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform duration-300 rounded-full origin-left" />
                    </button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent
                    align="start"
                    sideOffset={8}
                    className="w-48 glass border-border/20 shadow-xl rounded-xl"
                  >
                    {moreLinks.map((mLink) => (
                      <DropdownMenuItem key={mLink.label} asChild>
                        <Link
                          to={mLink.href}
                          onClick={(e) => handleNavClick(e, mLink.href)}
                          className="w-full cursor-pointer text-[13px] font-medium py-2.5 px-3 hover:bg-primary/10 transition-colors rounded-lg"
                        >
                          {mLink.label}
                        </Link>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </Fragment>
          ))}
        </div>

        {/* ── Right Side Actions ── */}
        <div className="hidden lg:flex items-center gap-2 xl:gap-3 flex-shrink-0">
          {/* Divider */}
          <div className="w-px h-7 bg-border/40 hidden xl:block" />

          {/* Utilities */}
          <div className="flex items-center gap-1.5 xl:gap-2">
            <CurrencySwitcher compact />
            <button
              onClick={toggleDark}
              aria-label="Toggle dark mode"
              className="p-2 rounded-xl glass hover:glow-teal transition-all duration-300 text-foreground border border-border/20 flex items-center justify-center"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
          </div>

          {/* Build Trip CTA */}
          <Link
            to="/dream-trip"
            onClick={(e) => handleNavClick(e, "/dream-trip")}
            className="hidden xl:flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-semibold text-primary border border-primary/30 hover:bg-primary/10 transition-all duration-300 whitespace-nowrap"
          >
            <MapPin size={12} />
            Build Trip
          </Link>

          {/* WhatsApp CTA */}
          <a
            href={`https://wa.me/${SiteConfig.contact.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-1.5 px-3.5 xl:px-5 py-2 xl:py-2.5 rounded-full text-xs xl:text-sm font-semibold transition-all duration-500 hover:scale-105 active:scale-95 relative overflow-hidden whitespace-nowrap"
            style={{
              background: "linear-gradient(135deg, hsl(142, 72%, 29%), hsl(142, 72%, 42%))",
              color: "white",
              boxShadow: "0 4px 20px hsla(142, 72%, 29%, 0.4)",
            }}
          >
            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 skew-x-12" />
            <Phone size={14} className="relative z-10" />
            <span className="relative z-10">WhatsApp</span>
          </a>
        </div>

        {/* ── Mobile Hamburger ── */}
        <button
          onClick={() => setMobileOpen((o) => !o)}
          aria-label={mobileOpen ? "Close menu" : "Open menu"}
          className="lg:hidden p-2 rounded-lg text-foreground hover:bg-white/10 transition-colors"
        >
          <AnimatePresence mode="wait" initial={false}>
            {mobileOpen ? (
              <motion.span key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <X size={22} />
              </motion.span>
            ) : (
              <motion.span key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                <Menu size={22} />
              </motion.span>
            )}
          </AnimatePresence>
        </button>
      </div>

      {/* ── Mobile Menu Drawer ── */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="lg:hidden overflow-hidden glass border-t border-white/10"
          >
            <div className="px-5 py-5 flex flex-col gap-1">
              {/* Nav links */}
              {[...navLinks, ...moreLinks].map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="flex items-center gap-2 px-3 py-3 rounded-xl text-foreground/80 hover:text-primary hover:bg-primary/5 transition-all font-medium text-sm"
                >
                  {link.label === "Experiences" && <Sparkles size={14} className="text-primary" />}
                  {link.label}
                </Link>
              ))}

              {/* Divider */}
              <div className="h-px bg-white/10 my-2" />

              {/* Build Trip */}
              <Link
                to="/dream-trip"
                onClick={(e) => handleNavClick(e, "/dream-trip")}
                className="flex items-center gap-2 px-3 py-3 rounded-xl text-primary font-semibold text-sm hover:bg-primary/10 transition-all"
              >
                <MapPin size={15} />
                Build Your Bespoke Trip
              </Link>

              {/* WhatsApp */}
              <a
                href={`https://wa.me/${SiteConfig.contact.whatsapp}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center gap-2 mx-0 mt-1 py-3 rounded-xl text-sm font-semibold text-white"
                style={{ background: "linear-gradient(135deg, hsl(142, 72%, 29%), hsl(142, 72%, 42%))" }}
              >
                <Phone size={15} />
                Chat on WhatsApp
              </a>

              {/* Utilities row */}
              <div className="flex items-center justify-between pt-2 px-1">
                <div className="flex items-center gap-2">
                  <button
                    onClick={toggleDark}
                    className="p-2.5 rounded-xl glass text-foreground border border-white/10"
                  >
                    {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                  </button>
                  <CurrencySwitcher compact />
                </div>
                <div className="text-xs text-muted-foreground">
                  <GoldBadge text="IATO & TAAI" />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
