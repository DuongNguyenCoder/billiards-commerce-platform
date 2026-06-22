"use client";

import { useMemo } from "react";
import Image from "next/image";
import { DbProduct, OrderCouponOption, OrderCreateFormValues } from "@/types";
import { CouponInput } from "@/features/coupon/components/coupon-input";

type OrderSummaryProps = {
  products: DbProduct[];
  items: OrderCreateFormValues["items"];

  couponCode: string;
  appliedCoupon?: OrderCouponOption | null;
  isApplyingCoupon?: boolean;

  onCouponChange: (code: string) => void;
  onApplyCoupon: () => void;
  onClearCoupon: () => void;

  onDecrease: (productId: string) => void;
};

export function OrderSummary({
  products,
  items,

  couponCode,
  appliedCoupon,
  isApplyingCoupon,

  onCouponChange,
  onApplyCoupon,
  onClearCoupon,

  onDecrease,
}: OrderSummaryProps) {
  const productMap = useMemo(() => {
    return new Map(products.map((product) => [product.id, product]));
  }, [products]);

  const enrichedItems = useMemo(() => {
    return items
      .map((item) => {
        const product = productMap.get(item.productId);
        if (!product) return null;

        return {
          ...item,
          product,
          lineTotal: item.quantity * item.unitPrice,
        };
      })
      .filter(Boolean);
  }, [items, productMap]);

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => sum + item.quantity * item.unitPrice, 0);
  }, [items]);

  const discount = useMemo(() => {
    if (!appliedCoupon) return 0;

    return Math.min(appliedCoupon.discount, subtotal);
  }, [appliedCoupon, subtotal]);

  const total = subtotal - discount;

  if (items.length === 0) {
    return (
      <aside className="rounded-2xl border border-dashed p-6 text-center text-sm text-muted-foreground">
        Chưa có sản phẩm nào được chọn.
      </aside>
    );
  }

  return (
    <aside className="space-y-4 rounded-2xl border bg-background p-4">
      <h3 className="text-base font-semibold">Tóm tắt đơn hàng</h3>

      {/* items */}
      <div className="space-y-3">
        {enrichedItems.map((item) => {
          if (!item) return null;

          return (
            <div
              key={item.productId}
              className="flex gap-3 rounded-xl border p-2"
            >
              <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg bg-muted">
                {item?.product?.image && (
                  <Image
                    src={item.product.image}
                    alt={item.product.name}
                    fill
                    sizes="56px"
                    className="object-cover"
                  />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 text-sm font-medium">
                  {item.product.name}
                </p>

                <p className="mt-1 text-xs text-muted-foreground">
                  {item.quantity} × {item.unitPrice.toLocaleString("vi-VN")}₫
                </p>
              </div>

              <div className="flex flex-col items-end justify-between">
                <button
                  type="button"
                  onClick={() => onDecrease(item.productId)}
                  className="text-xs text-red-500"
                >
                  Xóa
                </button>

                <p className="text-sm font-semibold">
                  {item.lineTotal.toLocaleString("vi-VN")}₫
                </p>
              </div>
            </div>
          );
        })}
      </div>

      <CouponInput
        value={couponCode}
        appliedCoupon={appliedCoupon}
        subtotal={subtotal}
        isApplying={isApplyingCoupon}
        onChange={onCouponChange}
        onApply={onApplyCoupon}
        onClear={onClearCoupon}
      />

      {/* pricing */}
      <div className="space-y-2 border-t pt-4 text-sm">
        <div className="flex justify-between">
          <span>Tạm tính</span>
          <span>{subtotal.toLocaleString("vi-VN")}₫</span>
        </div>

        <div className="flex justify-between">
          <span>Giảm giá</span>
          <span>-{discount.toLocaleString("vi-VN")}₫</span>
        </div>

        <div className="flex justify-between border-t pt-3 text-base font-semibold">
          <span>Tổng cộng</span>
          <span>{total.toLocaleString("vi-VN")}₫</span>
        </div>
      </div>
    </aside>
  );
}
