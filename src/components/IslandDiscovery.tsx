import { motion } from "framer-motion";
import { Palmtree, Waves, Landmark, ArrowRight } from "lucide-react";
import { beaches, islands, museums } from "@/data/fiesta";
import { Link, useNavigate } from "react-router-dom";

const categories = [
  {
    title: "Pristine Beaches",
    items: beaches,
    icon: Waves,
    color: "text-ocean-teal",
    bg: "bg-ocean-teal/10",
    link: "/#destinations",
  },
  {
    title: "Enchanting Islands",
    items: islands,
    icon: Palmtree,
    color: "text-primary",
    bg: "bg-primary/10",
    link: "/#destinations",
  },
  {
    title: "Museums & Heritage",
    items: museums,
    icon: Landmark,
    color: "text-gold",
    bg: "bg-gold/10",
    link: "/#fiesta-services",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0 },
};

export default function IslandDiscovery() {
  const navigate = useNavigate();

  return (
    <section className="py-24 bg-muted/30">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center mb-16"
        >
          <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">
            Discover Andaman
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3 mb-4">
            Curated Island Catalog
          </h2>
          <p className="text-muted-foreground max-w-xl mx-auto text-lg font-light">
            Browse through our handpicked collection of the best beaches, 
            islands, and historical monuments.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {categories.map((category) => (
            <motion.div
              key={category.title}
              variants={containerVariants}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="bg-card rounded-3xl p-8 border border-border shadow-sm hover:shadow-md transition-shadow"
            >
              <div className="flex items-center gap-4 mb-8">
                <div className={`p-3 rounded-2xl ${category.bg}`}>
                  <category.icon className={category.color} size={24} />
                </div>
                <h3 className="font-display text-xl font-bold">{category.title}</h3>
              </div>

              <div className="space-y-3">
                {category.items.map((item) => (
                  <Link
                    key={item}
                    to={category.link}
                    className="flex items-center justify-between p-3 rounded-xl hover:bg-muted/50 transition-colors group"
                  >
                    <span className="text-foreground/80 font-medium">{item}</span>
                    <ArrowRight size={14} className="text-primary opacity-0 group-hover:opacity-100 -translate-x-2 group-hover:translate-x-0 transition-all" />
                  </Link>
                ))}
              </div>

              <button
                onClick={() => {
                  if (category.link.startsWith("/#")) {
                    const id = category.link.substring(2);
                    const el = document.getElementById(id);
                    if (el) {
                      el.scrollIntoView({ behavior: "smooth" });
                    } else {
                      navigate(category.link);
                    }
                  } else {
                    navigate(category.link);
                  }
                }}
                className="block w-full mt-8 py-3 rounded-xl border border-primary/20 text-primary text-sm font-semibold hover:bg-primary/5 transition-colors text-center"
              >
                Explore All {category.title}
              </button>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
