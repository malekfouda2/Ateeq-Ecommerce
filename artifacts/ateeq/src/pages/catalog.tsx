import { useState } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { motion } from "framer-motion";
import { useLang } from "@/contexts/language";

export default function Catalog() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [search, setSearch] = useState("");
  const { t } = useLang();

  const { data: categories } = useListCategories();
  const { data: products, isLoading } = useListProducts({
    category: selectedCategory || undefined,
    search: search || undefined,
  });

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="font-serif text-5xl text-foreground mb-4">{t.catalog_title}</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-12 items-start">
        {/* Sidebar */}
        <div className="w-full lg:w-64 flex-shrink-0 lg:sticky top-28">
          <div className="mb-10">
            <input
              type="search"
              placeholder={t.search_placeholder}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-b border-border bg-transparent py-3 font-sans text-sm outline-none placeholder:text-muted-foreground focus:border-foreground transition-colors"
            />
          </div>

          <div>
            <h3 className="font-serif text-xl mb-6">{t.categories_heading}</h3>
            <ul className="space-y-4">
              <li>
                <button
                  onClick={() => setSelectedCategory("")}
                  className={`font-sans text-xs tracking-[0.15em] uppercase w-full text-start hover:text-foreground transition-colors flex items-center justify-between group ${
                    !selectedCategory ? "text-foreground font-medium" : "text-muted-foreground"
                  }`}
                >
                  {t.all_pieces}
                </button>
              </li>
              {categories?.map((category) => (
                <li key={category.id}>
                  <button
                    onClick={() => setSelectedCategory(category.slug)}
                    className={`font-sans text-xs tracking-[0.15em] uppercase w-full text-start hover:text-foreground transition-colors ${
                      selectedCategory === category.slug ? "text-foreground font-medium" : "text-muted-foreground"
                    }`}
                  >
                    {t.category_name(category)}
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Product Grid */}
        <div className="flex-1 w-full">
          {isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
              {[1, 2, 3, 4, 5, 6].map((i) => (
                <div key={i} className="animate-pulse flex flex-col gap-4">
                  <div className="aspect-[4/5] bg-muted w-full" />
                  <div className="h-5 bg-muted w-3/4 mx-auto" />
                  <div className="h-4 bg-muted w-1/2 mx-auto" />
                </div>
              ))}
            </div>
          ) : products?.length === 0 ? (
            <div className="text-center py-32 border border-border">
              <p className="font-serif text-2xl text-muted-foreground">{t.no_results}</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
              {products?.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: index * 0.05 }}
                >
                  <ProductCard product={product} />
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
