import { Link } from "wouter";
import type { Product } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";
import { useLang } from "@/contexts/language";

export function ProductCard({ product }: { product: Product }) {
  const { t } = useLang();
  const defaultImage = product.images?.[0] || "";

  return (
    <Link href={`/product/${product.id}`} className="group flex flex-col gap-4">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        {defaultImage && (
          <img
            src={defaultImage}
            alt={product.name}
            className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
      </div>
      <div className="flex flex-col items-center text-center px-2">
        <h3 className="font-serif text-xl text-foreground mb-2 leading-snug">{t.product_name(product)}</h3>
        <p className="font-sans text-sm font-medium tracking-wider text-foreground/70">
          {formatCurrency(product.price)}
        </p>
      </div>
    </Link>
  );
}
