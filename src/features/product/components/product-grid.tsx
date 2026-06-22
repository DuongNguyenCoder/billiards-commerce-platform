"use client";

import { ProductCard } from "./product-card";
import type { DbProduct } from "@/types";

type ProductGridProps = {
  products: DbProduct[];
  selectedItems: Map<string, number>;
  onIncrease: (product: DbProduct) => void;
  onDecrease: (productId: string) => void;
};

export function ProductGrid({
  products,
  selectedItems,
  onIncrease,
  onDecrease,
}: ProductGridProps) {
  if (!products.length) {
    return (
      <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
        Hiện chưa có sản phẩm nào.
      </div>
    );
  }

  return (
    <section className="px-3 pb-24">
      {/* FEED HEADER SPACING */}
      <div className="mb-3">
        <h2 className="text-base font-semibold text-blue-50 text-center drop-shadow-[0_0_10px_rgba(45,89,121,0.25)]">
          Ngọn - Chuôi - Tẩy - Phụ Kiện
        </h2>
      </div>

      {/* PRODUCT LIST */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5">
        {products.map((product) => {
          const qty = selectedItems.get(product.id) ?? 0;

          return (
            <ProductCard
              key={product.id}
              product={product}
              selectedQuantity={qty}
              onIncrease={onIncrease}
              onDecrease={onDecrease}
            />
          );
        })}
      </div>
    </section>
  );
}
