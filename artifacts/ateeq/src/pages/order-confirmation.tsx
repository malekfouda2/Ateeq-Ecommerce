import { useParams, Link } from "wouter";
import { useGetOrder } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { motion } from "framer-motion";

export default function OrderConfirmation() {
  const { id } = useParams();
  const orderId = Number(id);

  const { data: order, isLoading } = useGetOrder(orderId, {
    query: { enabled: !!orderId }
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-32 flex justify-center">
        <div className="w-8 h-8 border-2 border-border border-t-foreground rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-32 text-center">
        <h2 className="font-serif text-2xl mb-4">لم يتم العثور على الطلب</h2>
        <Link href="/" className="text-sm uppercase tracking-widest border-b border-foreground pb-1">
          العودة للرئيسية <span className="opacity-70 text-[0.65rem] ml-2" dir="ltr">Return Home</span>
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
        <div className="w-20 h-20 border border-foreground rounded-full flex items-center justify-center mx-auto mb-8 text-foreground">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round">
            <polyline points="20 6 9 17 4 12"></polyline>
          </svg>
        </div>
        <h1 className="font-serif text-4xl mb-4 text-foreground">شكرًا لتسوقكم معنا</h1>
        <p className="font-sans text-sm tracking-[0.2em] uppercase text-muted-foreground mb-8">Thank you for your order</p>
        
        <p className="font-serif text-lg text-foreground/80 leading-relaxed max-w-xl mx-auto mb-4" dir="rtl">
          لقد تلقينا طلبكم بنجاح. سيقوم فريقنا بالتواصل معكم قريباً لتأكيد موعد التسليم.
        </p>
        <p className="font-sans text-sm text-muted-foreground/80 leading-relaxed max-w-xl mx-auto">
          We have received your order successfully. Our team will contact you soon to confirm the delivery time.
        </p>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="bg-muted/20 border border-border p-8 md:p-12"
        dir="rtl"
      >
        <div className="flex flex-col md:flex-row justify-between mb-12 pb-8 border-b border-border gap-8">
          <div>
            <p className="font-serif text-sm text-muted-foreground mb-1">رقم الطلب</p>
            <p className="font-sans font-medium tracking-wider" dir="ltr">#{order.id.toString().padStart(6, '0')}</p>
          </div>
          <div>
            <p className="font-serif text-sm text-muted-foreground mb-1">تاريخ الطلب</p>
            <p className="font-sans text-sm" dir="ltr">
              {new Date(order.createdAt).toLocaleDateString('en-GB', {
                day: 'numeric', month: 'short', year: 'numeric'
              })}
            </p>
          </div>
          <div>
            <p className="font-serif text-sm text-muted-foreground mb-1">طريقة الدفع</p>
            <p className="font-serif text-sm">
              {order.status === 'pending' ? 'عند الاستلام' : 'تم الدفع'}
            </p>
          </div>
        </div>

        <div className="mb-12">
          <h3 className="font-serif text-xl mb-6">تفاصيل الطلب</h3>
          <div className="space-y-6">
            {order.items.map(item => (
              <div key={item.id} className="flex justify-between items-center border-b border-border/50 pb-6 last:border-0 last:pb-0">
                <div className="flex gap-4 items-center">
                  <div className="w-16 h-20 bg-muted flex-shrink-0">
                    <img 
                      src={item.imageUrl || "/images/placeholder.png"} 
                      alt={item.productNameAr || item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <p className="font-serif text-base">{item.productNameAr}</p>
                    <p className="font-sans text-[0.65rem] uppercase tracking-widest text-muted-foreground mt-1" dir="ltr">{item.productName}</p>
                    <p className="font-sans text-sm mt-2 text-muted-foreground">الكمية: {item.quantity}</p>
                  </div>
                </div>
                <p className="font-sans font-medium" dir="ltr">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-border pt-8 space-y-4">
          <div className="flex justify-between items-center text-sm">
            <span className="font-serif text-muted-foreground">المجموع الفرعي</span>
            <span className="font-sans" dir="ltr">{formatCurrency(order.subtotal)}</span>
          </div>
          <div className="flex justify-between items-center text-sm">
            <span className="font-serif text-muted-foreground">التوصيل</span>
            <span className="font-sans" dir="ltr">{formatCurrency(order.shippingCost || 150)}</span>
          </div>
          <div className="flex justify-between items-center pt-4 border-t border-border/50">
            <span className="font-serif text-xl">الإجمالي</span>
            <span className="font-sans text-xl font-medium" dir="ltr">{formatCurrency(order.total)}</span>
          </div>
        </div>
      </motion.div>

      <div className="mt-16 text-center">
        <Link href="/" className="inline-flex items-center justify-center bg-foreground text-background px-8 py-4 font-sans text-sm uppercase tracking-widest hover:bg-foreground/90 transition-colors">
          <span className="font-serif text-lg ml-3">العودة للرئيسية</span>
          <span className="text-[0.65rem] opacity-70">Return Home</span>
        </Link>
      </div>
    </div>
  );
}
