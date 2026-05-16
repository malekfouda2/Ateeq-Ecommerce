import { useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetCart, useCreateOrder, getGetCartQueryKey, OrderInputPaymentMethod } from "@workspace/api-client-react";
import { useCartSession } from "@/hooks/use-cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const GOVERNORATES = [
  "القاهرة", "الإسكندرية", "الجيزة", "الشرقية", "الدقهلية", "البحيرة", "المنوفية", 
  "القليوبية", "الغربية", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس", 
  "شمال سيناء", "جنوب سيناء", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج", 
  "قنا", "الأقصر", "أسوان", "البحر الأحمر", "مطروح", "الوادي الجديد"
];

const checkoutSchema = z.object({
  customerNameAr: z.string().min(2, "الاسم مطلوب"),
  customerName: z.string().min(2, "Name is required"),
  customerPhone: z.string().min(10, "رقم الهاتف غير صحيح"),
  customerEmail: z.string().email("البريد الإلكتروني غير صحيح").optional().or(z.literal('')),
  shippingAddress: z.object({
    governorate: z.string().min(2, "المحافظة مطلوبة"),
    city: z.string().min(2, "المدينة مطلوبة"),
    district: z.string().optional(),
    street: z.string().min(5, "الشارع مطلوب"),
    apartment: z.string().optional(),
    postalCode: z.string().optional()
  }),
  paymentMethod: z.nativeEnum(OrderInputPaymentMethod),
  notes: z.string().optional()
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const sessionId = useCartSession();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const { data: cart, isLoading } = useGetCart({ sessionId }, {
    query: { enabled: !!sessionId }
  });

  const createOrderMutation = useCreateOrder();

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerNameAr: "",
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      shippingAddress: {
        governorate: "",
        city: "",
        district: "",
        street: "",
        apartment: "",
        postalCode: ""
      },
      paymentMethod: OrderInputPaymentMethod.cash_on_delivery,
      notes: ""
    }
  });

  useEffect(() => {
    if (!isLoading && (!cart || cart.items.length === 0)) {
      setLocation("/cart");
    }
  }, [cart, isLoading, setLocation]);

  const onSubmit = (data: CheckoutFormValues) => {
    createOrderMutation.mutate({
      data: {
        sessionId,
        ...data
      }
    }, {
      onSuccess: (order) => {
        // clear cart session client-side by generating a new one
        localStorage.setItem("ateeq_session_id", crypto.randomUUID());
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
        
        setLocation(`/order-confirmation/${order.id}`);
      },
      onError: () => {
        toast({
          title: "حدث خطأ",
          description: "عذراً، لم نتمكن من إتمام الطلب. يرجى المحاولة مرة أخرى.",
          variant: "destructive"
        });
      }
    });
  };

  if (isLoading || !cart || cart.items.length === 0) {
    return <div className="container mx-auto px-4 py-32 text-center">جاري التحميل...</div>;
  }

  return (
    <div className="container mx-auto px-4 py-16 max-w-6xl">
      <div className="text-center mb-16 border-b border-border pb-8">
        <h1 className="font-serif text-4xl mb-2">إتمام الطلب</h1>
        <p className="font-sans text-xs uppercase tracking-widest text-muted-foreground">Checkout</p>
      </div>

      <div className="flex flex-col lg:flex-row-reverse gap-16 items-start" dir="rtl">
        {/* Order Summary */}
        <div className="w-full lg:w-96 bg-muted/30 p-8 sticky top-28 order-first lg:order-last">
          <h2 className="font-serif text-2xl mb-6 border-b border-border pb-4">الطلب</h2>
          
          <div className="space-y-4 mb-8">
            {cart.items.map(item => (
              <div key={item.id} className="flex gap-4 items-center">
                <div className="w-16 h-20 bg-muted flex-shrink-0 relative">
                  <img 
                    src={item.product?.images?.[0] || "/images/placeholder.png"} 
                    alt={item.product?.nameAr}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute -top-2 -right-2 bg-foreground text-background text-xs w-5 h-5 flex items-center justify-center rounded-full font-sans">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1">
                  <p className="font-serif text-sm">{item.product?.nameAr}</p>
                  <p className="font-sans text-[0.65rem] text-muted-foreground mt-1 tracking-wider uppercase" dir="ltr">{item.product?.name}</p>
                </div>
                <p className="font-sans text-sm" dir="ltr">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>

          <div className="space-y-3 mb-6 text-sm border-t border-border pt-6">
            <div className="flex justify-between items-center">
              <span className="font-serif">المجموع الفرعي</span>
              <span className="font-sans" dir="ltr">{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-serif">التوصيل (داخل مصر)</span>
              <span className="font-sans" dir="ltr">{formatCurrency(150)}</span>
            </div>
          </div>
          
          <div className="flex justify-between items-end border-t border-border pt-4">
            <span className="font-serif text-lg">الإجمالي</span>
            <span className="font-sans text-xl font-medium" dir="ltr">{formatCurrency(cart.subtotal + 150)}</span>
          </div>
        </div>

        {/* Form */}
        <div className="flex-1 w-full">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-12">
              
              {/* Personal Info */}
              <div className="space-y-6">
                <h3 className="font-serif text-2xl border-b border-border pb-2">المعلومات الشخصية</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="customerNameAr"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-serif text-base">الاسم (بالعربية)</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground" />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem dir="ltr">
                        <FormLabel className="font-sans text-xs uppercase tracking-widest">Name (English)</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground font-sans text-sm" />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="customerPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-serif text-base">رقم الهاتف</FormLabel>
                        <FormControl>
                          <Input {...field} dir="ltr" className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground font-sans text-sm text-right" placeholder="+20 1..." />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="customerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-serif text-base">البريد الإلكتروني <span className="text-muted-foreground text-xs">(اختياري)</span></FormLabel>
                        <FormControl>
                          <Input {...field} dir="ltr" type="email" className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground font-sans text-sm text-right" />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Shipping Info */}
              <div className="space-y-6">
                <h3 className="font-serif text-2xl border-b border-border pb-2">عنوان التوصيل</h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="shippingAddress.governorate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-serif text-base">المحافظة</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value} dir="rtl">
                          <FormControl>
                            <SelectTrigger className="bg-transparent rounded-none border-border focus:ring-0 focus:border-foreground">
                              <SelectValue placeholder="اختر المحافظة" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="rounded-none border-border">
                            {GOVERNORATES.map(gov => (
                              <SelectItem key={gov} value={gov} className="font-serif rounded-none cursor-pointer focus:bg-muted focus:text-foreground">
                                {gov}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shippingAddress.city"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-serif text-base">المدينة / المنطقة</FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground" />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="shippingAddress.street"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-serif text-base">اسم الشارع ورقم المبنى</FormLabel>
                      <FormControl>
                        <Input {...field} className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground" />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="shippingAddress.apartment"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-serif text-base">رقم الشقة / الطابق <span className="text-muted-foreground text-xs">(اختياري)</span></FormLabel>
                        <FormControl>
                          <Input {...field} className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground" />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="shippingAddress.postalCode"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="font-serif text-base">الرمز البريدي <span className="text-muted-foreground text-xs">(اختياري)</span></FormLabel>
                        <FormControl>
                          <Input {...field} dir="ltr" className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground font-sans text-sm text-right" />
                        </FormControl>
                        <FormMessage className="text-xs" />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Payment Method */}
              <div className="space-y-6">
                <h3 className="font-serif text-2xl border-b border-border pb-2">طريقة الدفع</h3>
                
                <FormField
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem className="space-y-4">
                      <FormControl>
                        <RadioGroup
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                          className="flex flex-col space-y-2"
                        >
                          <FormItem className="flex items-center space-x-3 space-x-reverse space-y-0 p-4 border border-border bg-muted/20 cursor-pointer transition-colors hover:bg-muted/40">
                            <FormControl>
                              <RadioGroupItem value={OrderInputPaymentMethod.cash_on_delivery} className="text-foreground border-foreground/50" />
                            </FormControl>
                            <FormLabel className="font-serif text-lg cursor-pointer flex-1 flex items-center justify-between">
                              <span>الدفع عند الاستلام</span>
                              <span className="font-sans text-[0.65rem] uppercase tracking-widest text-muted-foreground">Cash on Delivery</span>
                            </FormLabel>
                          </FormItem>
                          <FormItem className="flex items-center space-x-3 space-x-reverse space-y-0 p-4 border border-border bg-muted/20 cursor-pointer transition-colors hover:bg-muted/40">
                            <FormControl>
                              <RadioGroupItem value={OrderInputPaymentMethod.bank_transfer} className="text-foreground border-foreground/50" />
                            </FormControl>
                            <FormLabel className="font-serif text-lg cursor-pointer flex-1 flex items-center justify-between">
                              <span>تحويل بنكي</span>
                              <span className="font-sans text-[0.65rem] uppercase tracking-widest text-muted-foreground">Bank Transfer</span>
                            </FormLabel>
                          </FormItem>
                        </RadioGroup>
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              {/* Notes */}
              <div className="space-y-6">
                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-serif text-base">ملاحظات إضافية <span className="text-muted-foreground text-xs">(اختياري)</span></FormLabel>
                      <FormControl>
                        <Textarea 
                          {...field} 
                          className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground min-h-[100px] resize-none" 
                          placeholder="أي تعليمات خاصة بالتوصيل أو التغليف..."
                        />
                      </FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )}
                />
              </div>

              <button 
                type="submit"
                disabled={createOrderMutation.isPending}
                className="w-full bg-foreground text-background py-5 flex flex-col items-center justify-center hover:bg-foreground/90 transition-colors disabled:opacity-50"
              >
                <span className="font-serif text-xl mb-1 flex items-center gap-3">
                  تأكيد الطلب
                  {createOrderMutation.isPending && (
                    <span className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin"></span>
                  )}
                </span>
                <span className="font-sans text-[0.65rem] uppercase tracking-widest opacity-80" dir="ltr">Confirm Order</span>
              </button>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
