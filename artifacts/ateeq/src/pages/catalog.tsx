import { useState } from "react";
import { useListProducts, useListCategories } from "@workspace/api-client-react";
import { ProductCard } from "@/components/product-card";
import { motion } from "framer-motion";

export default function Catalog() {
  const [selectedCategory, setSelectedCategory] = useState<string>("");
  const [search, setSearch] = useState("");

  const { data: categories } = useListCategories();
  const { data: products, isLoading } = useListProducts({
    category: selectedCategory || undefined,
    search: search || undefined
  });

  return (
    <div className="container mx-auto px-4 py-16">
      <div className="text-center mb-16">
        <h1 className="font-serif text-5xl text-foreground mb-4">المجموعة الكاملة</h1>
        <p className="font-sans text-sm tracking-[0.3em] uppercase text-muted-foreground">The Complete Collection</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-12 items-start">
        {/* Sidebar */}
        <div className="w-full lg:w-64 flex-shrink-0 sticky top-28">
          <div className="mb-10">
            <input
              type="search"
              placeholder="بحث / Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border-b border-border bg-transparent py-3 font-sans text-sm outline-none placeholder:text-muted-foreground focus:border-foreground transition-colors"
            />
          </div>

          <div>
            <h3 className="font-serif text-xl mb-2">التصنيفات</h3>
            <p className="font-sans text-[0.65rem] uppercase tracking-widest text-muted-foreground mb-6">Categories</p>
            
            <ul className="space-y-4">
              <li>
                <button
                  onClick={() => setSelectedCategory("")}
                  className={`text-sm text-left w-full hover:text-foreground transition-colors flex items-center justify-between group ${!selectedCategory ? "text-foreground font-medium" : "text-muted-foreground"}`}
                >
                  <span className="font-serif text-lg">الكل</span>
                  <span className="font-sans text-[0.65rem] uppercase tracking-wider opacity-60 group-hover:opacity-100">All Pieces</span>
                </button>
              </li>
              {categories?.map((category) => (
                <li key={category.id}>
                  <button
                    onClick={() => setSelectedCategory(category.slug)}
                    className={`text-sm text-left w-full hover:text-foreground transition-colors flex items-center justify-between group ${selectedCategory === category.slug ? "text-foreground font-medium" : "text-muted-foreground"}`}
                  >
                    <span className="font-serif text-lg">{category.nameAr}</span>
                    <span className="font-sans text-[0.65rem] uppercase tracking-wider opacity-60 group-hover:opacity-100">{category.name}</span>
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
                  <div className="aspect-[4/5] bg-muted w-full"></div>
                  <div className="h-6 bg-muted w-3/4 mx-auto"></div>
                  <div className="h-4 bg-muted w-1/2 mx-auto"></div>
                </div>
              ))}
            </div>
          ) : products?.length === 0 ? (
            <div className="text-center py-32 border border-border">
              <p className="font-serif text-2xl text-muted-foreground mb-2">لا توجد قطع مطابقة للبحث</p>
              <p className="font-sans text-sm text-muted-foreground/60 uppercase tracking-widest">No matching pieces found</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-16">
              {products?.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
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
