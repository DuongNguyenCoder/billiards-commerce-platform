"use client";

import { useFieldArray, useForm } from "react-hook-form";

import { DbProduct, OrderCouponOption, OrderCreateFormValues } from "@/types";
import { ProductGrid } from "@/features/product/components/product-grid";
import { useEffect, useMemo, useState } from "react";
import { useCouponValidation } from "@/features/coupon";
import { StickyCartBar } from "@/components/checkout/sticky-cart-bar";
import { FloatingSearch } from "@/components/common/floating-search";
import { CheckoutSheet } from "@/components/checkout/checkout-sheet";
import { zodResolver } from "@hookform/resolvers/zod";
import { CreateOrderInput, createOrderSchema } from "@/validations";

type Props = {
  products: DbProduct[];
};

export function OrderCreateForm({ products }: Props) {
  const [couponCode, setCouponCode] = useState("");
  const [appliedCoupon, setAppliedCoupon] = useState<OrderCouponOption | null>(
    null,
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [openCheckout, setOpenCheckout] = useState(false);
  const [search, setSearch] = useState("");
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  const filteredProducts = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();

    if (!keyword) return products;

    return products.filter((product) =>
      [product.name].some((field) => field.toLowerCase().includes(keyword)),
    );
  }, [products, debouncedSearch]);

  const form = useForm<CreateOrderInput>({
    resolver: zodResolver(createOrderSchema),
    defaultValues: {
      fullName: "",
      phone: "",
      email: undefined,
      totalAmount: 0,
      discount: 0,
      address: "",
      note: "",
      couponId: undefined,
      bill: "",
      status: "PENDING",
      items: [],
    },
  });

  const {
    control,
    watch,
    formState: { errors },
  } = form;
  console.log("Error State in form create: ", errors);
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

  const selectedMap = useMemo(() => {
    return new Map(watchedItems.map((item) => [item.productId, item.quantity]));
  }, [watchedItems]);

  const subtotal = useMemo(() => {
    return watchedItems.reduce(
      (sum, item) => sum + item.quantity * item.unitPrice,
      0,
    );
  }, [watchedItems]);

  const total = useMemo(() => {
    return subtotal - (appliedCoupon?.discount ?? 0);
  }, [subtotal, appliedCoupon]);

  const handleIncrease = (product: DbProduct) => {
    const index = items.findIndex((item) => item.productId === product.id);

    if (index === -1) {
      append({
        productId: product.id,
        quantity: 1,
        unitPrice: product.price,
        productName: product.name,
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

  const submitOrder = async (values: OrderCreateFormValues) => {
    try {
      setIsSubmitting(true);

      const payload = {
        ...values,
        discount: appliedCoupon?.discount ?? 0,
        totalAmount: total,
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error("Create order failed");
      }

      form.reset();
      replace([]);

      setCouponCode("");
      setAppliedCoupon(null);
      setOpenCheckout(false);
    } catch (error) {
      console.error(error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const onSubmit = form.handleSubmit(submitOrder);

  return (
    <section className="mx-auto max-w-7xl p-4 pb-28">
      <form onSubmit={onSubmit} className="space-y-4">
        <FloatingSearch
          value={search}
          onChange={setSearch}
          open={isSearchOpen}
          setOpen={setIsSearchOpen}
        />
        <ProductGrid
          products={filteredProducts}
          selectedItems={selectedMap}
          onIncrease={handleIncrease}
          onDecrease={handleDecrease}
        />

        <StickyCartBar
          items={watchedItems}
          discount={appliedCoupon?.discount ?? 0}
          onCheckout={() => setOpenCheckout(true)}
        />

        <CheckoutSheet
          open={openCheckout}
          onClose={() => setOpenCheckout(false)}
          form={form}
          items={watchedItems}
          subtotal={subtotal}
          discount={appliedCoupon?.discount ?? 0}
          total={total}
          onSubmit={onSubmit}
          couponCode={couponCode}
          isApplyingCoupon={couponValidation.isPending}
          appliedCoupon={appliedCoupon}
          onCouponChange={setCouponCode}
          onApplyCoupon={handleApplyCoupon}
          onClearCoupon={handleClearCoupon}
          isSubmitting={isSubmitting}
        />
      </form>
    </section>
  );
}

function useDebounce<T>(value: T, delay = 250) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return debounced;
}
