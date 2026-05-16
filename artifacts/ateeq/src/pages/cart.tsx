import { Link, useLocation } from "wouter";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, getGetCartQueryKey } from "@workspace/api-client-react";
import { useCartSession } from "@/hooks/use-cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Cart() {
  const sessionId = useCartSession();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();

  const { data: cart, isLoading } = useGetCart({ sessionId }, {
    query: { enabled: !!sessionId }
  });

  const updateCartItemMutation = useUpdateCartItem();
  const removeCartItemMutation = useRemoveCartItem();

  const handleUpdateQuantity = (cartItemId: number, quantity: number) => {
    if (quantity < 1) return;
    updateCartItemMutation.mutate(
      { cartItemId, data: { quantity } },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        }
      }
    );
  };

  const handleRemoveItem = (cartItemId: number) => {
    removeCartItemMutation.mutate(
      { cartItemId },
      {
        onSuccess: () => {
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-24 animate-pulse max-w-4xl">
        <div className="h-10 bg-muted w-1/3 mb-16 mx-auto"></div>
        <div className="space-y-8">
          {[1, 2].map(i => (
            <div key={i} className="flex gap-6">
              <div className="w-24 h-32 bg-muted flex-shrink-0"></div>
              <div className="flex-1 space-y-4">
                <div className="h-6 bg-muted w-1/2"></div>
                <div className="h-4 bg-muted w-1/4"></div>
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
        <h1 className="font-serif text-4xl mb-4">الحقيبة فارغة</h1>
        <p className="font-sans text-sm uppercase tracking-widest text-muted-foreground mb-12">Your cart is empty</p>
        <Link href="/catalog" className="inline-flex items-center justify-center border border-foreground px-8 py-4 text-sm uppercase tracking-widest hover:bg-foreground hover:text-background transition-colors">
          استكشف المجموعة <span className="ml-3 text-[0.65rem] opacity-70">Explore Collection</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-16 lg:py-24 max-w-5xl">
      <div className="text-center mb-16 border-b border-border pb-8">
        <h1 className="font-serif text-4xl mb-2">الحقيبة</h1>
        <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground">Shopping Cart</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-16 items-start">
        {/* Cart Items */}
        <div className="flex-1 w-full space-y-10">
          {cart.items.map((item, index) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.4, delay: index * 0.1 }}
              className="flex gap-6 group"
            >
              <Link href={`/product/${item.productId}`} className="w-24 md:w-32 aspect-[4/5] bg-muted overflow-hidden flex-shrink-0">
                <img 
                  src={item.product?.images?.[0] || "/images/placeholder.png"} 
                  alt={item.product?.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </Link>
              
              <div className="flex flex-col flex-1 py-1">
                <div className="flex justify-between items-start mb-2">
                  <Link href={`/product/${item.productId}`} className="hover:text-primary transition-colors">
                    <h3 className="font-serif text-xl">{item.product?.nameAr}</h3>
                    <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground mt-1">{item.product?.name}</p>
                  </Link>
                  <p className="font-sans text-sm font-medium tracking-wider">
                    {formatCurrency(item.price * item.quantity)}
                  </p>
                </div>
                
                <div className="mt-auto flex items-center justify-between">
                  <div className="flex items-center border border-border">
                    <button 
                      onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                      disabled={updateCartItemMutation.isPending}
                      className="px-3 py-1 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                    >
                      -
                    </button>
                    <span className="font-sans text-sm w-8 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                      disabled={updateCartItemMutation.isPending}
                      className="px-3 py-1 text-muted-foreground hover:text-foreground transition-colors disabled:opacity-50"
                    >
                      +
                    </button>
                  </div>
                  
                  <button 
                    onClick={() => handleRemoveItem(item.id)}
                    disabled={removeCartItemMutation.isPending}
                    className="font-serif text-sm text-muted-foreground hover:text-destructive transition-colors flex items-center gap-2"
                  >
                    إزالة <span className="font-sans text-[0.6rem] uppercase tracking-widest opacity-70">Remove</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-80 bg-muted/30 p-8 sticky top-28">
          <h2 className="font-serif text-2xl mb-6 border-b border-border pb-4">الملخص</h2>
          
          <div className="space-y-4 mb-8">
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground flex flex-col">
                <span className="font-serif">المجموع الفرعي</span>
                <span className="font-sans text-[0.6rem] uppercase tracking-widest">Subtotal</span>
              </span>
              <span className="font-sans tracking-wider">{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between items-center text-sm">
              <span className="text-muted-foreground flex flex-col">
                <span className="font-serif">الشحن</span>
                <span className="font-sans text-[0.6rem] uppercase tracking-widest">Shipping</span>
              </span>
              <span className="font-serif text-xs">يحسب في الخطوة القادمة</span>
            </div>
          </div>
          
          <div className="flex justify-between items-end border-t border-border pt-6 mb-8">
            <span className="font-serif flex flex-col">
              <span className="text-lg">الإجمالي</span>
              <span className="font-sans text-[0.65rem] uppercase tracking-widest text-muted-foreground">Total</span>
            </span>
            <span className="font-sans text-xl font-medium tracking-wider">{formatCurrency(cart.subtotal)}</span>
          </div>
          
          <button 
            onClick={() => setLocation("/checkout")}
            className="w-full bg-foreground text-background py-4 flex flex-col items-center justify-center hover:bg-foreground/90 transition-colors"
          >
            <span className="font-serif text-lg mb-1">إتمام الطلب</span>
            <span className="font-sans text-[0.65rem] uppercase tracking-widest opacity-80">Proceed to Checkout</span>
          </button>
        </div>
      </div>
    </div>
  );
}
