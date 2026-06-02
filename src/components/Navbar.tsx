import { useState, useEffect, Fragment } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Phone, Moon, Sun, ChevronDown } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { SparklesText } from "@/components/ui/sparkles-text";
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
  { label: "Home", href: "/" },
  { label: "Destinations", href: "/#destinations" },
  { label: "Packages", href: "/#packages" },
  { label: "Experiences", href: "/#experiences" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

const moreLinks = [
  { label: "Ferry Services", href: "/ferry" },
  { label: "Rent A Car", href: "/rentals" },
  { label: "Blog", href: "/blog" },
];

interface NavbarProps {
  darkMode: boolean;
  toggleDark: () => void;
}

export default function Navbar({ darkMode, toggleDark }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Smart link handler: handles hash links and scrolls to top on current page
  const handleNavClick = (e: React.MouseEvent, href: string) => {
    if (href.startsWith("/#")) {
      const hash = href.slice(2);
      if (location.pathname === "/") {
        e.preventDefault();
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        window.history.replaceState(null, "", `/#${hash}`);
      }
    } else if (href === location.pathname) {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <motion.nav
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.8, ease: "easeOut" }}
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
        scrolled
          ? "glass shadow-card py-3"
          : "bg-transparent py-5"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-6">
          {/* Logo & Official Badge */}
          <div className="flex items-center gap-4 flex-shrink-0">
            <Link to="/" className="flex items-center gap-2 group">
              <span className="text-2xl">{SiteConfig.brand.logoEmoji}</span>
              <div>
                <div className="font-display font-bold text-lg leading-tight text-foreground group-hover:text-primary transition-colors">
                  {SiteConfig.shortName}
                </div>
                <div className="text-[10px] tracking-[0.2em] uppercase text-muted-foreground">
                  {SiteConfig.brand.eyebrow}
                </div>
              </div>
            </Link>
            <div className="hidden xl:block w-px h-8 bg-border/40" />
            <div className="hidden xl:block">
              <GoldBadge text="Partner of Andaman Tourism Board" />
            </div>
          </div>

          {/* Desktop Nav */}
          <div className="hidden lg:flex items-center gap-6">
            {navLinks.map((link) => (
              <Fragment key={link.label}>
                <Link
                  to={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  className="text-[13px] font-semibold text-foreground/80 hover:text-primary transition-colors duration-200 relative group py-2"
                >
                  {link.label === "Experiences" ? (
                    <SparklesText text="Experiences" sparklesCount={4} className="text-primary font-bold" />
                  ) : (
                    link.label
                  )}
                  <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300 rounded-full" />
                </Link>

                {/* Insert More Dropdown after Contact */}
                {link.label === "Contact" && (
                  <DropdownMenu>
                    <DropdownMenuTrigger className="flex items-center gap-1 text-[13px] font-semibold text-foreground/80 hover:text-primary transition-colors duration-200 py-2 outline-none group relative">
                      More <ChevronDown size={14} className="group-data-[state=open]:rotate-180 transition-transform" />
                      <span className="absolute -bottom-1 left-0 w-0 h-0.5 bg-primary group-hover:w-full transition-all duration-300 rounded-full" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="start" className="w-48 glass border-border/20 shadow-xl">
                      {moreLinks.map((mLink) => (
                        <DropdownMenuItem key={mLink.label} asChild>
                          <Link
                            to={mLink.href}
                            className="w-full cursor-pointer text-[13px] font-medium py-2.5 px-3 hover:bg-primary/10 transition-colors"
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
        </div>

        {/* Right side */}
        <div className="hidden lg:flex items-center gap-6 border-l border-border/40 pl-6 h-8 flex-shrink-0">
          <div className="flex items-center gap-3">
            <CurrencySwitcher compact />
            <button
              onClick={toggleDark}
              className="p-2.5 rounded-xl glass hover:glow-teal transition-all duration-300 text-foreground border border-border/20 flex items-center justify-center"
            >
              {darkMode ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
          <a
            href={`https://wa.me/${SiteConfig.contact.whatsapp}`}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-semibold transition-all duration-500 hover:scale-105 active:scale-95 relative overflow-hidden"
            style={{
              background: "linear-gradient(135deg, hsl(142, 72%, 29%), hsl(142, 72%, 42%))",
              color: "white",
              boxShadow: "0 4px 20px hsla(142, 72%, 29%, 0.4)",
            }}
          >
            <div className="absolute inset-0 bg-white/20 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000 skew-x-12" />
            <Phone size={16} className="relative z-10" />
            <span className="relative z-10">WhatsApp</span>
          </a>
        </div>

        {/* Mobile menu btn */}
        <button
          onClick={() => setMobileOpen(!mobileOpen)}
          className="lg:hidden p-2 text-foreground"
        >
          {mobileOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden glass border-t border-white/10 mt-2"
          >
            <div className="px-6 py-4 flex flex-col gap-4">
              {[...navLinks, ...moreLinks].map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  onClick={(e) => {
                    handleNavClick(e, link.href);
                    setMobileOpen(false);
                  }}
                  className="text-foreground/80 hover:text-primary transition-colors py-1 font-medium text-sm"
                >
                  {link.label}
                </Link>
              ))}
              <div className="flex items-center gap-3 pt-2 border-t border-white/10">
                <button onClick={toggleDark} className="p-2 rounded-full glass text-foreground">
                  {darkMode ? <Sun size={16} /> : <Moon size={16} />}
                </button>
                <CurrencySwitcher compact />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.nav>
  );
}
