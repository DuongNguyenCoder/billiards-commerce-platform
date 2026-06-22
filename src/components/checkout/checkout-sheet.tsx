"use client";

import { UseFormReturn } from "react-hook-form";
import { PaymentUpload } from "@/features/order/components/payment-upload";
import { OrderCouponOption } from "@/types";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  CheckCircle,
  MapPin,
  Phone,
  Ticket,
  User,
  X,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

type Props = {
  open: boolean;
  onClose: () => void;
  form: UseFormReturn<any>;
  total: number;
  subtotal: number;
  discount: number;
  onSubmit: () => void;
  couponCode: string;
  isApplyingCoupon: boolean;
  appliedCoupon?: OrderCouponOption | null;
  onCouponChange: (code: string) => void;
  onApplyCoupon: () => void;
  onClearCoupon: () => void;
  items: {
    productId: string;
    quantity: number;
    unitPrice: number;
    productName: string;
  }[];

  isSubmitting: boolean;
};

export function CheckoutSheet({
  open,
  onClose,
  form,
  total,
  subtotal,
  discount,
  onSubmit,
  couponCode,
  isApplyingCoupon,
  appliedCoupon,
  onCouponChange,
  onApplyCoupon,
  onClearCoupon,
  items,
  isSubmitting,
}: Props) {
  const {
    register,
    watch,
    setValue,
    formState: { errors },
  } = form;
  console.log("Error => ", errors.address);

  return (
    <>
      {/* BACKDROP */}
      <div
        onClick={onClose}
        className={cn(
          "fixed inset-0 z-50 bg-black/40 transition-opacity duration-300",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
      />

      {/* SHEET */}
      <div
        className={cn(
          "fixed bottom-0 left-0 right-0 z-50 flex flex-col rounded-t-[20px] bg-background shadow-[0_-4px_24px_rgba(0,0,0,0.10)]",
          "max-h-[92dvh] transition-transform duration-300 ease-out",
          open ? "translate-y-0" : "translate-y-full",
        )}
      >
        {/* DRAG HANDLE */}
        <div className="mx-auto mt-2.5 h-1 w-9 rounded-full bg-muted" />

        {/* HEADER */}
        <div className="flex-shrink-0 border-b border-border px-4.5 pb-3 pt-3">
          <h2 className="text-base font-semibold tracking-tight text-foreground">
            Xác nhận đơn hàng
          </h2>
          <p className="mt-0.5 text-[12px] text-muted-foreground">
            Kiểm tra thông tin trước khi đặt
          </p>
        </div>

        {/* SCROLLABLE BODY */}
        <div className="flex-1 overflow-y-auto px-4.5 pb-3">
          {/* ORDER SUMMARY */}
          <section className="mt-4">
            <SectionLabel>Sản phẩm</SectionLabel>
            <div className="rounded-xl bg-muted/40 px-3.5 py-1">
              {items.map((item, idx) => (
                <div
                  key={item.productId}
                  className={cn(
                    "flex items-baseline justify-between py-2.5",
                    idx < items.length - 1 && "border-b border-border/60",
                  )}
                >
                  <span className="flex-1 pr-2 text-[13px] text-foreground">
                    {item.productName}
                    <span className="ml-1 text-muted-foreground">
                      ×{item.quantity}
                    </span>
                  </span>
                  <span className="shrink-0 text-[13px] font-medium text-foreground">
                    {(item.quantity * item.unitPrice).toLocaleString("vi-VN")}đ
                  </span>
                </div>
              ))}
            </div>
          </section>

          {/* CUSTOMER INFO */}
          <section className="mt-4">
            <SectionLabel>Thông tin nhận hàng</SectionLabel>
            <div className="space-y-2.5">
              <FieldWrap
                icon={<User size={15} />}
                error={errors?.fullName?.message as string}
              >
                <Input
                  {...register("fullName", {
                    required: "Vui lòng nhập họ và tên",
                  })}
                  placeholder="Họ và tên"
                  className={cn(fieldBase, errors.fullName && fieldError)}
                />
              </FieldWrap>

              <FieldWrap
                icon={<Phone size={15} />}
                error={errors?.phone?.message as string}
              >
                <Input
                  {...register("phone", {
                    required: "Vui lòng nhập số điện thoại",
                    pattern: {
                      value: /^0[0-9]{9}$/,
                      message: "Số điện thoại chưa hợp lệ",
                    },
                  })}
                  placeholder="Số điện thoại"
                  inputMode="tel"
                  className={cn(fieldBase, errors.phone && fieldError)}
                />
              </FieldWrap>

              <FieldWrap
                icon={<MapPin size={15} />}
                error={errors.address?.message as string}
              >
                <Input
                  {...register("address", {
                    required: "Vui lòng nhập địa chỉ giao hàng",
                  })}
                  placeholder="Địa chỉ giao hàng"
                  className={cn(fieldBase, errors.address && fieldError)}
                />
              </FieldWrap>
            </div>
          </section>

          {/* COUPON */}
          <section className="mt-4">
            <SectionLabel>Mã giảm giá</SectionLabel>
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Ticket
                  size={14}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  value={couponCode}
                  onChange={(e) => onCouponChange(e.target.value.toUpperCase())}
                  placeholder="Nhập mã giảm giá"
                  className="pl-9 font-medium uppercase tracking-widest"
                  disabled={!!appliedCoupon}
                />
              </div>
              {appliedCoupon ? (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onClearCoupon}
                  className="shrink-0 border-red-200 text-red-500 hover:bg-red-50"
                >
                  <X size={14} className="mr-1" /> Xóa
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="outline"
                  onClick={onApplyCoupon}
                  disabled={!couponCode.trim() || isApplyingCoupon}
                  className="shrink-0"
                >
                  {isApplyingCoupon ? "Đang áp dụng..." : "Áp dụng"}
                </Button>
              )}
            </div>
            {appliedCoupon && (
              <div className="mt-2 flex items-center gap-2 rounded-lg bg-[hsl(var(--success)/0.1)] px-3 py-2">
                <CheckCircle
                  size={14}
                  className="text-[hsl(var(--success))] shrink-0"
                />
                <span className="text-[12px] text-[hsl(var(--success))]">
                  <strong>{couponCode}</strong> đã được áp dụng
                </span>
              </div>
            )}
          </section>

          {/* PAYMENT UPLOAD */}
          <section className="mt-4 pb-1">
            <SectionLabel>Xác nhận thanh toán</SectionLabel>
            <PaymentUpload
              value={watch("bill")}
              onChange={(url) => setValue("bill", url)}
            />
          </section>
        </div>

        {/* STICKY FOOTER */}
        <div className="shrink-0 border-t border-border bg-background px-4.5 pb-[max(16px,env(safe-area-inset-bottom))] pt-3.5">
          {/* PRICE BREAKDOWN */}
          <div className="mb-3 space-y-1">
            <div className="flex justify-between">
              <span className="text-[13px] text-muted-foreground">
                Tạm tính
              </span>
              <span className="text-[13px] text-foreground">
                {subtotal.toLocaleString("vi-VN")}đ
              </span>
            </div>
            {discount > 0 && (
              <div className="flex justify-between">
                <span className="text-[13px] text-[hsl(var(--success))]">
                  Giảm giá
                </span>
                <span className="text-[13px] text-[hsl(var(--success))]">
                  -{discount.toLocaleString("vi-VN")}đ
                </span>
              </div>
            )}
          </div>
          <Separator className="mb-3" />
          <div className="mb-3 flex items-center justify-between">
            <span className="text-sm font-semibold text-foreground">
              Tổng thanh toán
            </span>
            <span className="text-base font-bold text-foreground">
              {total.toLocaleString("vi-VN")}đ
            </span>
          </div>

          <Button
            onClick={onSubmit}
            disabled={isSubmitting}
            className="h-12.5 w-full rounded-xl text-[15px] font-semibold tracking-tight"
          >
            {isSubmitting ? (
              <>
                <span className="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                Đang xử lý...
              </>
            ) : (
              "Xác nhận "
            )}
          </Button>

          <button
            type="button"
            onClick={onClose}
            className="mt-2 w-full py-2 text-[13px] text-muted-foreground hover:text-foreground"
          >
            Hủy
          </button>
        </div>
      </div>
    </>
  );
}

// ── Primitives ──────────────────────────────────────────────

const fieldBase =
  "h-[44px] rounded-[10px] border-border pl-9 text-[16px] placeholder:text-muted-foreground focus-visible:ring-1 focus-visible:ring-foreground/30";

const fieldError =
  "border-destructive bg-destructive/5 focus-visible:ring-destructive/30";

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-2 text-[11px] font-semibold uppercase tracking-[0.06em] text-muted-foreground">
      {children}
    </p>
  );
}

function FieldWrap({
  children,
  icon,
  error,
}: {
  children: React.ReactNode;
  icon: React.ReactNode;
  error?: string;
}) {
  return (
    <div className="relative">
      <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">
        {icon}
      </div>
      {children}
      {error && (
        <p className=" flex items-center gap-1 pl-1 text-[11px] text-destructive">
          <AlertCircle size={12} className="shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}
