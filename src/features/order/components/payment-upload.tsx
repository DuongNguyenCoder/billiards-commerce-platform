"use client";

import { useState } from "react";
import Image from "next/image";
import { uploadImage } from "@/lib/upload-image";

type Props = {
  value?: string;
  onChange: (url: string) => void;
};

export function PaymentUpload({ value, onChange }: Props) {
  const [loading, setLoading] = useState(false);

  const handleUpload = async (file?: File) => {
    if (!file) return;

    try {
      setLoading(true);

      const res = await uploadImage(file);

      onChange(res.secure_url);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 rounded-xl border bg-background p-4">
      <h3 className="text-sm font-semibold">Xác nhận thanh toán</h3>

      {/* QR cố định */}
      <div className="flex justify-center">
        <Image
          src="/images/payment-qr.png"
          alt="QR Payment"
          width={180}
          height={180}
          className="rounded-lg"
        />
      </div>

      <p className="text-xs text-muted-foreground text-center">
        Cọc tối thiểu 300.000đ. Vui lòng chuyển khoản và upload bill xác nhận.
      </p>

      {/* upload */}
      <label className="block">
        <input
          type="file"
          accept="image/*"
          className="hidden"
          onChange={(e) => handleUpload(e.target.files?.[0])}
        />

        <div className="cursor-pointer rounded-lg border border-dashed p-3 text-center text-sm hover:bg-muted">
          {loading ? "Đang upload..." : "Tải lên ảnh bill"}
        </div>
      </label>

      {/* preview */}
      {value && (
        <div className="relative h-40 w-full overflow-hidden rounded-lg">
          <Image src={value} alt="bill" fill className="object-cover" />
        </div>
      )}
    </div>
  );
}
