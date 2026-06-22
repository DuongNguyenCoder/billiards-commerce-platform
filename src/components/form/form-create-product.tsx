"use client";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { uploadImage } from "@/lib/upload-image";
import { DbProductType } from "@/types";
import { CreateProductInput, UpdateProductInput } from "@/validations";
import Image from "next/image";
import { useState } from "react";
import { useForm } from "react-hook-form";

const productTypeOptions = [
  {
    value: "FULL_CUE",
    label: "Gậy bi-da nguyên cây",
  },
  {
    value: "BUTT",
    label: "Phần chuôi gậy",
  },
  {
    value: "SHAFT",
    label: "Phần ngọn gậy",
  },
  {
    value: "ACCESSORY",
    label: "Phụ kiện",
  },
] as const;

type ProductFormProps = {
  initialData?: Partial<CreateProductInput>;
  onSubmit: (
    values: CreateProductInput | UpdateProductInput,
  ) => Promise<void> | void;
  submitLabel?: string;
  title?: string;
};

export const ProductCreateForm = ({
  initialData,
  onSubmit,
  submitLabel = "Lưu sản phẩm",
  title = "Chi tiết sản phẩm",
}: ProductFormProps) => {
  const [serverError, setServerError] = useState<string | null>(null);
  const [loadingUpload, setLoadingUpload] = useState(false);

  const isEdit = Boolean(initialData);

  const {
    register,
    handleSubmit,
    setError,
    setValue,
    watch,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CreateProductInput>({
    defaultValues: {
      name: initialData?.name ?? "",
      type: initialData?.type ?? "FULL_CUE",
      price: initialData?.price ?? 0,
      stock: initialData?.stock ?? 0,
      image: initialData?.image ?? "",
      isActive: initialData?.isActive ?? true,
    },
  });

  const type = watch("type");
  const isActive = watch("isActive");
  const preview = watch("image");

  const onSubmitForm = async (values: CreateProductInput) => {
    try {
      setServerError(null);

      await onSubmit(values);
      if (!isEdit) {
        reset();
      }
    } catch (error) {
      setServerError(
        error instanceof Error ? error.message : "Không thể lưu sản phẩm.",
      );
    }
  };

  const handleUpload = async (file?: File) => {
    if (!file) return;

    try {
      setLoadingUpload(true);

      const res = await uploadImage(file);

      setValue("image", res.secure_url);
    } finally {
      setLoadingUpload(false);
    }
  };

  return (
    <section className="mx-auto max-w-2xl rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-zinc-950">{title}</h2>
      </div>

      <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-5">
        {serverError && <p className="text-sm text-red-600">{serverError}</p>}

        {/* Name */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Tên sản phẩm</label>
          <Input placeholder="Nhập tên sản phẩm..." {...register("name")} />
          {errors.name && (
            <p className="text-sm text-red-600">{errors.name.message}</p>
          )}
        </div>

        {/* Type */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Loại sản phẩm</label>
          <select
            value={type}
            onChange={(e) => setValue("type", e.target.value as DbProductType)}
            className="w-full rounded-xl border border-zinc-300 px-3 py-2"
          >
            {productTypeOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
          {errors.type && (
            <p className="text-sm text-red-600">{errors.type.message}</p>
          )}
        </div>

        {/* Price */}
        <div className="space-y-2">
          <label className="text-sm font-medium">Giá sản phẩm</label>
          <Input
            type="number"
            min={0}
            {...register("price", {
              valueAsNumber: true,
            })}
          />
          {errors.price && (
            <p className="text-sm text-red-600">{errors.price.message}</p>
          )}
        </div>

        {/* Image */}
        <div className="space-y-2">
          <label className="block">
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleUpload(e.target.files?.[0])}
            />

            <div className="cursor-pointer rounded-lg border border-dashed p-3 text-center text-sm hover:bg-muted">
              {loadingUpload ? "Đang upload..." : "Tải ảnh sản phẩm"}
            </div>
          </label>

          {/* preview */}
          {preview && (
            <div className="relative h-50 w-50 overflow-hidden rounded-lg">
              <Image src={preview} alt="bill" fill className="object-cover" />
            </div>
          )}
          {errors.image && (
            <p className="text-sm text-red-600">{errors.image.message}</p>
          )}
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium">Số lượng còn</label>
          <Input
            type="number"
            min={0}
            {...register("stock", {
              valueAsNumber: true,
            })}
          />
          {errors.stock && (
            <p className="text-sm text-red-600">{errors.stock.message}</p>
          )}
        </div>

        {/* Active */}
        <div className="flex items-center justify-between rounded-xl border border-zinc-200 px-4 py-3">
          <div>
            <p className="font-medium">Hiển thị sản phẩm</p>
            <p className="text-sm text-zinc-500">
              Bật để hiển thị trên website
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
