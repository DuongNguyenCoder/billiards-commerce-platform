"use client";

import { OrderCouponOption } from "@/types";
import { useMemo } from "react";

type CouponInputProps = {
  value: string;
  appliedCoupon?: OrderCouponOption | null;
  subtotal: number;
  isApplying?: boolean;
  onChange: (code: string) => void;
  onApply: () => void;
  onClear: () => void;
};

export function CouponInput({
  value,
  appliedCoupon,
  subtotal,
  isApplying = false,
  onChange,
  onApply,
  onClear,
}: CouponInputProps) {
  const discount = useMemo(() => {
    if (!appliedCoupon) return 0;

    return Math.min(appliedCoupon.discount, subtotal);
  }, [appliedCoupon, subtotal]);

  return (
    <section className="space-y-3">
      <h3 className="text-sm font-semibold">Mã giảm giá</h3>

      <div className="flex gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value.toUpperCase())}
          placeholder="Nhập mã giảm giá"
          className="h-11 flex-1 rounded-xl border px-4 text-sm outline-none"
        />

        <button
          type="button"
          onClick={onApply}
          disabled={!value.trim() || isApplying}
          className="h-11 rounded-xl border px-4 text-sm font-medium disabled:opacity-50"
        >
          {isApplying ? "Đang áp dụng..." : "Áp dụng"}
        </button>
      </div>

      {appliedCoupon ? (
        <div className="rounded-xl border bg-muted/40 p-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium">
                Đã áp dụng: {appliedCoupon.code}
              </p>

              <p className="text-xs text-muted-foreground">
                Giảm {appliedCoupon.discount.toLocaleString("vi-VN")}₫
              </p>
            </div>

            <button
              type="button"
              onClick={onClear}
              className="text-xs text-red-500"
            >
              Xóa
            </button>
          </div>

          <div className="mt-3 flex items-center justify-between text-sm">
            <span>Giảm thực tế</span>
            <span className="font-semibold text-emerald-600">
              -{discount.toLocaleString("vi-VN")}₫
            </span>
          </div>
        </div>
      ) : null}
    </section>
  );
}
