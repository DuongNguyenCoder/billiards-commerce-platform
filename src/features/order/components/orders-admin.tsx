"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaginationCustom } from "@/components/ui/pagination-custom";
import {
  useOrders,
  useUpdateOrder,
  type OrderListParams,
} from "@/features/order/hooks";
import type { DbOrderStatus, DbOrderWithCustomer } from "@/types/database";
import Image from "next/image";
import Link from "next/link";
import { Eye } from "lucide-react";

const statusOptions: DbOrderStatus[] = ["PENDING", "PROCESSED"];

export const OrdersAdmin = () => {
  const [page, setPage] = useState(1);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [statusFilter, setStatusFilter] = useState<"" | DbOrderStatus>("");
  const [sortDirection, setSortDirection] = useState<"desc" | "asc">("desc");
  const [statusMap, setStatusMap] = useState<Record<string, DbOrderStatus>>({});

  const [billOpen, setBillOpen] = useState(false);

  const query: OrderListParams = useMemo(
    () => ({
      page,
      limit: 10,
      fullName: fullName || undefined,
      phone: phone || undefined,
      email: email || undefined,
      status: statusFilter || undefined,
      orderBy: { createdAt: sortDirection },
    }),
    [page, fullName, phone, email, statusFilter, sortDirection],
  );

  const ordersQuery = useOrders(query);
  const updateMutation = useUpdateOrder();

  const handleStatusChange = (
    order: DbOrderWithCustomer,
    value: DbOrderStatus,
  ) => {
    setStatusMap((current) => ({ ...current, [order.id]: value }));
  };

  const handleUpdateStatus = async (order: DbOrderWithCustomer) => {
    const nextStatus = statusMap[order.id] ?? order.status;
    if (nextStatus === order.status) return;

    await updateMutation.mutateAsync({
      id: order.id,
      payload: { status: nextStatus },
    });
    setStatusMap((current) => {
      const next = { ...current };
      delete next[order.id];
      return next;
    });
  };

  const orders = ordersQuery.data?.items ?? [];
  const totalPages = ordersQuery.data?.pagination.totalPages ?? 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border bg-card p-6 shadow-sm">
        <div className="space-y-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">
              Quản lý đơn hàng
            </h1>

            <p className="max-w-2xl text-sm text-muted-foreground">
              Lọc theo khách hàng, thông tin liên hệ, trạng thái và quản lý tiến
              trình xử lý đơn hàng.
            </p>
          </div>

          {/* Filters */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Input
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              placeholder="Tên khách hàng..."
            />

            <Input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
              placeholder="Số điện thoại..."
            />

            <Input
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="Email..."
            />

            <select
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "" | DbOrderStatus)
              }
              className="rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-ring"
            >
              <option value="">Tất cả trạng thái</option>
              {statusOptions.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>

            <select
              value={sortDirection}
              onChange={(event) =>
                setSortDirection(event.target.value as "desc" | "asc")
              }
              className="rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-ring"
            >
              <option value="desc">Mới nhất trước</option>
              <option value="asc">Cũ nhất trước</option>
            </select>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="border-b bg-muted/40">
              <tr className="text-foreground">
                <th className="px-5 py-3 font-medium">Khách hàng</th>
                <th className="px-5 py-3 font-medium">Liên hệ</th>
                <th className="px-5 py-3 font-medium">Địa chỉ</th>
                <th className="px-5 py-3 font-medium">Bill</th>
                <th className="px-5 py-3 font-medium">Trạng thái</th>
                <th className="px-5 py-3 font-medium">Ngày tạo</th>
                <th className="px-5 py-3 font-medium">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td
                    className="px-5 py-14 text-center text-sm text-muted-foreground"
                    colSpan={8}
                  >
                    {ordersQuery.isFetching
                      ? "Đang tải đơn hàng..."
                      : "Không tìm thấy đơn hàng."}
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const selectedStatus = statusMap[order.id] ?? order.status;

                  const badgeVariant =
                    order.status === "PROCESSED"
                      ? "secondary"
                      : order.status === "PENDING"
                        ? "destructive"
                        : "outline";

                  return (
                    <tr
                      key={order.id}
                      className="border-b transition-colors hover:bg-muted/30 last:border-b-0"
                    >
                      {/* Customer */}
                      <td className="px-5 py-4">
                        <div className="font-medium">{order.fullName}</div>

                        {order.customer?.id && (
                          <div className="text-xs text-muted-foreground">
                            Customer ID: {order.customer.id}
                          </div>
                        )}
                      </td>

                      {/* Contact */}
                      <td className="px-5 py-4">
                        <div>{order.phone}</div>
                        <div className="text-xs text-muted-foreground">
                          {order.email ?? "-"}
                        </div>
                      </td>

                      {/* Address */}
                      <td className="max-w-xs px-5 py-4 break-words text-muted-foreground">
                        {order.address}
                      </td>

                      {/* Bill image */}
                      <td className="px-5 py-4">
                        {order.bill ? (
                          <div onClick={() => setBillOpen(true)}>
                            <Image
                              src={order.bill}
                              alt={`Bill ${order.id}`}
                              width={56}
                              height={56}
                              className="rounded-xl border border-border object-cover cursor-pointer overflow-hidden bg-muted"
                            />
                          </div>
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">
                            No bill
                          </div>
                        )}
                      </td>

                      {/* Status */}
                      <td className="px-3 py-4">
                        <div className="space-y-2 flex flex-col">
                          <Badge variant={badgeVariant}>{order.status}</Badge>

                          <select
                            value={selectedStatus}
                            onChange={(event) =>
                              handleStatusChange(
                                order,
                                event.target.value as DbOrderStatus,
                              )
                            }
                            className="rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-ring"
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {status === "PENDING"
                                  ? "Chưa xác nhận"
                                  : "Hoàn thành"}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>

                      {/* Created */}
                      <td className="px-5 py-4 font-mono text-sm text-muted-foreground">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4">
                        <div className="flex flex-wrap gap-2">
                          <Button
                            asChild
                            type="button"
                            variant="outline"
                            size="sm"
                          >
                            <Link href={`/admin/orders/${order.id}`}>
                              <Eye />
                              Chi tiết
                            </Link>
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={
                              updateMutation.isPending ||
                              selectedStatus === order.status
                            }
                            onClick={() => handleUpdateStatus(order)}
                          >
                            Save
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="border-t bg-muted/20 px-4 py-4">
          <PaginationCustom
            page={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      </div>
    </div>
  );
};
