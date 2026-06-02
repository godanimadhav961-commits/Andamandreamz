import { motion, useScroll, useTransform } from "framer-motion";
import { useRef, useState } from "react";
import { X, ZoomIn } from "lucide-react";
import { AnimatePresence } from "framer-motion";

const galleryImages = [
  { src: "https://images.unsplash.com/photo-1519046904884-53103b34b206?w=1200&q=85", alt: "Radhanagar beach at sunset", label: "Radhanagar Beach", className: "md:col-span-2 md:row-span-2" },
  { src: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=900&q=85", alt: "Coral reef gardens", label: "Coral Gardens", className: "md:col-span-1 md:row-span-1" },
  { src: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=900&q=85", alt: "Scuba diver underwater", label: "Scuba Diving", className: "md:col-span-1 md:row-span-2" },
  { src: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=900&q=85", alt: "White sand of Neil Island", label: "Neil Island", className: "md:col-span-1 md:row-span-1" },
  { src: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1200&q=85", alt: "Sunset cruise on calm sea", label: "Sunset Cruise", className: "md:col-span-2 md:row-span-1" },
  { src: "https://images.unsplash.com/photo-1473116763249-2faaef81ccda?w=900&q=85", alt: "Aerial view of islands", label: "Aerial View", className: "md:col-span-1 md:row-span-1" },
  { src: "https://images.unsplash.com/photo-1564689510742-4e9c7584181d?w=1400&q=85", alt: "Turquoise tropical waters", label: "Turquoise Waters", className: "md:col-span-2 md:row-span-1" },
];

export default function GallerySection() {
  const ref = useRef(null);
  const [lightbox, setLightbox] = useState<null | typeof galleryImages[0]>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const y1 = useTransform(scrollYProgress, [0, 1], [0, -40]);
  const y2 = useTransform(scrollYProgress, [0, 1], [0, 40]);

  return (
    <section ref={ref} className="py-24 bg-background overflow-hidden">
      <div className="max-w-7xl mx-auto px-6">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <span className="text-xs tracking-[0.3em] uppercase text-primary font-medium">
            Visual Journey
          </span>
          <h2 className="font-display text-4xl md:text-5xl font-bold text-foreground mt-3">
            The Andaman in Frames
          </h2>
          <p className="text-muted-foreground mt-3 font-light">Click any image to experience it in full.</p>
        </motion.div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4 auto-rows-[180px] md:auto-rows-[220px]">
          {galleryImages.map((img, i) => (
            <motion.div
              key={i}
              style={{ y: i % 2 === 0 ? y1 : y2 }}
              className={`${img.className} relative overflow-hidden rounded-3xl group cursor-pointer shadow-lg`}
              onClick={() => setLightbox(img)}
              whileHover={{ scale: 1.015 }}
              transition={{ duration: 0.3 }}
            >
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
              />
              {/* Overlay */}
              <div className="absolute inset-0 bg-ocean-deep/0 group-hover:bg-ocean-deep/50 transition-all duration-400 rounded-2xl" />
              {/* Label & zoom icon */}
              <div className="absolute inset-0 flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                <ZoomIn size={28} color="white" className="mb-2" />
                <span className="text-white text-sm font-medium tracking-wide">{img.label}</span>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Lightbox */}
      <AnimatePresence>
        {lightbox && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/95 backdrop-blur-sm"
              onClick={() => setLightbox(null)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.85 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-4 md:inset-12 z-50 flex items-center justify-center"
            >
              <button
                onClick={() => setLightbox(null)}
                className="absolute top-4 right-4 z-10 p-2 rounded-full glass text-white border border-white/20 hover:scale-110 transition-transform"
              >
                <X size={20} />
              </button>
              <img
                src={lightbox.src.replace(/w=\d+/, "w=1600")}
                alt={lightbox.alt}
                className="max-w-full max-h-full rounded-2xl object-contain"
                style={{ boxShadow: "0 40px 100px hsla(0,0%,0%,0.8)" }}
              />
              <div className="absolute bottom-6 left-1/2 -translate-x-1/2 text-white/70 text-sm tracking-wider font-light">
                📍 {lightbox.label}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
