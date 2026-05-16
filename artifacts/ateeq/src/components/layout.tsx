import { Link } from "wouter";
import { useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useCartSession } from "@/hooks/use-cart-session";
import { useLang } from "@/contexts/language";
import { Logo } from "@/components/logo";

export function Layout({ children }: { children: React.ReactNode }) {
  const sessionId = useCartSession();
  const { data: cart } = useGetCart({ sessionId }, {
    query: { enabled: !!sessionId, queryKey: getGetCartQueryKey({ sessionId }) }
  });
  const { t, toggle, lang } = useLang();

  return (
    <div className="min-h-[100dvh] flex flex-col selection:bg-primary/20 selection:text-primary">
      <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/90 backdrop-blur-md">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between">
          <Link href="/" className="group">
            <Logo size="sm" />
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            <Link
              href="/"
              className="font-sans text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
            >
              {t.nav_home}
            </Link>
            <Link
              href="/catalog"
              className="font-sans text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors"
            >
              {t.nav_collection}
            </Link>
          </nav>

          <div className="flex items-center gap-5">
            <button
              onClick={toggle}
              className="font-sans text-xs tracking-[0.2em] uppercase text-muted-foreground hover:text-foreground transition-colors border-b border-transparent hover:border-foreground/40 pb-0.5"
              aria-label="Toggle language"
            >
              {t.lang_toggle}
            </button>

            <Link href="/cart" className="relative group flex items-center gap-2">
              <span className="font-sans text-xs uppercase tracking-[0.2em] text-muted-foreground group-hover:text-foreground transition-colors hidden sm:inline-block">
                {t.nav_cart}
              </span>
              <span className="bg-foreground text-background text-[0.6rem] h-5 min-w-5 px-1 flex items-center justify-center rounded-full font-sans">
                {cart?.itemCount || 0}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-border mt-24 py-20 bg-foreground text-background">
        <div className="container mx-auto px-4 text-center">
          <div className="mb-8">
            <Logo variant="light" size="lg" />
          </div>
          <p className="text-background/60 max-w-md mx-auto mb-8 font-sans text-xs tracking-widest uppercase">
            {t.footer_tagline}
          </p>
          <div className="w-12 h-[1px] bg-background/20 mx-auto mb-8"></div>
          <div className="text-xs text-background/40 uppercase tracking-wider space-y-2 font-sans">
            <p>{t.footer_rights}</p>
            <p>{t.footer_location}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
