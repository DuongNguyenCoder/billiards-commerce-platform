"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "./product-card";
import type { DbProduct, OrderCreateFormValues } from "@/types";

type ProductGridProps = {
  products: DbProduct[];
  selectedItems: OrderCreateFormValues["items"];
  onIncrease: (product: DbProduct) => void;
  onDecrease: (productId: string) => void;
};

export function ProductGrid({
  products,
  selectedItems,
  onIncrease,
  onDecrease,
}: ProductGridProps) {
  const [search, setSearch] = useState("");

  const selectedMap = useMemo(() => {
    return new Map(
      selectedItems.map((item) => [item.productId, item.quantity]),
    );
  }, [selectedItems]);

  const filteredProducts = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    if (!keyword) return products;

    return products.filter((product) =>
      [product.name].some((field) => field.toLowerCase().includes(keyword)),
    );
  }, [products, search]);

  const selectedCount = useMemo(() => {
    return selectedItems.reduce((sum, item) => sum + item.quantity, 0);
  }, [selectedItems]);

  if (!products?.length) return <div></div>;

  return (
    <section className="space-y-4">
      {/* search */}
      <div className="sticky top-0 z-10 bg-background pb-2">
        <div className="relative">
          <input
            type="text"
            placeholder="Tìm sản phẩm..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="h-11 w-full rounded-xl border px-4 text-sm outline-none"
          />
        </div>

        {selectedCount > 0 ? (
          <p className="mt-2 text-xs text-muted-foreground">
            Đã chọn {selectedCount} sản phẩm
          </p>
        ) : null}
      </div>

      {/* empty products */}
      {products.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Hiện chưa có sản phẩm nào.
        </div>
      ) : null}

      {/* empty search */}
      {products.length > 0 && filteredProducts.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
          Không tìm thấy sản phẩm phù hợp.
        </div>
      ) : null}

      {/* product list */}
      {filteredProducts.length > 0 ? (
        <div className="space-y-3">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              selectedQuantity={selectedMap.get(product.id) ?? 0}
              onIncrease={onIncrease}
              onDecrease={onDecrease}
            />
          ))}
        </div>
      ) : null}
    </section>
  );
}
