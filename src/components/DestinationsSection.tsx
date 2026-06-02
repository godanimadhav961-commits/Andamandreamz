import { motion } from "framer-motion";
import { MapPin } from "lucide-react";
import { useNavigate } from "react-router-dom";

const destinations: {
  name: string;
  tagline: string;
  price: string;
  image: string;
  tag: string;
  cta: { label: string; action: "dream" | "whatsapp" | "scroll" | "book"; payload?: string };
}[] = [
  {
    name: "Havelock Island",
    tagline: "Radhanagar's Crown Jewel",
    price: "From ₹18,999",
    image: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=800&q=85",
    tag: "Most Popular",
    cta: { label: "Plan Havelock Trip →", action: "dream", payload: "havelock" },
  },
  {
    name: "Neil Island",
    tagline: "Untouched Coral Paradise",
    price: "From ₹14,999",
    image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=800&q=85",
    tag: "Hidden Gem",
    cta: { label: "Plan Neil Escape →", action: "dream", payload: "neil" },
  },
  {
    name: "Radhanagar Beach",
    tagline: "Asia's Best Beach",
    price: "Day Trip ₹4,999",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=85",
    tag: "Must Visit",
    cta: { label: "View Packages →", action: "scroll", payload: "packages" },
  },
  {
    name: "Cellular Jail",
    tagline: "A Living Monument",
    price: "Heritage Tour ₹2,999",
    image: "https://images.unsplash.com/photo-1587474260584-136574528ed5?w=800&q=85",
    tag: "Historical",
    cta: { label: "Book Heritage Tour →", action: "scroll", payload: "experiences" },
  },
  {
    name: "Ross Island",
    tagline: "Colonial Ruins & Wildlife",
    price: "From ₹3,499",
    image: "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=800&q=85",
    tag: "Scenic",
    cta: { label: "Add to Itinerary →", action: "dream", payload: "ross" },
  },
  {
    name: "Jolly Buoy Island",
    tagline: "Pristine Marine Sanctuary",
    price: "Day Trip ₹5,499",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=85",
    tag: "Eco Paradise",
    cta: { label: "Plan Marine Day →", action: "dream", payload: "jolly-buoy" },
  },
  {
    name: "Ross & Smith Islands",
    tagline: "Twin Islands, One Sand Bar",
    price: "From ₹6,999",
    image: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800&q=85",
    tag: "Off-Beat",
    cta: { label: "Ask Our Experts →", action: "whatsapp", payload: "Ross+%26+Smith+Islands" },
  },
  {
    name: "Long Island",
    tagline: "Serene & Untouched Trails",
    price: "From ₹8,999",
    image: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=800&q=85",
    tag: "Adventure",
    cta: { label: "Add to Itinerary →", action: "dream", payload: "long-island" },
  },
  {
    name: "Barren Island",
    tagline: "South Asia's Only Active Volcano",
    price: "Cruise ₹12,999",
    image: "https://images.unsplash.com/photo-1564689510742-4e9c7584181d?w=800&q=85",
    tag: "Rare Experience",
    cta: { label: "Enquire on WhatsApp →", action: "whatsapp", payload: "Barren+Island+Volcano+Cruise" },
  },
];

export default function DestinationsSection() {
  const navigate = useNavigate();

  const handleCta = (cta: typeof destinations[number]["cta"]) => {
    if (cta.action === "dream") {
      navigate(`/dream-trip?island=${cta.payload ?? ""}`);
    } else if (cta.action === "whatsapp") {
      const msg = encodeURIComponent(`Hi! I'd love to know more about ${decodeURIComponent(cta.payload ?? "")}.`);
      window.open(`https://wa.me/919933202248?text=${msg}`, "_blank", "noopener,noreferrer");
    } else if (cta.action === "scroll") {
      const el = document.getElementById(cta.payload ?? "");
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else navigate(`/#${cta.payload ?? ""}`);
    } else {
      navigate("/book");
    }
  };

  return (
    <section id="destinations" className="py-24 bg-background">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">
            Explore the Islands
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4">
            Iconic Destinations
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg font-light">
            Each island tells a story — of untouched nature, vibrant coral life,
            and memories that last a lifetime.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {destinations.map((dest, i) => (
            <motion.div
              key={dest.name}
              initial={{ opacity: 0, y: 40 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.7, delay: (i % 6) * 0.1 }}
              className={`group relative overflow-hidden rounded-2xl cursor-pointer card-hover ${
                i === 0 ? "md:col-span-2 lg:col-span-1 lg:row-span-2" : ""
              }`}
              style={{ minHeight: i === 0 ? "520px" : "320px" }}
            >
              {/* Image */}
              <div
                className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                style={{ backgroundImage: `url('${dest.image}')` }}
              />

              {/* Gradient */}
              <div
                className="absolute inset-0 transition-opacity duration-300"
                style={{ background: "var(--gradient-card)" }}
              />

              {/* Glass glow border on hover */}
              <div className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-ocean-teal/50 transition-all duration-300 pointer-events-none" />

              {/* Glow on hover */}
              <div
                className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none rounded-2xl"
                style={{ boxShadow: "inset 0 0 40px hsla(186,62%,52%,0.12)" }}
              />

              {/* Tag */}
              <div className="absolute top-4 left-4">
                <span className="px-3 py-1 rounded-full text-xs font-medium glass text-white border border-white/20">
                  {dest.tag}
                </span>
              </div>

              {/* Content */}
              <div className="absolute bottom-0 left-0 right-0 p-6 translate-y-2 group-hover:translate-y-0 transition-transform duration-400">
                <div className="flex items-center gap-1 text-ocean-light text-xs mb-2 opacity-0 group-hover:opacity-100 transition-all duration-300">
                  <MapPin size={12} />
                  Andaman Islands
                </div>
                <h3 className="font-display text-2xl font-bold text-white mb-1">
                  {dest.name}
                </h3>
                <p className="text-white/70 text-sm mb-3 opacity-0 group-hover:opacity-100 transition-all duration-300 delay-75">
                  {dest.tagline}
                </p>
                <div className="flex items-center justify-between">
                  <span
                    className="text-sm font-semibold opacity-0 group-hover:opacity-100 transition-all duration-300 delay-100"
                    style={{ color: "hsl(var(--gold))" }}
                  >
                    {dest.price}
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleCta(dest.cta); }}
                    className="opacity-0 group-hover:opacity-100 transition-all duration-300 delay-150 px-4 py-1.5 rounded-full text-xs font-medium text-white hover:scale-105 active:scale-95"
                    style={{ background: "var(--gradient-ocean)" }}
                  >
                    {dest.cta.label}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
