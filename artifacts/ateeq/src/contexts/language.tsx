import { createContext, useContext, useState, useEffect } from "react";

export type Lang = "ar" | "en";

const T = {
  ar: {
    nav_home: "الرئيسية",
    nav_collection: "المجموعة",
    nav_cart: "الحقيبة",
    cart_count: (n: number) => String(n),
    lang_toggle: "EN",
    footer_tagline: "تحف ومقتنيات عتيقة مختارة لبيوت مصر",
    footer_rights: `© ${new Date().getFullYear()} عتيق مصر. جميع الحقوق محفوظة.`,
    footer_location: "القاهرة، مصر",

    hero_tagline: "تحف وموروث منزلي مختار بعناية",
    hero_tagline_sub: "أطباق وأوانٍ ومقتنيات عتيقة لبيوت مصر",
    hero_cta: "استكشف المجموعة",
    featured_title: "المجموعة المختارة",
    view_all: "عرض الكل",
    story_title: "قصة عتيق",
    story_body:
      "في عتيق، نؤمن بأن لكل قطعة عتيقة روحاً وحكاية. نختار بعناية أطباقاً ترويها الأجداد، وأوانياً نحاسية أضاءت المجالس، ومفارش صُنعت بأيدي حِرفيات ماهرات. كل ما نبيعه جزء من تاريخ حي ينتقل من بيت إلى بيت.",
    categories_title: "تصفح حسب الفئة",

    catalog_title: "المجموعة الكاملة",
    search_placeholder: "بحث...",
    categories_heading: "التصنيفات",
    all_pieces: "الكل",
    no_results: "لا توجد قطع مطابقة",

    era: "الحقبة",
    origin: "المصدر",
    material: "المادة",
    dimensions: "الأبعاد",
    condition: "الحالة",
    add_to_cart: "إضافة إلى الحقيبة",
    out_of_stock: "نفدت الكمية",
    related_title: "قطع ذات صلة",
    product_not_found: "القطعة غير موجودة",
    back_to_collection: "العودة للمجموعة",

    cart_title: "الحقيبة",
    cart_empty_title: "الحقيبة فارغة",
    cart_empty_sub: "لا توجد قطع في حقيبتك حتى الآن",
    explore_collection: "استكشف المجموعة",
    remove: "إزالة",
    subtotal: "المجموع الفرعي",
    shipping: "الشحن",
    shipping_note: "يحسب في الخطوة القادمة",
    total: "الإجمالي",
    proceed_checkout: "إتمام الطلب",
    order_summary: "الملخص",

    checkout_title: "إتمام الطلب",
    personal_info: "المعلومات الشخصية",
    name_ar: "الاسم (بالعربية)",
    name_en: "الاسم (بالإنجليزية)",
    phone: "رقم الهاتف",
    email: "البريد الإلكتروني",
    optional: "اختياري",
    shipping_address: "عنوان التوصيل",
    governorate: "المحافظة",
    select_governorate: "اختر المحافظة",
    city: "المدينة / المنطقة",
    street: "اسم الشارع ورقم المبنى",
    apartment: "رقم الشقة / الطابق",
    postal_code: "الرمز البريدي",
    payment_method: "طريقة الدفع",
    cash_on_delivery: "الدفع عند الاستلام",
    bank_transfer: "تحويل بنكي",
    notes: "ملاحظات إضافية",
    notes_placeholder: "أي تعليمات خاصة بالتوصيل أو التغليف...",
    confirm_order: "تأكيد الطلب",
    your_order: "طلبك",
    shipping_cost: "التوصيل (داخل مصر)",
    loading: "جاري التحميل...",

    thanks_title: "شكرًا لتسوقكم معنا",
    thanks_body:
      "لقد تلقينا طلبكم بنجاح. سيقوم فريقنا بالتواصل معكم قريباً لتأكيد موعد التسليم.",
    order_number: "رقم الطلب",
    order_date: "تاريخ الطلب",
    payment: "طريقة الدفع",
    order_details: "تفاصيل الطلب",
    quantity: "الكمية",
    return_home: "العودة للرئيسية",
    order_not_found: "لم يتم العثور على الطلب",

    error_title: "حدث خطأ",
    error_order: "عذراً، لم نتمكن من إتمام الطلب. يرجى المحاولة مرة أخرى.",
    added_to_cart: "تم الإضافة إلى الحقيبة",
    added_to_cart_desc: "تمت الإضافة بنجاح",

    product_name: (p: { nameAr: string; name: string }) => p.nameAr,
    product_desc: (p: { descriptionAr?: string | null; description?: string | null }) =>
      p.descriptionAr ?? p.description ?? "",
    category_name: (c: { nameAr: string; name: string }) => c.nameAr,
  },
  en: {
    nav_home: "Home",
    nav_collection: "Collection",
    nav_cart: "Cart",
    cart_count: (n: number) => String(n),
    lang_toggle: "ع",
    footer_tagline: "Curated antiques & vintage homeware for Egyptian homes.",
    footer_rights: `© ${new Date().getFullYear()} Ateeq Egypt. All rights reserved.`,
    footer_location: "Cairo, Egypt",

    hero_tagline: "Curated antiques & vintage homeware",
    hero_tagline_sub: "Plates, vessels, and collectible objects for the homes of Egypt",
    hero_cta: "Explore Collection",
    featured_title: "Curated Selection",
    view_all: "View All",
    story_title: "The Ateeq Story",
    story_body:
      "At Ateeq, we believe every antique piece carries a soul and a story. We carefully source plates passed down through generations, brass vessels that once graced Cairo's grand salons, and textiles woven by skilled artisans. Everything we sell is a piece of living history — passing from home to home, generation to generation.",
    categories_title: "Browse by Category",

    catalog_title: "The Complete Collection",
    search_placeholder: "Search...",
    categories_heading: "Categories",
    all_pieces: "All Pieces",
    no_results: "No matching pieces found",

    era: "Era",
    origin: "Origin",
    material: "Material",
    dimensions: "Dimensions",
    condition: "Condition",
    add_to_cart: "Add to Cart",
    out_of_stock: "Out of stock",
    related_title: "Related Pieces",
    product_not_found: "Product not found",
    back_to_collection: "Back to Collection",

    cart_title: "Shopping Cart",
    cart_empty_title: "Your cart is empty",
    cart_empty_sub: "You haven't added any pieces yet",
    explore_collection: "Explore Collection",
    remove: "Remove",
    subtotal: "Subtotal",
    shipping: "Shipping",
    shipping_note: "Calculated at next step",
    total: "Total",
    proceed_checkout: "Proceed to Checkout",
    order_summary: "Order Summary",

    checkout_title: "Checkout",
    personal_info: "Personal Information",
    name_ar: "Name (Arabic)",
    name_en: "Name (English)",
    phone: "Phone Number",
    email: "Email Address",
    optional: "optional",
    shipping_address: "Shipping Address",
    governorate: "Governorate",
    select_governorate: "Select governorate",
    city: "City / District",
    street: "Street & Building Number",
    apartment: "Apartment / Floor",
    postal_code: "Postal Code",
    payment_method: "Payment Method",
    cash_on_delivery: "Cash on Delivery",
    bank_transfer: "Bank Transfer",
    notes: "Additional Notes",
    notes_placeholder: "Any special delivery or packaging instructions...",
    confirm_order: "Confirm Order",
    your_order: "Your Order",
    shipping_cost: "Shipping (within Egypt)",
    loading: "Loading...",

    thanks_title: "Thank You for Your Order",
    thanks_body:
      "We have successfully received your order. Our team will contact you shortly to confirm the delivery time.",
    order_number: "Order Number",
    order_date: "Order Date",
    payment: "Payment",
    order_details: "Order Details",
    quantity: "Qty",
    return_home: "Return Home",
    order_not_found: "Order not found",

    error_title: "An error occurred",
    error_order: "Sorry, we couldn't complete your order. Please try again.",
    added_to_cart: "Added to Cart",
    added_to_cart_desc: "Successfully added to your cart",

    product_name: (p: { nameAr: string; name: string }) => p.name,
    product_desc: (p: { descriptionAr?: string | null; description?: string | null }) =>
      p.description ?? p.descriptionAr ?? "",
    category_name: (c: { nameAr: string; name: string }) => c.name,
  },
} as const;

export type Translations = typeof T.ar;

interface LanguageContextValue {
  lang: Lang;
  toggle: () => void;
  t: typeof T.ar;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const stored = (typeof localStorage !== "undefined" && (localStorage.getItem("ateeq_lang") as Lang)) || "ar";
  const [lang, setLang] = useState<Lang>(stored);

  useEffect(() => {
    localStorage.setItem("ateeq_lang", lang);
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lang;
  }, [lang]);

  const toggle = () => setLang((l) => (l === "ar" ? "en" : "ar"));

  return (
    <LanguageContext.Provider value={{ lang, toggle, t: T[lang] as typeof T.ar, isRTL: lang === "ar" }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLang() {
  const ctx = useContext(LanguageContext);
  if (!ctx) throw new Error("useLang must be used inside LanguageProvider");
  return ctx;
}
