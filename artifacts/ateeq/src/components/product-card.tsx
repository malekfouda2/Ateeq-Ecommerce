import { Link } from "wouter";
import type { Product } from "@workspace/api-client-react";
import { formatCurrency } from "@/lib/utils";

export function ProductCard({ product }: { product: Product }) {
  const defaultImage = product.images?.[0] || "/images/placeholder.png";

  return (
    <Link href={`/product/${product.id}`} className="group flex flex-col gap-4">
      <div className="relative aspect-[4/5] overflow-hidden bg-muted">
        <img 
          src={defaultImage} 
          alt={product.name}
          className="object-cover w-full h-full transition-transform duration-700 group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-black/0 group-hover:bg-black/5 transition-colors duration-500" />
      </div>
      <div className="flex flex-col items-center text-center px-2">
        <h3 className="font-serif text-xl text-foreground mb-1">{product.nameAr}</h3>
        <p className="font-sans text-xs text-muted-foreground tracking-widest uppercase mb-3 line-clamp-1">{product.name}</p>
        <p className="font-sans text-sm font-medium tracking-wider text-foreground">
          {formatCurrency(product.price)}
        </p>
      </div>
    </Link>
  );
}
