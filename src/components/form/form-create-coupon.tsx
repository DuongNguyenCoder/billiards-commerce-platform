"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { CreateCouponInput, UpdateCouponInput } from "@/validations";
import { useState } from "react";
import { useForm } from "react-hook-form";

type CouponFormProps = {
  initialData?: Partial<CreateCouponInput>;
  onSubmit: (
    values: CreateCouponInput | UpdateCouponInput,
  ) => Promise<void> | void;
  submitLabel?: string;
  title?: string;
};

export const CouponCreateForm = ({
  initialData,
  onSubmit,
  submitLabel = "Lưu mã giảm giá",
  title = "Chi tiết mã giảm giá",
}: CouponFormProps) => {
  const [serverError, setServerError] = useState<string | null>(null);

  const isEdit = Boolean(initialData);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateCouponInput>({
    defaultValues: {
      code: initialData?.code ?? "",
      discount: initialData?.discount ?? 0,
      quantity: initialData?.quantity ?? undefined,
      usedCount: initialData?.usedCount ?? 0,
      isActive: initialData?.isActive ?? true,
      expiresAt: initialData?.expiresAt ?? undefined,
    },
  });

  const isActive = watch("isActive");

  const onSubmitForm = async (values: CreateCouponInput) => {
    try {
      setServerError(null);

      await onSubmit(values);

      if (!isEdit) {
        reset();
      }
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Không thể lưu mã giảm giá.",
      );
    }
  };

  return (
    <section className="mx-auto max-w-2xl rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-zinc-950">{title}</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-5">
        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        {/* Code */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Mã giảm giá</label>
          <Input placeholder="VD: SUMMER2026" {...register("code")} />
          {errors.code && (
            <p className="text-sm text-red-600">{errors.code.message}</p>
          )}
        </div>

        {/* Discount */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Giá trị giảm</label>
          <Input
            type="number"
            min={1}
            {...register("discount", {
              valueAsNumber: true,
            })}
          />
          {errors.discount && (
            <p className="text-sm text-red-600">{errors.discount.message}</p>
          )}
        </div>

        {/* Quantity */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Số lượng (tuỳ chọn)</label>
          <Input
            type="number"
            min={1}
            {...register("quantity", {
              setValueAs: (value) => (value === "" ? undefined : Number(value)),
            })}
          />
          {errors.quantity && (
            <p className="text-sm text-red-600">{errors.quantity.message}</p>
          )}
        </div>

        {/* Used Count */}
        {isEdit && (
          <div className="space-y-2">
            <label className="text-sm font-medium">Đã sử dụng</label>
            <Input
              type="number"
              disabled
              {...register("usedCount", {
                valueAsNumber: true,
              })}
            />
          </div>
        )}

        {/* Expired At */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Ngày hết hạn (tuỳ chọn)</label>
          <Input
            type="datetime-local"
            {...register("expiresAt", {
              setValueAs: (value) => (value ? new Date(value) : undefined),
            })}
          />
          {errors.expiresAt && (
            <p className="text-sm text-red-600">{errors.expiresAt.message}</p>
          )}
        </div>

        {/* Active */}
        <div className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-3">
          <div>
            <p className="font-medium">Kích hoạt mã</p>
            <p className="text-sm text-zinc-500">
              Bật để cho phép khách hàng sử dụng
            </p>
          </div>

          <button
            type="button"
            onClick={() => setValue("isActive", !isActive)}
            className={`h-6 w-12 rounded-full transition ${
              isActive ? "bg-green-600" : "bg-zinc-300"
            }`}
          >
            <div
              className={`h-5 w-5 rounded-full bg-white transition ${
                isActive ? "translate-x-6" : "translate-x-0.5"
              }`}
            />
          </button>
        </div>

        <Button type="submit" disabled={isSubmitting} className="w-full">
          {isSubmitting ? "Đang xử lý..." : submitLabel}
        </Button>
      </form>
    </section>
  );
};
