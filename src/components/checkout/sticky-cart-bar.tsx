"use client";

import { useState } from "react";
import clsx from "clsx";

type CartItem = {
  productId: string;
  quantity: number;
  unitPrice: number;
};

type Props = {
  items: CartItem[];
  discount?: number;
  onCheckout: () => void;
};

export function StickyCartBar({ items, discount = 0, onCheckout }: Props) {
  const [open, setOpen] = useState(false);

  const count = items.reduce((s, i) => s + i.quantity, 0);

  const subtotal = items.reduce((sum, i) => sum + i.quantity * i.unitPrice, 0);

  const finalTotal = subtotal - discount;

  const visible = count > 0;

  return (
    <div
      className={clsx(
        "fixed bottom-0 left-0 right-0 z-50 border-t bg-white shadow-lg rounded-t-xl",
        "transition-all duration-500 ease-out",
        visible
          ? "translate-y-0 opacity-100"
          : "translate-y-full opacity-0 pointer-events-none",
      )}
    >
      {/* COLLAPSED BAR */}
      <div
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between p-3"
      >
        <div>
          <p className="text-xs text-gray-500">{count} sản phẩm</p>
          <p className="text-base font-semibold">
            {finalTotal.toLocaleString()}đ
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onCheckout();
            }}
            className="rounded-xl bg-primary px-4 py-2 text-white"
          >
            Đặt hàng
          </button>

          <span className="text-xs text-gray-400">{open ? "▼" : "▲"}</span>
        </div>
      </div>

      {/* EXPANDED PANEL */}
      <div
        className={clsx(
          "overflow-hidden transition-all duration-300",
          open ? "max-h-40 border-t p-3" : "max-h-0",
        )}
      >
        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span>Tạm tính</span>
            <span>{subtotal.toLocaleString()}đ</span>
          </div>

          <div className="flex justify-between text-green-600">
            <span>Giảm giá</span>
            <span>-{discount.toLocaleString()}đ</span>
          </div>

          <div className="flex justify-between font-semibold">
            <span>Tổng cộng</span>
            <span>{finalTotal.toLocaleString()}đ</span>
          </div>
        </div>
      </div>
    </div>
  );
}
