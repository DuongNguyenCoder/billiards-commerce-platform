"use client";

import { useMemo } from "react";
import { useOrder } from "@/features/order/hooks";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { formatDate } from "@/lib/format-date";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

type OrderDetailAdminProps = {
  orderId: string;
};

const formatMoney = (value: number) => value.toLocaleString("vi-VN") + " ₫";

export const OrderDetailAdmin = ({ orderId }: OrderDetailAdminProps) => {
  const [billOpen, setBillOpen] = useState(false);

  const orderQuery = useOrder(orderId);
  const order = orderQuery.data;

  const statusVariant = useMemo(() => {
    switch (order?.status) {
      case "PENDING":
        return "warning";
      case "PROCESSED":
        return "success";
      default:
        return "secondary";
    }
  }, [order?.status]);

  if (orderQuery.isLoading) {
    return <div className="p-6 text-sm text-muted-foreground">Loading...</div>;
  }

  if (!order) {
    return (
      <div className="p-6 text-sm text-muted-foreground">
        Không tìm thấy đơn hàng
      </div>
    );
  }

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* HEADER */}
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <Button asChild variant="outline" size="sm">
            <Link href="/admin/orders">
              <ArrowLeft />
              Quay lại
            </Link>
          </Button>
          <h1 className="text-2xl font-semibold mt-2">Order #{order.id}</h1>
          <p className="text-sm text-muted-foreground">
            Cập nhật đơn ngày: {formatDate(order.createdAt)}
          </p>
        </div>

        <Badge variant={statusVariant as any}>
          {order.status === "PENDING" ? "Chưa xác nhận" : "Đã hoàn thành"}
        </Badge>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* CUSTOMER INFO */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Khách hàng</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <span className="text-muted-foreground">Họ tên:</span>
              <p className="font-medium">{order.fullName}</p>
            </div>

            <div>
              <span className="text-muted-foreground">Email:</span>
              <p>{order.email}</p>
            </div>

            <div>
              <span className="text-muted-foreground">SĐT:</span>
              <p>{order.phone}</p>
            </div>

            <div>
              <span className="text-muted-foreground">Địa chỉ:</span>
              <p>{order.address}</p>
            </div>

            {order.note && (
              <div>
                <span className="text-muted-foreground">Ghi chú:</span>
                <p className="italic">{order.note}</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* ORDER INFO */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Thông tin đơn hàng</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm">
            <div>
              <span className="text-muted-foreground">Mã đơn:</span>
              <p className="font-mono">{order.id}</p>
            </div>

            <div>
              <span className="text-muted-foreground">Trạng thái:</span>
              <p>
                {order.status === "PENDING" ? "Chưa xác nhận" : "Đã hoàn thành"}
              </p>
            </div>

            <div>
              <span className="text-muted-foreground">Mã giảm giá:</span>
              <p>{order.couponId || "Không áp dụng"}</p>
            </div>

            <div>
              <span className="text-muted-foreground">Ngày tạo đơn:</span>
              <p>{formatDate(order.createdAt)}</p>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Hoá đơn / Bill</CardTitle>
          </CardHeader>

          <CardContent>
            {!order.bill ? (
              <p className="text-sm text-muted-foreground">
                Không có bill đính kèm
              </p>
            ) : (
              <div className="space-y-3">
                <div
                  className="cursor-pointer overflow-hidden rounded-xl border bg-muted"
                  onClick={() => setBillOpen(true)}
                >
                  <img
                    src={order.bill}
                    alt="Bill"
                    className="h-40 w-full object-cover transition hover:scale-[1.02]"
                  />
                </div>

                <p className="text-xs text-muted-foreground">
                  Click để phóng to xem chi tiết
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* SUMMARY */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Tổng kết</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Tạm tính</span>
              <span>{formatMoney(order.totalAmount + order.discount)}</span>
            </div>

            <div className="flex justify-between">
              <span className="text-muted-foreground">Giảm giá</span>
              <span className="text-red-500">
                -{formatMoney(order.discount)}
              </span>
            </div>

            <div className="border-t pt-2 flex justify-between font-semibold">
              <span>Tổng tiền</span>
              <span>{formatMoney(order.totalAmount)}</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* ITEMS */}
      <Card>
        <CardHeader>
          <CardTitle>Sản phẩm</CardTitle>
        </CardHeader>

        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead className="text-left text-muted-foreground">
                <tr>
                  <th className="py-2">Sản phẩm</th>
                  <th className="py-2">Giá</th>
                  <th className="py-2">Số lượng</th>
                  <th className="py-2">Thành tiền</th>
                </tr>
              </thead>

              <tbody>
                {order?.items?.map((item: any) => (
                  <tr key={item.id} className="border-t">
                    <td className="py-3 font-medium">{item.productName}</td>
                    <td>{formatMoney(item.unitPrice)}</td>
                    <td>{item.quantity}</td>
                    <td className="font-semibold">
                      {formatMoney(item.unitPrice * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {billOpen && order.bill && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setBillOpen(false)}
        >
          <div
            className="relative max-h-[90vh] max-w-[90vw]"
            onClick={(e) => e.stopPropagation()}
          >
            <img
              src={order.bill}
              alt="Bill full"
              className="max-h-[90vh] max-w-[90vw] rounded-lg object-contain shadow-2xl"
            />

            <button
              onClick={() => setBillOpen(false)}
              className="absolute -top-3 -right-3 rounded-full bg-white px-3 py-1 text-sm shadow"
            >
              ✕
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
