import { Link } from "wouter";
import { useGetCart } from "@workspace/api-client-react";
import { useCartSession } from "@/hooks/use-cart-session";

export function Layout({ children }: { children: React.ReactNode }) {
  const sessionId = useCartSession();
  const { data: cart } = useGetCart({ sessionId }, { 
    query: { enabled: !!sessionId } 
  });

  return (
    <div className="min-h-[100dvh] flex flex-col selection:bg-primary/20 selection:text-primary">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link href="/" className="flex flex-col items-center group">
            <span className="font-serif text-3xl font-bold leading-none tracking-tight text-foreground group-hover:text-primary transition-colors">
              عتيق
            </span>
            <span className="font-sans text-[0.6rem] tracking-[0.3em] uppercase text-foreground/70 mt-1">
              Ateeq
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link href="/" className="text-sm tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">
              الرئيسية <span className="block text-[0.65rem] opacity-70">Home</span>
            </Link>
            <Link href="/catalog" className="text-sm tracking-widest uppercase text-muted-foreground hover:text-foreground transition-colors">
              المجموعة <span className="block text-[0.65rem] opacity-70">Collection</span>
            </Link>
          </nav>

          <div className="flex items-center gap-4">
            <Link href="/cart" className="relative group p-2">
              <span className="text-sm uppercase tracking-wider group-hover:text-primary transition-colors flex items-center gap-2">
                <span className="hidden sm:inline-block">
                  الحقيبة <span className="text-[0.65rem] opacity-70 ml-1">Cart</span>
                </span>
                <span className="bg-primary text-primary-foreground text-xs h-5 min-w-5 px-1 flex items-center justify-center rounded-full">
                  {cart?.itemCount || 0}
                </span>
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border mt-24 py-16">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-8">
            <span className="font-serif text-4xl text-foreground block mb-2">عتيق</span>
            <span className="font-sans text-xs tracking-[0.3em] uppercase text-muted-foreground">Ateeq</span>
          </div>
          <p className="text-muted-foreground max-w-md mx-auto mb-8 font-serif italic">
            Curated Egyptian heritage objects. A museum-boutique experience.
          </p>
          <div className="text-xs text-muted-foreground/60 uppercase tracking-wider space-y-2">
            <p>© {new Date().getFullYear()} Ateeq Egypt. All rights reserved.</p>
            <p>Zamalek, Cairo, Egypt</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
