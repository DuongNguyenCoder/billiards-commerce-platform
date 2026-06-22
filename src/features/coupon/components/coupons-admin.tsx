"use client";

import { CouponCreateForm } from "@/components/form/form-create-coupon";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PaginationCustom } from "@/components/ui/pagination-custom";
import {
  CouponListParams,
  useCoupons,
  useCreateCoupon,
  useDeleteCoupon,
  useUpdateCoupon,
} from "@/features/coupon/hooks";
import { DbCoupon } from "@/types";
import { CreateCouponInput, UpdateCouponInput } from "@/validations";
import { Plus, RotateCcw, SquarePen, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";

type SortField = "createdAt" | "updatedAt" | "code";
type SortDirection = "desc" | "asc";

const sortOptions = [
  { label: "Mới nhất trước", field: "createdAt", direction: "desc" },
  { label: "Cũ nhất trước", field: "createdAt", direction: "asc" },
  { label: "Code A-Z", field: "code", direction: "asc" },
  { label: "Code Z-A", field: "code", direction: "desc" },
] as const;

export const CouponsAdmin = () => {
  const [page, setPage] = useState(1);
  const [code, setCode] = useState("");
  const [sortKey, setSortKey] = useState("createdAt:desc");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<DbCoupon>();

  const query: CouponListParams = useMemo(() => {
    const [field, direction] = sortKey.split(":") as [SortField, SortDirection];

    return {
      page,
      limit: 10,
      code: code.trim() || undefined,
      orderBy: { [field]: direction },
    };
  }, [page, code, sortKey]);

  const couponsQuery = useCoupons(query);

  const createMutation = useCreateCoupon();
  const updateMutation = useUpdateCoupon();
  const deleteMutation = useDeleteCoupon();

  const coupons = couponsQuery.data?.items ?? [];
  const totalPages = couponsQuery.data?.pagination.totalPages ?? 1;
  const totalItems = couponsQuery.data?.pagination.total ?? 0;

  const openCreateModal = () => {
    setSelectedCoupon(undefined);
    setIsModalOpen(true);
  };

  const openEditModal = (coupon: DbCoupon) => {
    setSelectedCoupon(coupon);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setSelectedCoupon(undefined);
    setIsModalOpen(false);
  };

  const resetFilters = () => {
    setCode("");
    setSortKey("createdAt:desc");
    setPage(1);
  };

  const handleSubmit = async (
    values: CreateCouponInput | UpdateCouponInput,
  ) => {
    if (selectedCoupon) {
      await updateMutation.mutateAsync({
        id: selectedCoupon.id,
        payload: values,
      });
    } else {
      await createMutation.mutateAsync(values as CreateCouponInput);
    }

    closeModal();
  };

  const handleDelete = async (coupon: DbCoupon) => {
    if (!window.confirm(`Xóa mã "${coupon.code}"?`)) {
      return;
    }

    await deleteMutation.mutateAsync(coupon.id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight">
                Quản lý mã giảm giá
              </h1>

              <p className="text-sm text-muted-foreground">
                Quản lý coupon, số lượng sử dụng và trạng thái hoạt động.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <span className="text-sm font-medium text-muted-foreground">
                Tổng: {totalItems} coupon
              </span>

              <Button onClick={openCreateModal}>
                <Plus />
                Thêm coupon
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Input
              value={code}
              onChange={(e) => {
                setCode(e.target.value);
                setPage(1);
              }}
              placeholder="Mã coupon..."
            />

            <select
              value={sortKey}
              onChange={(e) => {
                setSortKey(e.target.value);
                setPage(1);
              }}
              className="rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-ring"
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

            <Button variant="outline" onClick={resetFilters}>
              <RotateCcw />
              Đặt lại
            </Button>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="border-b bg-muted/40">
              <tr className="text-foreground">
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Giảm giá</th>
                <th className="px-4 py-3 font-medium">SL</th>
                <th className="px-4 py-3 font-medium">Đã dùng</th>
                <th className="px-4 py-3 font-medium">Trạng thái</th>
                <th className="px-4 py-3 font-medium">Hết hạn</th>
                <th className="px-4 py-3 font-medium">Cập nhật</th>
                <th className="px-4 py-3 font-medium">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {coupons.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    Không tìm thấy coupon.
                  </td>
                </tr>
              ) : (
                coupons.map((coupon) => (
                  <tr
                    key={coupon.id}
                    className="border-b transition-colors hover:bg-muted/30 last:border-b-0"
                  >
                    <td className="px-4 py-4 font-semibold">{coupon.code}</td>

                    <td className="px-4 py-4 font-medium">
                      {coupon.discount.toLocaleString("vi-VN")}đ
                    </td>

                    <td className="px-4 py-4 text-muted-foreground">
                      {coupon.quantity ?? "∞"}
                    </td>

                    <td className="px-4 py-4 text-muted-foreground">
                      {coupon.usedCount}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                          coupon.isActive
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {coupon.isActive ? "Đang hoạt động" : "Đã tắt"}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-muted-foreground">
                      {coupon.expiresAt
                        ? new Date(coupon.expiresAt).toLocaleDateString()
                        : "Không giới hạn"}
                    </td>

                    <td className="px-4 py-4 text-muted-foreground">
                      {new Date(coupon.updatedAt).toLocaleDateString()}
                    </td>

                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => openEditModal(coupon)}
                        >
                          <SquarePen />
                        </Button>

                        <Button
                          size="sm"
                          variant="destructive"
                          onClick={() => handleDelete(coupon)}
                        >
                          <Trash2 />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))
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

      {/* Modal */}
      <Modal
        open={isModalOpen}
        onOpenChange={closeModal}
        title={selectedCoupon ? "Edit coupon" : "Create coupon"}
        description={
          selectedCoupon
            ? "Update selected coupon information."
            : "Create a new coupon for your store."
        }
      >
        <CouponCreateForm
          initialData={
            selectedCoupon
              ? {
                  ...selectedCoupon,
                  quantity: selectedCoupon.quantity ?? undefined,
                  expiresAt: selectedCoupon.expiresAt ?? undefined,
                }
              : undefined
          }
          title={selectedCoupon ? "Edit coupon" : "Create coupon"}
          submitLabel={selectedCoupon ? "Save changes" : "Create coupon"}
          onSubmit={handleSubmit}
        />
      </Modal>
    </div>
  );
};
