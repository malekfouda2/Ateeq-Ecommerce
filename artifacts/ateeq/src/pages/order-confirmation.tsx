import { useParams, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { useLang } from "@/contexts/language";
import { motion } from "framer-motion";

export default function OrderConfirmation() {
  const { id } = useParams();
  const orderId = Number(id);
  const { t } = useLang();

  const { data: order, isLoading } = useGetOrder(orderId, {
    query: { enabled: !!orderId, queryKey: getGetOrderQueryKey(orderId) },
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-32 flex justify-center">
        <div className="w-8 h-8 border-2 border-border border-t-foreground rounded-full animate-spin" />
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h2 className="font-serif text-2xl mb-4">{t.order_not_found}</h2>
        <Link href="/" className="font-sans text-xs uppercase tracking-widest border-b border-foreground pb-1">
          {t.return_home}
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-24 max-w-3xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="text-center mb-16"
      >
        <div className="w-16 h-16 border border-foreground/30 rounded-full flex items-center justify-center mx-auto mb-8">
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12" />
          </svg>
        </div>
        <h1 className="font-serif text-4xl mb-6 text-foreground">{t.thanks_title}</h1>
        <p className="font-serif text-lg text-foreground/75 leading-relaxed max-w-xl mx-auto">
          {t.thanks_body}
        </p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="bg-muted/20 border border-border p-8 md:p-12"
      >
        <div className="flex flex-col md:flex-row justify-between mb-12 pb-8 border-b border-border gap-8">
          <div>
            <p className="font-sans text-[0.6rem] uppercase tracking-widest text-muted-foreground mb-2">{t.order_number}</p>
            <p className="font-sans font-medium tracking-wider">#{order.id.toString().padStart(6, "0")}</p>
          </div>
          <div>
            <p className="font-sans text-[0.6rem] uppercase tracking-widest text-muted-foreground mb-2">{t.order_date}</p>
            <p className="font-sans text-sm">
              {new Date(order.createdAt).toLocaleDateString("en-GB", {
                day: "numeric", month: "short", year: "numeric",
              })}
            </p>
          </div>
          <div>
            <p className="font-sans text-[0.6rem] uppercase tracking-widest text-muted-foreground mb-2">{t.payment}</p>
            <p className="font-sans text-sm">
              {order.status === "pending" ? t.cash_on_delivery : t.bank_transfer}
            </p>
          </div>
        </div>

        <div className="mb-12">
          <h3 className="font-serif text-xl mb-6">{t.order_details}</h3>
          <div className="space-y-6">
            {order.items.map((item) => (
              <div key={item.id} className="flex justify-between items-center border-b border-border/40 pb-6 last:border-0 last:pb-0">
                <div className="flex gap-4 items-center">
                  <div className="w-14 h-18 bg-muted flex-shrink-0 overflow-hidden" style={{ height: "4.5rem" }}>
                    {item.imageUrl && (
                      <img src={item.imageUrl} alt={item.productName} className="w-full h-full object-cover" />
                    )}
                  </div>
                  <div>
                    <p className="font-serif text-base">
                      {item.productNameAr || item.productName}
                    </p>
                    <p className="font-sans text-xs text-muted-foreground mt-1 tracking-wider">
                      {t.quantity}: {item.quantity}
                    </p>
                  </div>
                </div>
                <p className="font-sans font-medium text-sm">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border pt-8 space-y-4">
          <div className="flex justify-between items-center text-sm">
            <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground">{t.subtotal}</span>
            <span className="font-sans">{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground">{t.shipping}</span>
            <span className="font-sans">{formatCurrency(order.shippingCost || 150)}</span>
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-border/50">
            <span className="font-sans text-xs uppercase tracking-widest">{t.total}</span>
            <span className="font-sans text-xl font-medium">{formatCurrency(order.total)}</span>
          </div>
        </div>
      </motion.div>

      <div className="mt-16 text-center">
        <Link href="/" className="inline-flex items-center justify-center bg-foreground text-background px-10 py-4 font-sans text-xs uppercase tracking-[0.2em] hover:bg-foreground/90 transition-colors">
          {t.return_home}
        </Link>
      </div>
    </div>
  );
}
