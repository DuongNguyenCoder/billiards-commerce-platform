import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { PaginatedData } from "@/types/api.type";
import type { DbUser } from "@/types/database";
import type { CreateUserDTO, UpdateUserDTO } from "@/validations/users.schema";
import type { UserListQuery } from "@/types/query.type";

const API_BASE = "/api/users";

async function handleResponse<T>(res: Response): Promise<T> {
  const json = (await res.json()) as {
    success: boolean;
    message: string;
    data: T | null;
  };
  if (!res.ok || json.success === false) {
    throw new Error(json.message ?? "API error");
  }
  return json.data as T;
}

const userKeys = {
  all: ["users"] as const,
  lists: () => [...userKeys.all, "list"] as const,
  list: (params?: UserListParams) => [...userKeys.lists(), params] as const,

  details: () => [...userKeys.all, "detail"] as const,
  detail: (id: string) => [...userKeys.details(), id] as const,
};

export type UserListParams = UserListQuery & {
  page?: number;
  limit?: number;
};

export const listUsers = async (params?: UserListParams) => {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.email) qs.set("email", params.email);
  if (params?.role) qs.set("role", params.role);
  if (params?.orderBy) {
    Object.entries(params.orderBy).forEach(([key, value]) => {
      if (value) qs.set(`orderBy[${key}]`, value);
    });
  }

  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url, { method: "GET" });
  return handleResponse<PaginatedData<DbUser>>(res);
};

export const getUser = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "GET" });
  return handleResponse<DbUser>(res);
};

export const createUser = async (payload: CreateUserDTO) => {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<DbUser>(res);
};

export const updateUser = async ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateUserDTO;
}) => {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<DbUser>(res);
};

export const deleteUser = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  await handleResponse<null>(res);
};

export function useUsers(
  params?: UserListParams,
  options?: UseQueryOptions<PaginatedData<DbUser>, Error>,
) {
  return useQuery<PaginatedData<DbUser>, Error>({
    queryKey: userKeys.list(params),
    queryFn: () => listUsers(params),
    ...(options ?? {}),
  });
}

export function useUser(
  id?: string | null,
  options?: UseQueryOptions<DbUser, Error>,
) {
  return useQuery<DbUser, Error>({
    queryKey: id ? userKeys.detail(id) : ["user", "empty"],
    queryFn: () => getUser(id!),
    enabled: !!id,
    ...options,
  });
}

export function useCreateUser() {
  const qc = useQueryClient();
  return useMutation<DbUser, Error, CreateUserDTO>({
    mutationFn: createUser,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: userKeys.all });
    },
  });
}

export function useUpdateUser() {
  const qc = useQueryClient();
  return useMutation<DbUser, Error, { id: string; payload: UpdateUserDTO }>({
    mutationFn: updateUser,
    onSuccess: (_data: DbUser, variables) => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      qc.invalidateQueries({
        queryKey: userKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteUser() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id: string) => deleteUser(id),
    onSuccess: (_data: void, id: string) => {
      qc.invalidateQueries({ queryKey: userKeys.all });
      qc.removeQueries({ queryKey: userKeys.detail(id) });
    },
  });
}

export default useUsers;
