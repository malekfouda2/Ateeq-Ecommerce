import { useEffect } from "react";
import { useLocation } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useGetCart, useCreateOrder, getGetCartQueryKey, OrderInputPaymentMethod } from "@workspace/api-client-react";
import { useCartSession } from "@/hooks/use-cart-session";
import { useQueryClient } from "@tanstack/react-query";
import { formatCurrency } from "@/lib/utils";
import { useLang } from "@/contexts/language";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

const GOVERNORATES_AR = [
  "القاهرة", "الإسكندرية", "الجيزة", "الشرقية", "الدقهلية", "البحيرة", "المنوفية",
  "القليوبية", "الغربية", "كفر الشيخ", "دمياط", "بورسعيد", "الإسماعيلية", "السويس",
  "شمال سيناء", "جنوب سيناء", "الفيوم", "بني سويف", "المنيا", "أسيوط", "سوهاج",
  "قنا", "الأقصر", "أسوان", "البحر الأحمر", "مطروح", "الوادي الجديد",
];

const GOVERNORATES_EN = [
  "Cairo", "Alexandria", "Giza", "Sharqia", "Dakahlia", "Beheira", "Monufia",
  "Qalyubia", "Gharbia", "Kafr el-Sheikh", "Damietta", "Port Said", "Ismailia", "Suez",
  "North Sinai", "South Sinai", "Faiyum", "Beni Suef", "Minya", "Asyut", "Sohag",
  "Qena", "Luxor", "Aswan", "Red Sea", "Matruh", "New Valley",
];

