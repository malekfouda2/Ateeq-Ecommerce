import { useGetFeaturedProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Logo } from "@/components/logo";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useLang } from "@/contexts/language";

export default function Home() {
  const { data: featuredProducts, isLoading } = useGetFeaturedProducts();
  const { t } = useLang();

  const heroImages = featuredProducts?.slice(0, 4) ?? [];

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col lg:flex-row overflow-hidden bg-background">
        {/* Left: Wordmark + CTA */}
        <div className="flex-1 flex flex-col items-center justify-center px-8 py-20 lg:py-0 z-10">
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
            className="flex flex-col items-center text-center"
          >
            <Logo size="xl" className="mb-10" />
            <div className="w-8 h-[1px] bg-border mb-10"></div>
            <p className="font-serif text-xl md:text-2xl text-foreground/80 max-w-sm leading-relaxed mb-3">
              {t.hero_tagline}
            </p>
            <p className="font-sans text-xs text-muted-foreground uppercase tracking-[0.25em] max-w-xs text-center leading-loose mb-12">
              {t.hero_tagline_sub}
            </p>
            <Link
              href="/catalog"
              className="inline-flex items-center justify-center border border-foreground/30 px-10 py-4 font-sans text-xs uppercase tracking-[0.25em] hover:bg-foreground hover:text-background transition-all duration-500"
            >
              {t.hero_cta}
            </Link>
          </motion.div>
        </div>

        {/* Right: Product image grid */}
        <div className="w-full lg:w-[50%] xl:w-[55%] flex-shrink-0 relative min-h-[50vh] lg:min-h-0">
          {isLoading ? (
            <div className="w-full h-full bg-muted animate-pulse" />
          ) : heroImages.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 1.2, delay: 0.3 }}
              className="grid grid-cols-2 h-full"
            >
              {heroImages.slice(0, 4).map((product, i) => (
                <Link key={product.id} href={`/product/${product.id}`} className="relative overflow-hidden group bg-muted">
                  <img
                    src={product.images?.[0] ?? ""}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    style={{ minHeight: "220px" }}
                  />
                  <div className="absolute inset-0 bg-foreground/0 group-hover:bg-foreground/10 transition-colors duration-500" />
                  {i === 0 && (
                    <div className="absolute bottom-0 inset-x-0 p-4 bg-gradient-to-t from-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500">
                      <p className="font-serif text-white text-sm leading-snug">{t.product_name(product)}</p>
                    </div>
                  )}
                </Link>
              ))}
            </motion.div>
          ) : (
            <div className="w-full h-full" style={{ background: "hsl(40 20% 92%)" }} />
          )}
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-32 px-4 md:px-8 max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6 border-b border-border pb-8">
          <div>
            <h2 className="font-serif text-4xl text-foreground mb-2">{t.featured_title}</h2>
          </div>
          <Link
            href="/catalog"
            className="font-sans text-xs uppercase tracking-[0.2em] border-b border-transparent hover:border-foreground transition-colors pb-1"
          >
            {t.view_all}
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex flex-col gap-4">
                <div className="aspect-[4/5] bg-muted w-full" />
                <div className="h-5 bg-muted w-3/4 mx-auto" />
                <div className="h-4 bg-muted w-1/2 mx-auto" />
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
            {featuredProducts?.slice(0, 6).map((product, index) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-80px" }}
                transition={{ duration: 0.7, delay: index * 0.08 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </div>
        )}
      </section>

      {/* Brand Story */}
      <section className="py-32 bg-foreground text-background">
        <div className="container mx-auto px-4">
          <div className="max-w-3xl mx-auto text-center flex flex-col items-center">
            <Logo variant="light" size="md" className="mb-12" />
            <h2 className="font-serif text-3xl md:text-4xl mb-12 text-background">{t.story_title}</h2>
            <p className="font-serif text-lg md:text-xl leading-relaxed text-background/85 text-center max-w-2xl">
              {t.story_body}
            </p>
            <div className="w-8 h-[1px] bg-background/20 mt-16"></div>
          </div>
        </div>
      </section>
    </div>
  );
}
