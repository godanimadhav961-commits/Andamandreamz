import { motion } from "framer-motion";

interface TimelineItem {
  year: string;
  title: string;
  description: string;
}

interface TimelineProps {
  items: TimelineItem[];
  title?: string;
}

export default function Timeline({ items, title }: TimelineProps) {
  return (
    <div className="relative py-12">
      {title && (
        <h3 className="font-display text-2xl font-bold mb-12 text-center">{title}</h3>
      )}
      <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-px bg-border hidden md:block" />
      
      <div className="space-y-12">
        {items.map((item, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: index * 0.1 }}
            className={`flex flex-col md:flex-row items-center justify-between w-full ${
              index % 2 === 0 ? "md:flex-row-reverse" : ""
            }`}
          >
            <div className="w-full md:w-[45%] mb-4 md:mb-0">
              <div className={`p-6 rounded-3xl border border-border bg-card shadow-card ${
                index % 2 === 0 ? "md:text-left" : "md:text-right"
              }`}>
                <span className="text-gold font-bold text-lg mb-2 block">{item.year}</span>
                <h4 className="font-display text-xl font-bold mb-2">{item.title}</h4>
                <p className="text-muted-foreground text-sm leading-relaxed">{item.description}</p>
              </div>
            </div>
            
            <div className="absolute left-1/2 transform -translate-x-1/2 w-4 h-4 rounded-full bg-primary border-4 border-background hidden md:block" />
            
            <div className="w-full md:w-[45%]" />
          </motion.div>
        ))}
      </div>
    </div>
  );
}
