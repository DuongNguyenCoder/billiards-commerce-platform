"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowLeft, Save, Trash2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PaginationCustom } from "@/components/ui/pagination-custom";
import { useCustomer, useDeleteCustomer } from "@/features/customer/hooks";
import {
  useOrders,
  useUpdateOrder,
  type OrderListParams,
} from "@/features/order/hooks";
import type { DbOrderStatus, DbOrderWithCustomer } from "@/types/database";

const statusOptions: DbOrderStatus[] = ["PENDING", "PROCESSED"];

type CustomerDetailAdminProps = {
  customerId: string;
};

export const CustomerDetailAdmin = ({
  customerId,
}: CustomerDetailAdminProps) => {
  const [page, setPage] = useState(1);
  const [statusMap, setStatusMap] = useState<Record<string, DbOrderStatus>>({});
  const customerQuery = useCustomer(customerId);
  const deleteCustomerMutation = useDeleteCustomer();
  const updateOrderMutation = useUpdateOrder();

  const ordersQueryParams: OrderListParams = useMemo(
    () => ({
      page,
      limit: 10,
      customerId,
      orderBy: { createdAt: "desc" },
    }),
    [customerId, page],
  );

  const ordersQuery = useOrders(ordersQueryParams);
  const customer = customerQuery.data;
  const orders = ordersQuery.data?.items ?? [];
  const totalPages = ordersQuery.data?.pagination.totalPages ?? 1;
  const totalOrders = ordersQuery.data?.pagination.total ?? 0;

  const handleStatusChange = (
    order: DbOrderWithCustomer,
    value: DbOrderStatus,
  ) => {
    setStatusMap((current) => ({ ...current, [order.id]: value }));
  };

  const handleUpdateStatus = async (order: DbOrderWithCustomer) => {
    const nextStatus = statusMap[order.id] ?? order.status;
    if (nextStatus === order.status) return;

    await updateOrderMutation.mutateAsync({
      id: order.id,
      payload: { status: nextStatus },
    });
    setStatusMap((current) => {
      const next = { ...current };
      delete next[order.id];
      return next;
    });
  };

  const handleDeleteCustomer = async () => {
    if (!customer) return;
    if (!window.confirm(`Xóa khách hàng "${customer.fullName}"?`)) return;

    await deleteCustomerMutation.mutateAsync(customer.id);
    window.location.href = "/admin/customers";
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button asChild variant="outline" size="sm">
          <Link href="/admin/customers">
            <ArrowLeft />
            Quay lại
          </Link>
        </Button>
        <Button
          type="button"
          variant="destructive"
          size="sm"
          disabled={!customer || deleteCustomerMutation.isPending}
          onClick={handleDeleteCustomer}
        >
          <Trash2 />
          Xóa khách hàng
        </Button>
      </div>

      <div className="rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
        {customerQuery.isFetching && !customer ? (
          <div className="text-sm text-zinc-500">Đang tải khách hàng...</div>
        ) : !customer ? (
          <div className="text-sm text-zinc-500">
            Không tìm thấy khách hàng.
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
            <div className="space-y-2">
              <h1 className="text-xl font-semibold text-zinc-950">
                {customer.fullName}
              </h1>
              <p className="text-sm text-zinc-600">
                Theo dõi thông tin khách hàng và các đơn hàng đã gửi.
              </p>
            </div>
            <div className="grid gap-3 text-sm sm:grid-cols-2">
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Số điện thoại
                </div>
                <div className="font-medium text-zinc-950">
                  {customer.phone}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Email
                </div>
                <div className="font-medium text-zinc-950">
                  {customer.email ?? "-"}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Ngày tạo
                </div>
                <div className="font-medium text-zinc-950">
                  {new Date(customer.createdAt).toLocaleDateString()}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold uppercase tracking-widest text-zinc-500">
                  Tổng đơn
                </div>
                <div className="font-medium text-zinc-950">{totalOrders}</div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
        <div className="border-b border-zinc-200 bg-zinc-50 px-4 py-3">
          <h2 className="text-sm font-semibold text-zinc-950">
            Đơn hàng của khách hàng
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm text-zinc-700">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-900">
              <tr>
                <th className="px-4 py-3">Mã đơn</th>
                <th className="px-4 py-3">Liên hệ</th>
                <th className="px-4 py-3">Sản phẩm</th>
                <th className="px-4 py-3">Trạng thái</th>
                <th className="px-4 py-3">Ngày tạo</th>
                <th className="px-4 py-3">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {orders.length === 0 ? (
                <tr>
                  <td
                    className="px-4 py-8 text-center text-sm text-zinc-500"
                    colSpan={6}
                  >
                    {ordersQuery.isFetching
                      ? "Đang tải đơn hàng..."
                      : "Khách hàng chưa có đơn hàng."}
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const selectedStatus = statusMap[order.id] ?? order.status;

                  return (
                    <tr
                      key={order.id}
                      className="border-b border-zinc-200 last:border-b-0"
                    >
                      <td className="px-4 py-4 font-semibold text-zinc-900">
                        {order.id}
                      </td>
                      <td className="px-4 py-4">
                        <div className="font-medium text-zinc-900">
                          {order.fullName}
                        </div>
                        <div>{order.phone}</div>
                        <div className="text-xs text-zinc-500">
                          {order.email ?? "-"}
                        </div>
                      </td>
                      <td className="max-w-xs px-4 py-4 wrap-break-word">
                        {order.item}
                      </td>
                      <td className="px-4 py-4">
                        <div className="space-y-2">
                          <Badge
                            variant={
                              order.status === "PROCESSED"
                                ? "secondary"
                                : "outline"
                            }
                          >
                            {order.status}
                          </Badge>
                          <select
                            value={selectedStatus}
                            onChange={(event) =>
                              handleStatusChange(
                                order,
                                event.target.value as DbOrderStatus,
                              )
                            }
                            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-950"
                          >
                            {statusOptions.map((status) => (
                              <option key={status} value={status}>
                                {status}
                              </option>
                            ))}
                          </select>
                        </div>
                      </td>
                      <td className="px-4 py-4 text-zinc-700">
                        {new Date(order.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-4">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={
                            updateOrderMutation.isPending ||
                            selectedStatus === order.status
                          }
                          onClick={() => handleUpdateStatus(order)}
                        >
                          <Save />
                          Lưu
                        </Button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <div className="border-t border-zinc-200 bg-zinc-50 px-4 py-4">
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
