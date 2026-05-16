import { useParams, Link } from "wouter";
import { useGetProduct, useGetRelatedProducts, useAddToCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useCartSession } from "@/hooks/use-cart-session";
import { formatCurrency } from "@/lib/utils";
import { ProductCard } from "@/components/product-card";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

export default function ProductDetail() {
  const { id } = useParams();
  const productId = Number(id);
  const sessionId = useCartSession();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: product, isLoading } = useGetProduct(productId, {
    query: { enabled: !!productId }
  });

  const { data: relatedProducts } = useGetRelatedProducts(productId, {
    query: { enabled: !!productId }
  });

  const addToCartMutation = useAddToCart();

  const handleAddToCart = () => {
    if (!product) return;
    
    addToCartMutation.mutate({
      data: {
        sessionId,
        productId: product.id,
        quantity: 1
      }
    }, {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        toast({
          title: "تم الإضافة إلى الحقيبة",
          description: "Added to your cart successfully.",
        });
      }
    });
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-16 animate-pulse">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
          <div className="aspect-square bg-muted w-full"></div>
          <div className="flex flex-col gap-6">
            <div className="h-10 bg-muted w-3/4"></div>
            <div className="h-6 bg-muted w-1/4"></div>
            <div className="h-32 bg-muted w-full"></div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h2 className="font-serif text-3xl mb-4">القطعة غير موجودة</h2>
        <p className="font-sans text-muted-foreground uppercase tracking-widest text-sm">Product not found</p>
        <Link href="/catalog" className="mt-8 inline-block border-b border-foreground pb-1 uppercase tracking-widest text-sm">
          العودة للمجموعة <span className="opacity-70 text-[0.65rem] ml-2">Back to Collection</span>
        </Link>
      </div>
    );
  }

  const defaultImage = product.images?.[0] || "/images/placeholder.png";

  return (
    <div className="w-full">
      {/* Product Section */}
      <section className="container mx-auto px-4 py-16 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Images */}
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8 }}
            className="flex flex-col gap-4"
          >
            <div className="aspect-[4/5] bg-muted w-full overflow-hidden">
              <img 
                src={defaultImage} 
                alt={product.name} 
                className="w-full h-full object-cover"
              />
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
              <h1 className="font-serif text-4xl md:text-5xl text-foreground mb-2 leading-tight">
                {product.nameAr}
              </h1>
              <p className="font-sans text-sm tracking-[0.2em] uppercase text-muted-foreground mb-6">
                {product.name}
              </p>
              <p className="font-sans text-2xl font-medium tracking-wider">
                {formatCurrency(product.price)}
              </p>
            </div>

            <div className="mb-10 space-y-6">
              <div className="prose prose-sm md:prose-base prose-neutral max-w-none">
                <p className="font-serif text-lg leading-relaxed text-foreground/90" dir="rtl">
                  {product.descriptionAr}
                </p>
                <p className="font-sans text-sm leading-loose tracking-wide text-muted-foreground mt-4">
                  {product.description}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-x-8 gap-y-4 pt-6 mt-6 border-t border-border">
                {product.era && (
                  <div>
                    <span className="font-serif text-lg block mb-1">الحقبة</span>
                    <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground block mb-1">Era</span>
                    <span className="font-sans text-sm">{product.era}</span>
                  </div>
                )}
                {product.origin && (
                  <div>
                    <span className="font-serif text-lg block mb-1">المصدر</span>
                    <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground block mb-1">Origin</span>
                    <span className="font-sans text-sm">{product.origin}</span>
                  </div>
                )}
                {product.material && (
                  <div>
                    <span className="font-serif text-lg block mb-1">المادة</span>
                    <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground block mb-1">Material</span>
                    <span className="font-sans text-sm">{product.material}</span>
                  </div>
                )}
                {product.dimensions && (
                  <div>
                    <span className="font-serif text-lg block mb-1">الأبعاد</span>
                    <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground block mb-1">Dimensions</span>
                    <span className="font-sans text-sm">{product.dimensions}</span>
                  </div>
                )}
                {product.condition && (
                  <div>
                    <span className="font-serif text-lg block mb-1">الحالة</span>
                    <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground block mb-1">Condition</span>
                    <span className="font-sans text-sm">{product.condition}</span>
                  </div>
                )}
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={!product.inStock || addToCartMutation.isPending}
              className="w-full bg-foreground text-background py-5 px-8 font-sans text-sm uppercase tracking-widest hover:bg-foreground/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-3"
            >
              <span className="font-serif text-lg">إضافة إلى الحقيبة</span>
              <span className="text-[0.65rem] opacity-70">Add to Cart</span>
              {addToCartMutation.isPending && (
                <span className="ml-2 w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin"></span>
              )}
            </button>
            {!product.inStock && (
              <p className="text-center text-destructive text-sm mt-3 font-serif">نفدت الكمية - Out of stock</p>
            )}
          </motion.div>
        </div>
      </section>

      {/* Related Products */}
      {relatedProducts && relatedProducts.length > 0 && (
        <section className="bg-muted/30 py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-16">
              <h2 className="font-serif text-3xl mb-2">قطع ذات صلة</h2>
              <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground">Related Pieces</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
              {relatedProducts.slice(0, 4).map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
