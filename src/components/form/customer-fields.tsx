"use client";

import { UseFormReturn } from "react-hook-form";
import { OrderCreateFormValues } from "@/types";

type CustomerFieldsProps = {
  form: UseFormReturn<OrderCreateFormValues>;
};

export function CustomerFields({ form }: CustomerFieldsProps) {
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <section className="space-y-4 rounded-2xl border p-4">
      <h3 className="text-base font-semibold">Thông tin nhận hàng</h3>

      <div className="space-y-3">
        <div>
          <input
            {...register("fullName")}
            placeholder="Họ và tên"
            className="h-11 w-full rounded-xl border px-4 text-sm"
          />
          {errors.fullName && (
            <p className="mt-1 text-xs text-red-500">
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <input
            {...register("phone")}
            placeholder="Số điện thoại"
            className="h-11 w-full rounded-xl border px-4 text-sm"
          />
          {errors.phone && (
            <p className="mt-1 text-xs text-red-500">{errors.phone.message}</p>
          )}
        </div>

        <div>
          <input
            {...register("email")}
            placeholder="Email (không bắt buộc)"
            className="h-11 w-full rounded-xl border px-4 text-sm"
          />
        </div>

        <div>
          <textarea
            {...register("address")}
            placeholder="Địa chỉ nhận hàng"
            rows={3}
            className="w-full rounded-xl border px-4 py-3 text-sm"
          />
          {errors.address && (
            <p className="mt-1 text-xs text-red-500">
              {errors.address.message}
            </p>
          )}
        </div>

        <div>
          <textarea
            {...register("note")}
            placeholder="Ghi chú"
            rows={3}
            className="w-full rounded-xl border px-4 py-3 text-sm"
          />
        </div>
      </div>
    </section>
  );
}
