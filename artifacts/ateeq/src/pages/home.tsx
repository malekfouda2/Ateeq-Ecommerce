import { useGetFeaturedProducts, useGetStoreSummary } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { Link } from "wouter";
import { motion } from "framer-motion";

export default function Home() {
  const { data: featuredProducts, isLoading: productsLoading } = useGetFeaturedProducts();
  const { data: summary, isLoading: summaryLoading } = useGetStoreSummary();

  return (
    <div className="flex flex-col w-full">
      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex flex-col items-center justify-center bg-background px-4 overflow-hidden">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: "easeOut" }}
          className="text-center z-10 flex flex-col items-center"
        >
          <h1 className="font-serif text-[6rem] md:text-[10rem] lg:text-[12rem] text-foreground leading-none mb-4">
            عتيق
          </h1>
          <p className="font-sans text-sm md:text-base tracking-[0.5em] md:tracking-[0.8em] uppercase text-muted-foreground mb-12">
            Ateeq
          </p>
          <div className="w-[1px] h-24 bg-border mb-12"></div>
          <p className="font-serif text-xl md:text-2xl text-foreground/80 max-w-2xl text-center leading-relaxed">
            {summaryLoading ? "..." : summary?.taglineAr || "تحف فنية تروي قصصاً من عبق التاريخ المصري"}
          </p>
          <p className="font-sans text-sm text-muted-foreground mt-4 max-w-xl text-center uppercase tracking-widest leading-loose">
            {summaryLoading ? "..." : summary?.tagline || "Art pieces that tell stories from the fragrance of Egyptian history"}
          </p>
          <Link href="/catalog" className="mt-16 inline-flex items-center justify-center border border-foreground/20 px-8 py-4 text-sm uppercase tracking-widest hover:bg-foreground hover:text-background transition-all duration-500">
            استكشف المجموعة <span className="ml-3 text-[0.65rem] opacity-70">Explore Collection</span>
          </Link>
        </motion.div>
      </section>

      {/* Featured Products */}
      <section className="py-32 px-4 md:px-8 max-w-[1600px] mx-auto w-full">
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6 border-b border-border pb-8">
          <div>
            <h2 className="font-serif text-4xl text-foreground mb-2">المجموعة المختارة</h2>
            <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground">Curated Selection</p>
          </div>
          <Link href="/catalog" className="text-sm uppercase tracking-widest border-b border-transparent hover:border-foreground transition-colors pb-1 flex items-center gap-2">
            عرض الكل <span className="text-[0.65rem] opacity-70">View All</span>
          </Link>
        </div>

        {productsLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex flex-col gap-4">
                <div className="aspect-[4/5] bg-muted w-full"></div>
                <div className="h-6 bg-muted w-3/4 mx-auto"></div>
                <div className="h-4 bg-muted w-1/2 mx-auto"></div>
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
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.8, delay: index * 0.1 }}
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
          <div className="max-w-4xl mx-auto text-center flex flex-col items-center">
            <h2 className="font-serif text-4xl md:text-5xl mb-6">قصة عتيق</h2>
            <p className="font-sans text-xs tracking-widest uppercase text-background/60 mb-12">The Story of Ateeq</p>
            
            <div className="space-y-8 font-serif text-lg md:text-xl leading-relaxed text-background/90 text-center">
              <p>
                نحن لا نبيع مجرد أشياء، بل نجمع شظايا الزمن. كل قطعة في مجموعتنا تم اختيارها بعناية لتروي فصلاً من قصة الفن والحرفية المصرية عبر العصور.
              </p>
              <p className="font-sans text-sm md:text-base text-background/70 font-light tracking-wide leading-loose">
                We do not simply sell objects; we gather fragments of time. Every piece in our collection has been carefully selected to tell a chapter in the story of Egyptian art and craftsmanship through the ages.
              </p>
            </div>
            
            <div className="w-[1px] h-16 bg-background/20 mt-16"></div>
          </div>
        </div>
      </section>
    </div>
  );
}
