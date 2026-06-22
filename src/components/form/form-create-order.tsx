"use client";

import { useFieldArray, useForm } from "react-hook-form";

import { DbProduct, OrderCouponOption, OrderCreateFormValues } from "@/types";
import { ProductGrid } from "@/features/product/components/product-grid";
import { OrderSummary } from "@/features/order/components/order-summary";
import { useState } from "react";
import { CustomerFields } from "@/components/form/customer-fields";
import { useCouponValidation } from "@/features/coupon";
import { PaymentUpload } from "@/features/order/components/payment-upload";
import { StickyCartBar } from "@/components/checkout/sticky-cart-bar";

type Props = {
  products: DbProduct[];
};

export function OrderCreateForm({ products }: Props) {
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<OrderCouponOption | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [openCheckout, setOpenCheckout] = useState(false);

  const form = useForm<OrderCreateFormValues>({
    defaultValues: {
      fullName: "",
      phone: "",
      email: "",
      address: "",
      note: "",
      couponId: undefined,
      bill: "",
      items: [],
    },
  });

  const { control, watch } = form;

  const {
    fields: items,
    append,
    update,
    remove,
    replace,
  } = useFieldArray({
    control,
    name: "items",
  });

  const watchedItems = watch("items");

  const handleIncrease = (product: DbProduct) => {
    const index = items.findIndex((item) => item.productId === product.id);

    if (index === -1) {
      append({
        productId: product.id,
        quantity: 1,
        unitPrice: product.price,
      });

      return;
    }

    const current = items[index];

    if (current.quantity >= product.stock) return;

    update(index, {
      ...current,
      quantity: current.quantity + 1,
    });
  };

  const handleDecrease = (productId: string) => {
    const index = items.findIndex((item) => item.productId === productId);

    if (index === -1) return;

    const current = items[index];

    if (current.quantity <= 1) {
      remove(index);
      return;
    }

    update(index, {
      ...current,
      quantity: current.quantity - 1,
    });
  };

  const couponValidation = useCouponValidation();

  const handleApplyCoupon = async () => {
    if (!couponCode.trim()) return;

    const code = couponCode.trim().toUpperCase();

    if (!code) return;

    try {
      const coupon = await couponValidation.mutateAsync(code);

      setAppliedCoupon(coupon);
      form.setValue("couponId", coupon.id);
    } catch {
      setAppliedCoupon(null);
      form.setValue("couponId", undefined);
    }
  };

  const handleClearCoupon = () => {
    setCouponCode("");
    setAppliedCoupon(null);
    form.setValue("couponId", undefined);
  };

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      setIsSubmitting(true);
      setSuccess(false);

      const payload = {
        ...values,
        discount: appliedCoupon?.discount ?? 0,
        totalAmount:
          values.items.reduce(
            (sum, item) => sum + item.quantity * item.unitPrice,
            0,
          ) - (appliedCoupon?.discount ?? 0),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Create order failed");

      form.reset();

      replace([]);

      setCouponCode("");
      setAppliedCoupon(null);
      window.scrollTo({ top: 0, behavior: "smooth" });
      setSuccess(true);
    } catch (err) {
      console.error(err);
      setSuccess(false);
    } finally {
      setIsSubmitting(false);
    }
  });

  return (
    <section className="mx-auto max-w-xl p-4 pb-28">
      <h2 className="mb-3 text-lg font-semibold">Tạo đơn hàng</h2>
      <form onSubmit={onSubmit} className="space-y-4">
        <CustomerFields form={form} />

        <ProductGrid
          products={products}
          selectedItems={watchedItems}
          onIncrease={handleIncrease}
          onDecrease={handleDecrease}
        />
        <OrderSummary
          products={products}
          items={watchedItems}
          couponCode={couponCode}
          appliedCoupon={appliedCoupon}
          isApplyingCoupon={couponValidation.isPending}
          onCouponChange={setCouponCode}
          onApplyCoupon={handleApplyCoupon}
          onClearCoupon={handleClearCoupon}
          onDecrease={handleDecrease}
        />

        <details className="mt-3">
          <summary className="text-sm font-medium">
            Thanh toán & Upload bill
          </summary>

          <PaymentUpload
            value={form.watch("bill")}
            onChange={(url) => form.setValue("bill", url)}
          />
        </details>

        <StickyCartBar
          items={watchedItems}
          // total={total}
          discount={appliedCoupon?.discount ?? 0}
          onCheckout={() => setOpenCheckout(true)}
        />

        <button
          type="submit"
          disabled={isSubmitting}
          className="h-12 w-full rounded-xl bg-primary text-sm font-semibold text-white disabled:opacity-50"
        >
          {isSubmitting ? "Đang xử lý..." : "Đặt hàng"}
        </button>
      </form>
    </section>
  );
}
