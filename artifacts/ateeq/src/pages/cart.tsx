import { Link, useLocation } from "wouter";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { useCartSession } from "@/hooks/use-cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";
import { useLang } from "@/contexts/language";
import { motion } from "framer-motion";

export default function Cart() {
  const sessionId = useCartSession();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { t } = useLang();

  const { data: cart, isLoading } = useGetCart({ sessionId }, {
    query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) },
  });

  const updateCartItemMutation = useUpdateCartItem();
  const removeCartItemMutation = useRemoveCartItem();

  const handleUpdateQuantity = (cartItemId: number, quantity: number) => {
    if (quantity < 1) return;
    updateCartItemMutation.mutate(
      { cartItemId, data: { quantity } },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) }) }
    );
  };

  const handleRemoveItem = (cartItemId: number) => {
    removeCartItemMutation.mutate(
      { cartItemId },
      { onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) }) }
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 animate-pulse max-w-4xl">
        <div className="h-10 bg-muted w-1/3 mb-16 mx-auto" />
        <div className="space-y-8">
          {[1, 2].map((i) => (
            <div key={i} className="flex gap-6">
              <div className="w-24 h-32 bg-muted flex-shrink-0" />
              <div className="flex-1 space-y-4">
                <div className="h-6 bg-muted w-1/2" />
                <div className="h-4 bg-muted w-1/4" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-32 text-center max-w-2xl">
        <h1 className="font-serif text-4xl mb-4">{t.cart_empty_title}</h1>
        <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground mb-12">{t.cart_empty_sub}</p>
        <Link href="/catalog" className="inline-flex items-center justify-center border border-foreground px-10 py-4 font-sans text-xs uppercase tracking-[0.2em] hover:bg-foreground hover:text-background transition-colors">
          {t.explore_collection}
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 lg:py-24 max-w-5xl">
      <div className="text-center mb-16 border-b border-border pb-8">
        <h1 className="font-serif text-4xl mb-2">{t.cart_title}</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-16 items-start">
        {/* Cart Items */}
        <div className="flex-1 w-full space-y-10">
          {cart.items.map((item, index) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.08 }}
              className="flex gap-6 group"
            >
              <Link href={`/product/${item.productId}`} className="w-24 md:w-32 aspect-[4/5] bg-muted overflow-hidden flex-shrink-0">
                {item.product?.images?.[0] && (
                  <img
                    src={item.product.images[0]}
                    alt={item.product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  />
                )}
              </Link>

              <div className="flex flex-col flex-1 py-1">
                <div className="flex justify-between items-start mb-4">
                  <Link href={`/product/${item.productId}`} className="hover:text-primary transition-colors">
                    <h3 className="font-serif text-xl leading-snug">
                      {item.product ? t.product_name(item.product as { nameAr: string; name: string }) : ""}
                    </h3>
                  </Link>
                  <p className="font-sans text-sm font-medium tracking-wider ms-4 flex-shrink-0">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>

                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center border border-border">
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      disabled={updateCartItemMutation.isPending}
                      className="w-9 h-9 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 flex items-center justify-center"
                    >
                      −
                    </button>
                    <span className="font-sans text-sm w-8 text-center">{item.quantity}</span>
                    <button
                      onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      disabled={updateCartItemMutation.isPending}
                      className="w-9 h-9 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50 flex items-center justify-center"
                    >
                      +
                    </button>
                  </div>

                  <button
                    onClick={() => handleRemoveItem(item.id)}
                    disabled={removeCartItemMutation.isPending}
                    className="font-sans text-[0.65rem] uppercase tracking-widest text-muted-foreground hover:text-destructive transition-colors"
                  >
                    {t.remove}
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-80 bg-muted/20 border border-border p-8 lg:sticky top-28">
          <h2 className="font-serif text-2xl mb-6 border-b border-border pb-4">{t.order_summary}</h2>

          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center text-sm">
              <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground">{t.subtotal}</span>
              <span className="font-sans tracking-wider">{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground">{t.shipping}</span>
              <span className="font-sans text-xs text-muted-foreground">{t.shipping_note}</span>
            </div>
          </div>

          <div className="flex justify-between items-center border-t border-border pt-6 mb-8">
            <span className="font-sans text-xs uppercase tracking-widest">{t.total}</span>
            <span className="font-sans text-xl font-medium tracking-wider">{formatCurrency(cart.subtotal)}</span>
          </div>

          <button
            onClick={() => setLocation("/checkout")}
            className="w-full bg-foreground text-background py-4 font-sans text-xs uppercase tracking-[0.2em] hover:bg-foreground/90 transition-colors"
          >
            {t.proceed_checkout}
          </button>
        </div>
      </div>
    </div>
  );
}
