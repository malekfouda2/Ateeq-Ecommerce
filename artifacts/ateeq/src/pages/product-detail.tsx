import { useParams, Link } from "wouter";
import { useGetProduct, useGetRelatedProducts, useAddToCart, getGetCartQueryKey, getGetProductQueryKey, getGetRelatedProductsQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCartSession } from "@/hooks/use-cart-session";
import { formatCurrency } from "@/lib/utils";
import { ProductCard } from "@/components/product-card";
import { useToast } from "@/hooks/use-toast";
import { useLang } from "@/contexts/language";
import { motion } from "framer-motion";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const sessionId = useCartSession();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { t } = useLang();

  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !!productId, queryKey: getGetProductQueryKey(productId) },
  });

  const { data: relatedProducts } = useGetRelatedProducts(productId, {
    query: { enabled: !!productId, queryKey: getGetRelatedProductsQueryKey(productId) },
  });

  const addToCartMutation = useAddToCart();

  const handleAddToCart = () => {
    if (!product) return;
    addToCartMutation.mutate(
      { data: { sessionId, productId: product.id, quantity: 1 } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          toast({ title: t.added_to_cart, description: t.added_to_cart_desc });
        },
      }
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="aspect-[4/5] bg-muted w-full" />
          <div className="flex flex-col gap-6">
            <div className="h-10 bg-muted w-3/4" />
            <div className="h-6 bg-muted w-1/4" />
            <div className="h-32 bg-muted w-full" />
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h2 className="font-serif text-3xl mb-4">{t.product_not_found}</h2>
        <Link href="/catalog" className="mt-8 inline-block border-b border-foreground pb-1 font-sans text-xs uppercase tracking-widest">
          {t.back_to_collection}
        </Link>
      </div>
    );
  }

  const defaultImage = product.images?.[0] || "";

  return (
    <div className="w-full">
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Image */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
          >
            <div className="aspect-[4/5] bg-muted w-full overflow-hidden">
              {defaultImage && (
                <img src={defaultImage} alt={product.name} className="w-full h-full object-cover" />
              )}
            </div>
          </motion.div>

          {/* Details */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="flex flex-col"
          >
            <div className="mb-8 border-b border-border pb-8">
              <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-6 leading-tight">
                {t.product_name(product)}
              </h1>
              <p className="font-sans text-2xl font-light tracking-wider">
                {formatCurrency(product.price)}
              </p>
            </div>

            <div className="mb-10 space-y-6">
              <p className="font-serif text-lg leading-relaxed text-foreground/85">
                {t.product_desc(product)}
              </p>

              <div className="grid grid-cols-2 gap-x-8 gap-y-6 pt-6 mt-6 border-t border-border">
                {product.era && (
                  <div>
                    <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground block mb-1">{t.era}</span>
                    <span className="font-serif text-base">{product.era}</span>
                  </div>
                )}
                {product.origin && (
                  <div>
                    <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground block mb-1">{t.origin}</span>
                    <span className="font-serif text-base">{product.origin}</span>
                  </div>
                )}
                {product.material && (
                  <div>
                    <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground block mb-1">{t.material}</span>
                    <span className="font-serif text-base">{product.material}</span>
                  </div>
                )}
                {product.dimensions && (
                  <div>
                    <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground block mb-1">{t.dimensions}</span>
                    <span className="font-serif text-base">{product.dimensions}</span>
                  </div>
                )}
                {product.condition && (
                  <div>
                    <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground block mb-1">{t.condition}</span>
                    <span className="font-serif text-base">{product.condition}</span>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!product.inStock || addToCartMutation.isPending}
              className="w-full bg-foreground text-background py-5 px-8 font-sans text-xs uppercase tracking-[0.25em] hover:bg-foreground/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              {t.add_to_cart}
              {addToCartMutation.isPending && (
                <span className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
              )}
            </button>
            {!product.inStock && (
              <p className="text-center text-destructive text-sm mt-3 font-serif">{t.out_of_stock}</p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="bg-muted/30 py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="font-serif text-3xl mb-2">{t.related_title}</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.slice(0, 4).map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
