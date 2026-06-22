"use client";

import Image from "next/image";
import { cn } from "@/lib/utils";
import type { DbProduct } from "@/types";

type ProductCardProps = {
  product: DbProduct;
  selectedQuantity?: number;
  onIncrease: (product: DbProduct) => void;
  onDecrease: (productId: string) => void;
};

export function ProductCard({
  product,
  selectedQuantity = 0,
  onIncrease,
  onDecrease,
}: ProductCardProps) {
  const isOutOfStock = product.stock <= 0;
  const isSelected = selectedQuantity > 0;

  return (
    <article
      className={cn(
        "rounded-2xl border border-white/30 bg-gradient-to-b from-white/90 via-[#f8fbff]/85 to-[#e8f4fb]/90 backdrop-blur-md transition-all",
        "p-3",
        "flex gap-3",
        isSelected && "border-primary ring-1 ring-primary/30",
        isOutOfStock && "opacity-60",
      )}
    >
      {/* image */}
      <div className="relative h-20 w-20 shrink-0 rounded-xl bg-muted xs:h-24 xs:w-24">
        {product?.image && (
          <Image
            src={product.image}
            alt={product.name}
            fill
            sizes="96px"
            className="object-cover overflow-hidden"
          />
        )}
        <span
          className={cn(
            "absolute -top-1.5 -left-1.5 shrink-0 rounded-full px-2 py-1 text-[10px] font-medium",
            isOutOfStock
              ? "bg-red-100 text-red-600"
              : "bg-emerald-100 text-emerald-600",
          )}
        >
          {isOutOfStock ? "Hết hàng" : `${product.stock}`}
        </span>
      </div>

      {/* content */}
      <div className="flex min-w-0 flex-1 flex-col justify-between">
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="line-clamp-2 text-sm font-medium leading-snug xs:text-base">
              {product.name}
            </h3>
          </div>

          <p className="text-sm font-semibold text-primary xs:text-base">
            {product.price.toLocaleString("vi-VN")}₫
          </p>
        </div>

        {/* actions */}
        <div className="mt-3 flex items-center justify-between">
          {isSelected ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onDecrease(product.id)}
                className="flex h-9 w-9 items-center justify-center rounded-full border text-lg font-semibold active:scale-95"
              >
                −
              </button>

              <span className="min-w-6 text-center text-sm font-semibold">
                {selectedQuantity}
              </span>

              <button
                type="button"
                onClick={() => onIncrease(product)}
                disabled={selectedQuantity >= product.stock}
                className="flex h-9 w-9 items-center justify-center rounded-full border text-lg font-semibold active:scale-95 disabled:opacity-50"
              >
                +
              </button>
            </div>
          ) : (
            <button
              type="button"
              disabled={isOutOfStock}
              onClick={() => onIncrease(product)}
              className="h-9 border-amber-50 rounded-full px-4 text-sm font-medium border active:scale-95 disabled:opacity-50"
            >
              Chọn
            </button>
          )}

          {isSelected ? (
            <span className="text-xs font-medium text-muted-foreground">
              {(selectedQuantity * product.price).toLocaleString("vi-VN")}₫
            </span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
