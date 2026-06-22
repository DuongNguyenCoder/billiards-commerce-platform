"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Eye, RotateCcw, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PaginationCustom } from "@/components/ui/pagination-custom";
import {
  useCustomers,
  useDeleteCustomer,
  type CustomerListParams,
} from "@/features/customer/hooks";
import type { DbCustomer } from "@/types/database";

type SortField = "createdAt" | "updatedAt" | "fullName" | "phone" | "email";
type SortDirection = "desc" | "asc";

const sortOptions: {
  label: string;
  field: SortField;
  direction: SortDirection;
}[] = [
  { label: "Mới nhất trước", field: "createdAt", direction: "desc" },
  { label: "Cũ nhất trước", field: "createdAt", direction: "asc" },
  { label: "Tên A-Z", field: "fullName", direction: "asc" },
  { label: "Tên Z-A", field: "fullName", direction: "desc" },
  { label: "Email A-Z", field: "email", direction: "asc" },
];

export const CustomersAdmin = () => {
  const [page, setPage] = useState(1);
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [sortKey, setSortKey] = useState("createdAt:desc");
  const deleteMutation = useDeleteCustomer();

  const updateFilter = (setter: (value: string) => void, value: string) => {
    setter(value);
    setPage(1);
  };

  const query: CustomerListParams = useMemo(() => {
    const [field, direction] = sortKey.split(":") as [SortField, SortDirection];

    return {
      page,
      limit: 10,
      fullName: fullName.trim() || undefined,
      phone: phone.trim() || undefined,
      email: email.trim() || undefined,
      orderBy: { [field]: direction },
    };
  }, [page, fullName, phone, email, sortKey]);

  const customersQuery = useCustomers(query);
  const customers = customersQuery.data?.items ?? [];
  const totalPages = customersQuery.data?.pagination.totalPages ?? 1;
  const totalItems = customersQuery.data?.pagination.total ?? 0;

  const resetFilters = () => {
    setFullName("");
    setPhone("");
    setEmail("");
    setSortKey("createdAt:desc");
    setPage(1);
  };

  const handleDelete = async (customer: DbCustomer) => {
    if (
      !window.confirm(
        `Xóa khách hàng "${customer.fullName}"? Các đơn hàng liên quan sẽ được giữ lại theo dữ liệu hiện có.`,
      )
    ) {
      return;
    }

    await deleteMutation.mutateAsync(customer.id);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 rounded-3xl border border-zinc-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-1">
            <h1 className="text-xl font-semibold text-zinc-950">
              Quản lý khách hàng
            </h1>
            <p className="text-sm text-zinc-600">
              Lọc theo tên, số điện thoại, email và mở chi tiết để xem lịch sử
              đơn hàng của từng khách hàng.
            </p>
          </div>
          <div className="text-sm font-medium text-zinc-600">
            Tổng: {totalItems} khách hàng
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          <Input
            value={fullName}
            onChange={(event) => updateFilter(setFullName, event.target.value)}
            placeholder="Tên khách hàng..."
          />
          <Input
            value={phone}
            onChange={(event) => updateFilter(setPhone, event.target.value)}
            placeholder="Số điện thoại..."
          />
          <Input
            value={email}
            onChange={(event) => updateFilter(setEmail, event.target.value)}
            placeholder="Email..."
          />
          <select
            value={sortKey}
            onChange={(event) => {
              setSortKey(event.target.value);
              setPage(1);
            }}
            className="rounded-xl border border-zinc-300 bg-white px-3 py-2 text-sm outline-none transition focus:border-zinc-950"
          >
            {sortOptions.map((option) => (
              <option
                key={`${option.field}:${option.direction}`}
                value={`${option.field}:${option.direction}`}
              >
                {option.label}
              </option>
            ))}
          </select>
          <Button type="button" variant="outline" onClick={resetFilters}>
            <RotateCcw />
            Đặt lại
          </Button>
        </div>
      </div>

      <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm text-zinc-700">
            <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-900">
              <tr>
                <th className="px-4 py-3">Khách hàng</th>
                <th className="px-4 py-3">Số điện thoại</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Ngày tạo</th>
                <th className="px-4 py-3">Cập nhật</th>
                <th className="px-4 py-3">Hành động</th>
              </tr>
            </thead>
            <tbody>
              {customers.length === 0 ? (
                <tr>
                  <td
                    className="px-4 py-8 text-center text-sm text-zinc-500"
                    colSpan={6}
                  >
                    {customersQuery.isFetching
                      ? "Đang tải khách hàng..."
                      : "Không tìm thấy khách hàng."}
                  </td>
                </tr>
              ) : (
                customers.map((customer) => (
                  <tr
                    key={customer.id}
                    className="border-b border-zinc-200 last:border-b-0"
                  >
                    <td className="px-4 py-4">
                      <div className="font-semibold text-zinc-900">
                        {customer.fullName}
                      </div>
                      <div className="text-xs text-zinc-500">
                        ID: {customer.id}
                      </div>
                    </td>
                    <td className="px-4 py-4 font-medium text-zinc-900">
                      {customer.phone}
                    </td>
                    <td className="px-4 py-4">{customer.email ?? "-"}</td>
                    <td className="px-4 py-4 text-zinc-700">
                      {new Date(customer.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4 text-zinc-700">
                      {new Date(customer.updatedAt).toLocaleDateString()}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          asChild
                          type="button"
                          variant="outline"
                          size="sm"
                        >
                          <Link href={`/admin/customers/${customer.id}`}>
                            <Eye />
                            Chi tiết
                          </Link>
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          disabled={deleteMutation.isPending}
                          onClick={() => handleDelete(customer)}
                        >
                          <Trash2 />
                          Xóa
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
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