const checkoutSchema = z.object({
  customerNameAr: z.string().min(2),
  customerName: z.string().min(2),
  customerPhone: z.string().min(10),
  customerEmail: z.string().email().optional().or(z.literal("")),
  shippingAddress: z.object({
    governorate: z.string().min(2),
    city: z.string().min(2),
    district: z.string().optional(),
    street: z.string().min(5),
    apartment: z.string().optional(),
    postalCode: z.string().optional(),
  }),
  paymentMethod: z.nativeEnum(OrderInputPaymentMethod),
  notes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

export default function Checkout() {
  const sessionId = useCartSession();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { t, lang } = useLang();

  const { data: cart, isLoading } = useGetCart({ sessionId }, {
    query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) },
  });

  const createOrderMutation = useCreateOrder();

  const form = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      customerNameAr: "",
      customerName: "",
      customerPhone: "",
      customerEmail: "",
      shippingAddress: { governorate: "", city: "", district: "", street: "", apartment: "", postalCode: "" },
      paymentMethod: OrderInputPaymentMethod.cash_on_delivery,
      notes: "",
    },
  });

  useEffect(() => {
    if (!isLoading && (!cart || cart.items.length === 0)) setLocation("/cart");
  }, [cart, isLoading, setLocation]);

  const onSubmit = (data: CheckoutFormValues) => {
    createOrderMutation.mutate(
      { data: { sessionId, ...data } },
      {
        onSuccess: (order) => {
          localStorage.setItem("ateeq_session_id", crypto.randomUUID());
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey({ sessionId }) });
          setLocation(`/order-confirmation/${order.id}`);
        },
        onError: () => {
          toast({ title: t.error_title, description: t.error_order, variant: "destructive" });
        },
      }
    );
  };

  if (isLoading || !cart || cart.items.length === 0) {
    return <div className="container mx-auto px-4 py-32 text-center font-serif text-xl">{t.loading}</div>;
  }

  const governorates = lang === "ar" ? GOVERNORATES_AR : GOVERNORATES_EN;
  const inputClass = "bg-transparent rounded-none border-0 border-b border-border focus-visible:ring-0 focus-visible:border-foreground font-sans text-sm px-0";
  const labelClass = "font-sans text-[0.6rem] uppercase tracking-[0.2em] text-muted-foreground";

  return (
    <div className="container mx-auto px-4 py-16 max-w-6xl">
      <div className="text-center mb-16 border-b border-border pb-8">
        <h1 className="font-serif text-4xl">{t.checkout_title}</h1>
      </div>

      <div className="flex flex-col lg:flex-row gap-16 items-start">
        {/* Form */}
        <div className="flex-1 w-full">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-14">

              {/* Personal Info */}
              <div className="space-y-6">
                <h3 className="font-serif text-2xl border-b border-border pb-3">{t.personal_info}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FormField control={form.control} name="customerNameAr" render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>{t.name_ar}</FormLabel>
                      <FormControl><Input {...field} className={inputClass} /></FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="customerName" render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>{t.name_en}</FormLabel>
                      <FormControl><Input {...field} className={inputClass} /></FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )} />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FormField control={form.control} name="customerPhone" render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>{t.phone}</FormLabel>
                      <FormControl><Input {...field} dir="ltr" className={`${inputClass} text-start`} placeholder="+20 1..." /></FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="customerEmail" render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>{t.email} <span className="opacity-50">({t.optional})</span></FormLabel>
                      <FormControl><Input {...field} dir="ltr" type="email" className={`${inputClass} text-start`} /></FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )} />
                </div>
              </div>

              {/* Shipping */}
              <div className="space-y-6">
                <h3 className="font-serif text-2xl border-b border-border pb-3">{t.shipping_address}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FormField control={form.control} name="shippingAddress.governorate" render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>{t.governorate}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger className="bg-transparent rounded-none border-0 border-b border-border focus:ring-0 focus:border-foreground px-0 font-sans text-sm">
                            <SelectValue placeholder={t.select_governorate} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent className="rounded-none border-border max-h-64">
                          {governorates.map((gov) => (
                            <SelectItem key={gov} value={gov} className="rounded-none cursor-pointer font-sans text-sm">
                              {gov}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="shippingAddress.city" render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>{t.city}</FormLabel>
                      <FormControl><Input {...field} className={inputClass} /></FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )} />
                </div>
                <FormField control={form.control} name="shippingAddress.street" render={({ field }) => (
                  <FormItem>
                    <FormLabel className={labelClass}>{t.street}</FormLabel>
                    <FormControl><Input {...field} className={inputClass} /></FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <FormField control={form.control} name="shippingAddress.apartment" render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>{t.apartment} <span className="opacity-50">({t.optional})</span></FormLabel>
                      <FormControl><Input {...field} className={inputClass} /></FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )} />
                  <FormField control={form.control} name="shippingAddress.postalCode" render={({ field }) => (
                    <FormItem>
                      <FormLabel className={labelClass}>{t.postal_code} <span className="opacity-50">({t.optional})</span></FormLabel>
                      <FormControl><Input {...field} dir="ltr" className={`${inputClass} text-start`} /></FormControl>
                      <FormMessage className="text-xs" />
                    </FormItem>
                  )} />
                </div>
              </div>

              {/* Payment */}
              <div className="space-y-6">
                <h3 className="font-serif text-2xl border-b border-border pb-3">{t.payment_method}</h3>
                <FormField control={form.control} name="paymentMethod" render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <RadioGroup onValueChange={field.onChange} defaultValue={field.value} className="flex flex-col space-y-3">
                        {[
                          { value: OrderInputPaymentMethod.cash_on_delivery, label: t.cash_on_delivery },
                          { value: OrderInputPaymentMethod.bank_transfer, label: t.bank_transfer },
                        ].map((option) => (
                          <FormItem key={option.value} className="flex items-center gap-4 p-4 border border-border cursor-pointer transition-colors hover:bg-muted/30 space-y-0">
                            <FormControl>
                              <RadioGroupItem value={option.value} className="border-foreground/50" />
                            </FormControl>
                            <FormLabel className="font-serif text-lg cursor-pointer">{option.label}</FormLabel>
                          </FormItem>
                        ))}
                      </RadioGroup>
                    </FormControl>
                    <FormMessage className="text-xs" />
                  </FormItem>
                )} />
              </div>

              {/* Notes */}
              <FormField control={form.control} name="notes" render={({ field }) => (
                <FormItem>
                  <FormLabel className={labelClass}>{t.notes} <span className="opacity-50">({t.optional})</span></FormLabel>
                  <FormControl>
                    <Textarea {...field} className="bg-transparent rounded-none border-border focus-visible:ring-0 focus-visible:border-foreground min-h-[90px] resize-none font-sans text-sm" placeholder={t.notes_placeholder} />
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )} />

              <button
                type="submit"
                disabled={createOrderMutation.isPending}
                className="w-full bg-foreground text-background py-5 font-sans text-xs uppercase tracking-[0.25em] hover:bg-foreground/90 transition-colors disabled:opacity-50 flex items-center justify-center gap-3"
              >
                {t.confirm_order}
                {createOrderMutation.isPending && (
                  <span className="w-4 h-4 border-2 border-background/30 border-t-background rounded-full animate-spin" />
                )}
              </button>
            </form>
          </Form>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-96 bg-muted/20 border border-border p-8 lg:sticky top-28">
          <h2 className="font-serif text-2xl mb-6 border-b border-border pb-4">{t.your_order}</h2>
          <div className="space-y-4 mb-8">
            {cart.items.map((item) => (
              <div key={item.id} className="flex gap-4 items-center">
                <div className="w-14 bg-muted flex-shrink-0 relative overflow-hidden" style={{ height: "4.5rem" }}>
                  {item.product?.images?.[0] && (
                    <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                  )}
                  <span className="absolute -top-1 -end-1 bg-foreground text-background text-[0.6rem] w-5 h-5 flex items-center justify-center rounded-full font-sans">
                    {item.quantity}
                  </span>
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-serif text-sm leading-snug truncate">
                    {item.product ? t.product_name(item.product as { nameAr: string; name: string }) : ""}
                  </p>
                </div>
                <p className="font-sans text-sm flex-shrink-0">{formatCurrency(item.price * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="space-y-3 mb-6 text-sm border-t border-border pt-6">
            <div className="flex justify-between items-center">
              <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground">{t.subtotal}</span>
              <span className="font-sans">{formatCurrency(cart.subtotal)}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="font-sans text-xs uppercase tracking-widest text-muted-foreground">{t.shipping_cost}</span>
              <span className="font-sans">{formatCurrency(150)}</span>
            </div>
          </div>
          <div className="flex justify-between items-center border-t border-border pt-4">
            <span className="font-sans text-xs uppercase tracking-widest">{t.total}</span>
            <span className="font-sans text-xl font-medium">{formatCurrency(cart.subtotal + 150)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
