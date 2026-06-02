import { motion } from "framer-motion";
import { Calendar, User, ArrowRight, Sparkles, Clock, ChevronRight } from "lucide-react";
import PageShell from "@/components/PageShell";
import SEOHelmet from "@/components/SEOHelmet";
import { Link } from "react-router-dom";
import { posts } from "@/data/fiesta";

function AnimatedBlogTitle() {
  const line1 = ["Whispers", "from", "The"];
  const line2 = ["Andaman", "Journal."];
  return (
    <span className="inline-block">
      <span className="block">
        {line1.map((w, i) => (
          <motion.span
            key={`a-${i}`}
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
      <span className="block relative">
        {line2.map((w, i) => (
          <motion.span
            key={`b-${i}`}
            initial={{ opacity: 0, y: 40, rotateX: -60 }}
            animate={{ opacity: 1, y: 0, rotateX: 0 }}
            transition={{ delay: 0.85 + i * 0.09, duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="inline-block mr-3 bg-clip-text"
            style={{
              transformOrigin: "bottom",
              backgroundImage: i >= 0 ? "linear-gradient(90deg, hsl(var(--primary)), hsl(var(--gold)), hsl(var(--coral)))" : undefined,
              WebkitTextFillColor: i >= 0 ? "transparent" : undefined,
            }}
          >
            {w}
          </motion.span>
        ))}
        <motion.span
          initial={{ scaleX: 0 }}
          animate={{ scaleX: 1 }}
          transition={{ delay: 1.6, duration: 1.1, ease: "easeOut" }}
          className="absolute -bottom-2 left-0 h-[3px] w-[55%] origin-left rounded-full"
          style={{ background: "linear-gradient(90deg, hsl(var(--gold)), transparent)" }}
        />
      </span>
    </span>
  );
}

export default function Blog() {
  return (
    <>
      <SEOHelmet
        title="The Andaman Journal | Insider Travel Stories | Andaman Fiesta"
        description="Discover local secrets, travel guides, and insider tips for your Andaman vacation. Read our latest articles on hidden gems and island life."
        path="/blog"
        breadcrumbs={[
          { name: "Home", path: "/" },
          { name: "Blog", path: "/blog" },
        ]}
      />
      <PageShell
        eyebrow="Island Stories"
        title="The Andaman Journal"
        titleNode={<AnimatedBlogTitle />}
        subtitle="Insider tips, travel stories, and local secrets to help you plan your perfect island escape, narrated by native islanders."
        heroImage="https://images.unsplash.com/photo-1476514525535-07fb3b4ae5f1?w=1920&q=90"
      >
        <section className="max-w-7xl mx-auto px-6 py-24">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {posts.map((post, i) => (
              <motion.article
                key={post.title}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.7 }}
                className="group flex flex-col h-full"
              >
                <Link to="/blog" className="relative aspect-[16/10] overflow-hidden rounded-[32px] mb-8 shadow-lg block">
                  <img 
                    src={post.image} 
                    alt={post.title}
                    className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110"
                  />
                  <div className="absolute top-6 left-6 px-4 py-2 rounded-full bg-white/95 backdrop-blur-sm text-[10px] font-bold uppercase tracking-widest text-primary shadow-sm">
                    {post.category}
                  </div>
                </Link>
                
                <div className="flex items-center gap-6 text-[11px] text-muted-foreground mb-5 uppercase tracking-wider font-semibold">
                  <div className="flex items-center gap-2"><Calendar size={14} className="text-primary/60" /> {post.date}</div>
                  <div className="flex items-center gap-2"><Clock size={14} className="text-primary/60" /> {post.readTime}</div>
                </div>

                <h3 className="text-2xl md:text-3xl font-display font-bold mb-4 group-hover:text-primary transition-colors leading-tight">
                  <Link to="/blog">{post.title}</Link>
                </h3>
                
                <p className="text-muted-foreground text-sm md:text-base leading-relaxed mb-8 flex-1">
                  {post.excerpt}
                </p>

                <div className="pt-6 border-t border-border flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-muted flex items-center justify-center">
                      <User size={14} className="text-muted-foreground" />
                    </div>
                    <span className="text-xs font-bold text-foreground">{post.author}</span>
                  </div>
                  <Link to="/blog" className="flex items-center gap-2 text-xs font-bold text-primary group-hover:gap-3 transition-all uppercase tracking-widest">
                    Read More <ArrowRight size={14} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>

          {/* Newsletter / CTA */}
          <motion.div 
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="mt-32 p-12 md:p-20 rounded-[48px] bg-muted/50 border border-border text-center relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-10 opacity-5 pointer-events-none">
              <Sparkles size={180} />
            </div>
            <div className="relative z-10 max-w-2xl mx-auto">
              <span className="inline-flex items-center gap-2 text-xs tracking-[0.3em] uppercase text-primary font-bold mb-6">
                Stay Inspired
              </span>
              <h2 className="text-4xl md:text-5xl font-display font-bold mb-6">Get the island secrets delivered.</h2>
              <p className="text-muted-foreground text-lg mb-10 leading-relaxed">
                Join 5,000+ travellers who receive our monthly guide to the best of Andaman. No spam, just island magic.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 max-w-md mx-auto">
                <input 
                  type="email" 
                  placeholder="Enter your email" 
                  className="flex-1 px-6 py-4 rounded-full bg-background border border-border focus:ring-2 focus:ring-primary/20 outline-none transition-all text-sm"
                />
                <button className="px-8 py-4 rounded-full bg-primary text-white font-bold text-sm shadow-lg hover:scale-105 active:scale-95 transition-all">
                  Subscribe
                </button>
              </div>
            </div>
          </motion.div>
        </section>
      </PageShell>
    </>
  );
}
