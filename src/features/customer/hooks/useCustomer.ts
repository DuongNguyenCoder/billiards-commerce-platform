import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { PaginatedData } from "@/types/api.type";
import type { DbCustomer } from "@/types/database";
import type { UpdateCustomerInput } from "@/validations/customers.schema";
import type { CustomerListQuery } from "@/types/query.type";

const API_BASE = "/api/customers";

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

const customerKeys = {
  all: ["customers"] as const,
  lists: () => [...customerKeys.all, "list"] as const,
  list: (params?: CustomerListParams) =>
    [...customerKeys.lists(), params] as const,

  details: () => [...customerKeys.all, "detail"] as const,
  detail: (id: string) => [...customerKeys.details(), id] as const,
};

export type CustomerListParams = CustomerListQuery & {
  page?: number;
  limit?: number;
};

const serializeOrderBy = (orderBy: CustomerListQuery["orderBy"]) => {
  const params = new URLSearchParams();
  if (!orderBy) return params;

  Object.entries(orderBy).forEach(([field, direction]) => {
    if (direction) params.set(`orderBy[${field}]`, direction);
  });

  return params;
};

export const listCustomers = async (params?: CustomerListParams) => {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.fullName) qs.set("fullName", params.fullName);
  if (params?.phone) qs.set("phone", params.phone);
  if (params?.email) qs.set("email", params.email);
  const orderByParams = serializeOrderBy(params?.orderBy);
  orderByParams.forEach((value, key) => qs.set(key, value));

  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url, { method: "GET" });
  return handleResponse<PaginatedData<DbCustomer>>(res);
};

export const getCustomer = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "GET" });
  return handleResponse<DbCustomer>(res);
};

export const updateCustomer = async ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateCustomerInput;
}) => {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<DbCustomer>(res);
};

export const deleteCustomer = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  await handleResponse<null>(res);
};

export function useCustomers(
  params?: CustomerListParams,
  options?: UseQueryOptions<PaginatedData<DbCustomer>, Error>,
) {
  return useQuery<PaginatedData<DbCustomer>, Error>({
    queryKey: customerKeys.list(params),
    queryFn: () => listCustomers(params),
    ...(options ?? {}),
  });
}

export function useCustomer(
  id?: string | null,
  options?: UseQueryOptions<DbCustomer, Error>,
) {
  return useQuery<DbCustomer, Error>({
    queryKey: id ? customerKeys.detail(id) : ["customer", "empty"],
    queryFn: () => getCustomer(id!),
    enabled: !!id,
    ...options,
  });
}

export function useUpdateCustomer() {
  const qc = useQueryClient();
  return useMutation<
    DbCustomer,
    Error,
    { id: string; payload: UpdateCustomerInput }
  >({
    mutationFn: updateCustomer,
    onSuccess: (_data: DbCustomer, variables) => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
      qc.invalidateQueries({
        queryKey: customerKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteCustomer() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id: string) => deleteCustomer(id),
    onSuccess: (_data: void, id: string) => {
      qc.invalidateQueries({ queryKey: customerKeys.all });
      qc.removeQueries({ queryKey: customerKeys.detail(id) });
    },
  });
}

export default useCustomers;
