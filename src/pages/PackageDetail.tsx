import { useParams, Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { Star, Check, X, Clock, ArrowRight, ChevronLeft, Download } from "lucide-react";
import PageShell from "@/components/PageShell";
import SEOHelmet from "@/components/SEOHelmet";
import { getPackageBySlug, getRelatedPackages, packages } from "@/data/packages";
import { useEffect } from "react";
import WhatsAppCTA from "@/components/WhatsAppCTA";
import { useCurrency } from "@/hooks/useCurrency";
import { downloadItineraryPdf } from "@/lib/pdfItinerary";
import { toast } from "@/hooks/use-toast";
import { recordPackageView } from "@/components/RecommendationsSection";

// Animated title component similar to About.tsx
function AnimatedPackageTitle({ title }: { title: string }) {
  const words = title.split(" ");
  return (
    <span className="inline-block">
      {words.map((w, i) => (
        <motion.span
          key={i}
          initial={{ opacity: 0, y: 40, rotateX: -60 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ delay: 0.4 + i * 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block mr-3"
          style={{ transformOrigin: "bottom" }}
        >
          {w}
        </motion.span>
      ))}
    </span>
  );
}

export default function PackageDetail() {
  const { slug = "" } = useParams();
  const navigate = useNavigate();
  const pkg = getPackageBySlug(slug);
  const { format } = useCurrency();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    if (pkg) recordPackageView(pkg.slug);
  }, [slug]);

  if (!pkg) {
    return (
      <PageShell
        eyebrow="404"
        title="Package not found"
        subtitle="The journey you’re looking for has drifted away. Explore our other curated escapes."
        heroImage="https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=1920&q=90"
      >
        <div className="max-w-3xl mx-auto px-6 py-20 text-center">
          <button
            onClick={() => navigate("/")}
            className="px-8 py-3.5 rounded-full text-white font-medium"
            style={{ background: "var(--gradient-ocean)" }}
          >
            Back to home
          </button>
        </div>
      </PageShell>
    );
  }

  const related = getRelatedPackages(pkg.slug, 3);

  const priceDisplay = format(pkg.priceValue);

  const handleDownloadPdf = () => {
    try {
      downloadItineraryPdf({
        packageTitle: pkg.title,
        subtitle: pkg.subtitle,
        duration: pkg.duration,
        priceDisplay: `${priceDisplay} ${pkg.pricePerPerson}`,
        description: pkg.description,
        highlights: pkg.highlights,
        inclusions: pkg.inclusions,
        exclusions: pkg.exclusions,
        itinerary: pkg.itinerary,
      });
      toast({ title: "Itinerary downloaded", description: "Your bespoke PDF is ready." });
    } catch (e) {
      toast({ title: "Couldn't generate PDF", description: String(e), variant: "destructive" });
    }
  };

  return (
    <>
      <SEOHelmet
        title={`${pkg.title} — ${pkg.duration} | Andaman Fiesta`}
        description={`${pkg.description.slice(0, 150)} Book from ${pkg.price} ${pkg.pricePerPerson}.`}
        path={`/packages/${pkg.slug}`}
        image={pkg.image}
        type="product"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Packages", path: "/#packages" },
          { name: pkg.title, path: `/packages/${pkg.slug}` },
        ]}
        jsonLd={[
          {
            "@context": "https://schema.org",
            "@type": "Product",
            name: pkg.title,
            image: pkg.gallery,
            description: pkg.description,
            brand: { "@type": "Brand", name: "Andaman Fiesta" },
            aggregateRating: {
              "@type": "AggregateRating",
              ratingValue: pkg.rating,
              reviewCount: pkg.reviews,
            },
            offers: {
              "@type": "Offer",
              url: `https://andaman-fiesta.lovable.app/packages/${pkg.slug}`,
              priceCurrency: "INR",
              price: pkg.priceValue,
              availability: "https://schema.org/InStock",
            },
          },
          {
            "@context": "https://schema.org",
            "@type": "TouristTrip",
            name: pkg.title,
            description: pkg.description,
            itinerary: pkg.itinerary.map((step, i) => ({
              "@type": "ListItem",
              position: i + 1,
              name: step,
            })),
          },
        ]}
      />
      <PageShell
        eyebrow={pkg.subtitle}
        title={pkg.title}
        titleNode={<AnimatedPackageTitle title={pkg.title} />}
        subtitle={pkg.description}
        heroImage={pkg.image}
      >
        {/* Sticky meta bar */}
        <div className="border-b border-border bg-card/60 backdrop-blur-sm sticky top-[68px] z-30">
          <div className="max-w-7xl mx-auto px-6 py-4 flex flex-wrap items-center justify-between gap-4">
            <Link to="/" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-primary">
              <ChevronLeft className="h-4 w-4" /> Back to all packages
            </Link>
            <div className="flex items-center gap-5 text-sm">
              <div className="flex items-center gap-1.5">
                <Star size={14} fill="hsl(var(--gold))" color="hsl(var(--gold))" />
                <span className="font-semibold">{pkg.rating}</span>
                <span className="text-muted-foreground">({pkg.reviews})</span>
              </div>
              <div className="flex items-center gap-1.5 text-muted-foreground">
                <Clock size={14} /> {pkg.duration}
              </div>
              <div className="font-display text-lg font-bold" style={{ color: "hsl(var(--gold))" }}>
                {priceDisplay}
                <span className="text-xs font-normal text-muted-foreground ml-1">{pkg.pricePerPerson}</span>
              </div>
              <Link
                to="/book"
                className="px-5 py-2.5 rounded-full text-sm font-semibold text-white transition-all duration-300 hover:scale-105"
                style={{ background: "var(--gradient-sunset)", boxShadow: "var(--shadow-gold)" }}
              >
                Book Now
              </Link>
            </div>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-6 py-20 grid lg:grid-cols-3 gap-12">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-16">
            {/* Highlights */}
            <section>
              <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">Experience</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-6">Trip Highlights</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {pkg.highlights.map((h, i) => (
                  <motion.div
                    key={h}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.06 }}
                    className="flex items-center gap-3 p-4 rounded-2xl border border-border bg-card"
                  >
                    <div
                      className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                      style={{ background: "var(--gradient-ocean)" }}
                    >
                      <Check size={14} className="text-white" />
                    </div>
                    <span className="text-sm font-medium">{h}</span>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Itinerary */}
            <section>
              <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">Day by Day</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-6">Full Itinerary</h2>
              <div className="space-y-3">
                {pkg.itinerary.map((day, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.05 }}
                    className="flex gap-4 p-5 rounded-2xl border border-border bg-card hover:shadow-card transition-all duration-300"
                  >
                    <div
                      className="w-10 h-10 rounded-full flex-shrink-0 flex items-center justify-center font-bold text-white text-sm"
                      style={{ background: "var(--gradient-ocean)" }}
                    >
                      {i + 1}
                    </div>
                    <p className="text-sm md:text-base text-foreground leading-relaxed pt-2">{day}</p>
                  </motion.div>
                ))}
              </div>
            </section>

            {/* Gallery */}
            <section>
              <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">Gallery</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-6">Moments from this journey</h2>
              <div className="grid grid-cols-3 gap-3 md:gap-4">
                {pkg.gallery.map((src, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className={`relative overflow-hidden rounded-2xl ${i === 0 ? "col-span-2 row-span-2 aspect-square" : "aspect-square"}`}
                  >
                    <img
                      src={src}
                      alt={`${pkg.title} — moment ${i + 1}`}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-110"
                    />
                  </motion.div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <aside className="space-y-6">
            <div
              className="rounded-3xl p-7 sticky top-32"
              style={{
                background: "hsl(var(--card))",
                border: "1px solid hsl(var(--border))",
                boxShadow: "var(--shadow-card)",
              }}
            >
              <div className="text-xs tracking-[0.2em] uppercase text-muted-foreground mb-2">Starting from</div>
              <div className="font-display text-4xl font-bold mb-1" style={{ color: "hsl(var(--gold))" }}>
                {priceDisplay}
              </div>
              <div className="text-xs text-muted-foreground mb-6">{pkg.pricePerPerson}</div>

              <Link
                to="/book"
                className="block text-center w-full py-3.5 rounded-full text-sm font-semibold text-white transition-all duration-300 hover:scale-105 mb-3"
                style={{ background: "var(--gradient-sunset)", boxShadow: "var(--shadow-gold)" }}
              >
                Reserve with 50% deposit
              </Link>
              <WhatsAppCTA
                context={{ packageName: pkg.title, estimatedTotal: priceDisplay }}
                className="w-full mb-3"
              />
              <Link
                to="/dream-trip"
                className="block text-center w-full py-3.5 rounded-full text-sm font-semibold border transition-all duration-300 hover:bg-muted"
                style={{ borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
              >
                ✨ Customize this trip
              </Link>
              <button
                onClick={handleDownloadPdf}
                className="mt-3 w-full inline-flex items-center justify-center gap-2 py-3 rounded-full text-sm font-medium border transition-all duration-300 hover:bg-muted"
                style={{ borderColor: "hsl(var(--border))", color: "hsl(var(--foreground))" }}
              >
                <Download size={14} /> Download bespoke itinerary
              </button>

              <div className="mt-7 pt-6 border-t border-border space-y-5">
                <div>
                  <div className="text-xs font-semibold tracking-wider uppercase text-muted-foreground mb-3 flex items-center gap-2">
                    <Check size={12} /> Included
                  </div>
                  <ul className="space-y-2 text-sm">
                    {pkg.inclusions.map((i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check size={14} className="mt-0.5 flex-shrink-0" style={{ color: "hsl(var(--ocean-teal))" }} />
                        <span className="text-foreground/80">{i}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="text-xs font-semibold tracking-wider uppercase text-muted-foreground mb-3 flex items-center gap-2">
                    <X size={12} /> Not included
                  </div>
                  <ul className="space-y-2 text-sm">
                    {pkg.exclusions.map((i) => (
                      <li key={i} className="flex items-start gap-2">
                        <X size={14} className="mt-0.5 flex-shrink-0 text-muted-foreground" />
                        <span className="text-muted-foreground">{i}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </aside>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <section className="border-t border-border py-20 bg-muted/30">
            <div className="max-w-7xl mx-auto px-6">
              <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">Continue Exploring</span>
              <h2 className="font-display text-3xl md:text-4xl font-bold mt-2 mb-8">Related journeys</h2>
              <div className="grid md:grid-cols-3 gap-6">
                {related.map((r) => (
                  <Link
                    key={r.id}
                    to={`/packages/${r.slug}`}
                    className="group rounded-3xl overflow-hidden border border-border bg-card card-hover"
                  >
                    <div
                      className="h-48 bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                      style={{ backgroundImage: `url('${r.image}')` }}
                    />
                    <div className="p-5">
                      <div className="text-[10px] tracking-[0.2em] uppercase text-primary mb-1">{r.subtitle}</div>
                      <h3 className="font-display text-lg font-bold mb-2">{r.title}</h3>
                      <div className="flex items-center justify-between">
                        <span className="font-semibold" style={{ color: "hsl(var(--gold))" }}>
                          {r.price}
                        </span>
                        <ArrowRight size={16} className="text-primary group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </PageShell>
    </>
  );
}

// Re-export so router knows valid slugs (not used directly but keeps tree-shaking honest)
export const __allPackageSlugs = packages.map((p) => p.slug);