"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Modal } from "@/components/ui/modal";
import { PaginationCustom } from "@/components/ui/pagination-custom";
import { UserForm } from "@/features/user/components/user-form";
import {
  useUsers,
  useCreateUser,
  useUpdateUser,
  useDeleteUser,
} from "@/features/user/hooks";
import type { DbUser } from "@/types/database";
import type { UserListParams } from "@/features/user/hooks/useUser";
import { CreateUserDTO, UpdateUserDTO } from "@/validations/users.schema";

export const UsersAdmin = () => {
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"" | "MANAGER" | "ADMIN">("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<DbUser | undefined>(
    undefined,
  );

  const query: UserListParams = useMemo(
    () => ({
      page,
      limit: 10,
      email: search || undefined,
      role: roleFilter || undefined,
    }),
    [page, search, roleFilter],
  );

  const usersQuery = useUsers(query);

  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();

  const onMutationSuccess = () => {
    setIsModalOpen(false);
    setSelectedUser(undefined);
  };

  const openCreateModal = () => {
    setSelectedUser(undefined);
    setIsModalOpen(true);
  };

  const openEditModal = (user: DbUser) => {
    setSelectedUser(user);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedUser(undefined);
  };

  const handleSubmit = async (values: CreateUserDTO | UpdateUserDTO) => {
    if (selectedUser) {
      await updateMutation.mutateAsync({
        id: selectedUser.id,
        payload: values,
      });
    } else {
      await createMutation.mutateAsync(values as CreateUserDTO);
    }
    onMutationSuccess();
  };

  const handleDelete = async (user: DbUser) => {
    if (!window.confirm("Are you sure you want to delete this user?")) {
      return;
    }
    await deleteMutation.mutateAsync(user.id);
  };

  const users = usersQuery.data?.items ?? [];
  const totalPages = usersQuery.data?.pagination.totalPages ?? 1;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="rounded-3xl border bg-card p-6 shadow-sm">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="space-y-4">
            <div className="space-y-1">
              <h1 className="text-2xl font-semibold tracking-tight">
                Quản lý người dùng
              </h1>

              <p className="max-w-2xl text-sm text-muted-foreground">
                Quản lý tất cả tài khoản đã đăng ký, phân quyền và tạo tài khoản
                mới trên toàn hệ thống.
              </p>
            </div>

            {/* Filters */}
            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
              <Input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Tìm kiếm theo email..."
                className="max-w-md"
              />

              <select
                value={roleFilter}
                onChange={(event) =>
                  setRoleFilter(event.target.value as "" | "MANAGER" | "ADMIN")
                }
                className="rounded-xl border border-input bg-background px-3 py-2 text-sm outline-none transition-colors focus:ring-2 focus:ring-ring"
              >
                <option value="">Lọc theo vai trò</option>
                <option value="MANAGER">Người dùng</option>
                <option value="ADMIN">Admin</option>
              </select>
            </div>
          </div>

          <Button onClick={openCreateModal}>Thêm tài khoản</Button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-3xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="min-w-full border-collapse text-left text-sm">
            <thead className="border-b bg-muted/40">
              <tr className="text-foreground">
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Vai trò</th>
                <th className="px-5 py-3 font-medium">Ngày tạo</th>
                <th className="px-5 py-3 font-medium">Hành động</th>
              </tr>
            </thead>

            <tbody>
              {users.length === 0 ? (
                <tr>
                  <td
                    className="px-5 py-14 text-center text-sm text-muted-foreground"
                    colSpan={4}
                  >
                    {usersQuery.isFetching
                      ? "Đang tải người dùng..."
                      : "Không tìm thấy người dùng."}
                  </td>
                </tr>
              ) : (
                users.map((user) => {
                  const badgeVariant =
                    user.role === "ADMIN" ? "outline" : "secondary";

                  return (
                    <tr
                      key={user.id}
                      className="border-b transition-colors hover:bg-muted/30 last:border-b-0"
                    >
                      <td className="px-5 py-4 font-semibold">{user.email}</td>

                      <td className="px-5 py-4">
                        <Badge variant={badgeVariant}>{user.role}</Badge>
                      </td>

                      <td className="px-5 py-4 font-mono text-sm text-muted-foreground">
                        {new Date(user.createdAt).toLocaleDateString()}
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex min-w-[160px] flex-wrap gap-2">
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => openEditModal(user)}
                          >
                            Edit
                          </Button>

                          <Button
                            type="button"
                            variant="destructive"
                            size="sm"
                            onClick={() => handleDelete(user)}
                          >
                            Delete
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
        title={selectedUser ? "Edit user" : "Create user"}
        description={
          selectedUser
            ? "Update selected user account information."
            : "Create a new user account for the application."
        }
        maxWidth="lg"
        loading={createMutation.isPending || updateMutation.isPending}
        preventClose={createMutation.isPending || updateMutation.isPending}
      >
        <UserForm
          initialData={selectedUser ?? undefined}
          title={selectedUser ? "Edit user" : "Create user"}
          submitLabel={selectedUser ? "Save changes" : "Create user"}
          onSubmit={handleSubmit}
        />
      </Modal>
    </div>
  );
};
