"use client";

import { ProductCreateForm } from "@/components/form/form-create-product";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PaginationCustom } from "@/components/ui/pagination-custom";
import {
  ProductListParams,
  useCreateProduct,
  useDeleteProduct,
  useProducts,
  useUpdateProduct,
} from "@/features/product/hooks";
import { DbProduct } from "@/types";
import { CreateProductInput, UpdateProductInput } from "@/validations";
import { Plus, RotateCcw, SquarePen, Trash2 } from "lucide-react";
import Image from "next/image";
import { useMemo, useState } from "react";

type SortField = "createdAt" | "updatedAt" | "name";
type SortDirection = "desc" | "asc";

const sortOptions: {
  label: string;
  field: SortField;
  direction: SortDirection;
}[] = [
  { label: "Mới nhất trước", field: "createdAt", direction: "desc" },
  { label: "Cũ nhất trước", field: "createdAt", direction: "asc" },
  { label: "Tên A-Z", field: "name", direction: "asc" },
  { label: "Tên Z-A", field: "name", direction: "desc" },
];

export const ProductsAdmin = () => {
  const [page, setPage] = useState(1);
  const [name, setName] = useState("");
  const [sortKey, setSortKey] = useState("createdAt:desc");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState<DbProduct>();

  const query: ProductListParams = useMemo(() => {
    const [field, direction] = sortKey.split(":") as [SortField, SortDirection];

    return {
      page,
      limit: 10,
      name: name.trim() || undefined,
      orderBy: { [field]: direction },
    };
  }, [page, name, sortKey]);

  const productsQuery = useProducts(query);

  const deleteMutation = useDeleteProduct();
  const updateMutation = useUpdateProduct();
  const createMutation = useCreateProduct();

  const onMutationSuccess = () => {
    setIsModalOpen(false);
    setSelectedProduct(undefined);
  };

  const openCreateModal = () => {
    setSelectedProduct(undefined);
    setIsModalOpen(true);
  };

  const openEditModal = (user: DbProduct) => {
    setSelectedProduct(user);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedProduct(undefined);
  };

  const updateFilter = (setter: (value: string) => void, value: string) => {
    setter(value);
    setPage(1);
  };

  const products = productsQuery.data?.items ?? [];
  const totalPages = productsQuery.data?.pagination.totalPages ?? 1;
  const totalItems = productsQuery.data?.pagination.total ?? 0;

  const resetFilters = () => {
    setName("");
    setSortKey("createdAt:desc");
    setPage(1);
  };

  const handleSubmit = async (
    values: CreateProductInput | UpdateProductInput,
  ) => {
    if (selectedProduct) {
      await updateMutation.mutateAsync({
        id: selectedProduct.id,
        payload: values,
      });
    } else {
      await createMutation.mutateAsync(values as CreateProductInput);
    }
    onMutationSuccess();
  };

  const handleDelete = async (product: DbProduct) => {
    if (!window.confirm(`Xóa "${product.name}"?`)) {
      return;
    }

    await deleteMutation.mutateAsync(product.id);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-3 lg:flex-row lg:items-start lg:justify-between">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight">
                Quản lý sản phẩm
              </h1>

              <p className="max-w-2xl text-sm text-muted-foreground">
                Quản lý sản phẩm, lọc theo tên và sắp xếp để theo dõi trạng thái
                kinh doanh.
              </p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <div className="text-sm font-medium text-muted-foreground">
                Tổng: {totalItems} sản phẩm
              </div>

              <Button onClick={openCreateModal}>
                <Plus />
                Thêm sản phẩm
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <Input
              value={name}
              onChange={(event) => updateFilter(setName, event.target.value)}
              placeholder="Tên sản phẩm..."
            />

            <select
              value={sortKey}
              onChange={(event) => {
                setSortKey(event.target.value);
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

            <Button type="button" variant="outline" onClick={resetFilters}>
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
                <th className="px-5 py-3 font-medium">Sản phẩm</th>
                <th className="px-5 py-3 font-medium">Loại</th>
                <th className="px-5 py-3 font-medium">Giá</th>
                <th className="px-5 py-3 font-medium">Trạng thái</th>
                <th className="px-5 py-3 font-medium">Cập nhật</th>
                <th className="px-5 py-3 font-medium">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td
                    className="px-5 py-14 text-center text-sm text-muted-foreground"
                    colSpan={6}
                  >
                    {productsQuery.isFetching
                      ? "Đang tải sản phẩm..."
                      : "Không tìm thấy sản phẩm."}
                  </td>
                </tr>
              ) : (
                products.map((product) => {
                  const statusClass = product.isActive
                    ? "bg-emerald-100 text-emerald-700"
                    : "bg-rose-100 text-rose-700";

                  return (
                    <tr
                      key={product.id}
                      className="border-b transition-colors hover:bg-muted/30 last:border-b-0"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          {product.image ? (
                            <Image
                              src={product.image}
                              alt={product.name}
                              width={56}
                              height={56}
                              className="rounded-xl border border-border object-cover"
                            />
                          ) : (
                            <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-muted text-xs text-muted-foreground">
                              No image
                            </div>
                          )}

                          <div>
                            <div className="font-semibold">{product.name}</div>
                            <div className="text-xs text-muted-foreground">
                              ID: {product.id}
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-muted-foreground">
                        {product.type}
                      </td>

                      <td className="px-5 py-4 font-medium">
                        {product.price.toLocaleString("vi-VN")}đ
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${statusClass}`}
                        >
                          {product.isActive ? "Đang bán" : "Đã ẩn"}
                        </span>
                      </td>

                      <td className="px-5 py-4 font-mono text-sm text-muted-foreground">
                        {new Date(product.updatedAt).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex min-w-[180px] flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(product)}
                          >
                            <SquarePen />
                            Cập nhật
                          </Button>

                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            disabled={deleteMutation.isPending}
                            onClick={() => handleDelete(product)}
                          >
                            <Trash2 />
                            Xóa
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

      {/* Modal */}
      <Modal
        open={isModalOpen}
        onOpenChange={closeModal}
        title={selectedProduct ? "Edit product" : "Create product"}
        description={
          selectedProduct
            ? "Update selected product information."
            : "Create a new product for your store."
        }
        maxWidth="lg"
        loading={createMutation.isPending || updateMutation.isPending}
        preventClose={createMutation.isPending || updateMutation.isPending}
      >
        <ProductCreateForm
          initialData={
            selectedProduct
              ? {
                  ...selectedProduct,
                  image: selectedProduct.image ?? "",
                }
              : undefined
          }
          title={selectedProduct ? "Edit product" : "Create product"}
          submitLabel={selectedProduct ? "Save changes" : "Create product"}
          onSubmit={handleSubmit}
        />
      </Modal>
    </div>
  );
};
