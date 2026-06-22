import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { PaginatedData } from "@/types/api.type";
import type { DbOrderWithCustomer } from "@/types/database";
import type { UpdateOrderInput } from "@/validations/orders.schema";
import type { OrderListQuery } from "@/types/query.type";

const API_BASE = "/api/orders";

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

const orderKeys = {
  all: ["orders"] as const,
  lists: () => [...orderKeys.all, "list"] as const,
  list: (params?: OrderListParams) => [...orderKeys.lists(), params] as const,

  details: () => [...orderKeys.all, "detail"] as const,
  detail: (id: string) => [...orderKeys.details(), id] as const,
};

export type OrderListParams = OrderListQuery & {
  page?: number;
  limit?: number;
};

const serializeOrderBy = (orderBy: OrderListQuery["orderBy"]) => {
  const params = new URLSearchParams();
  if (!orderBy) return params;
  Object.entries(orderBy).forEach(([field, direction]) => {
    if (direction) params.set(`orderBy[${field}]`, direction);
  });
  return params;
};

export const listOrders = async (params?: OrderListParams) => {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.customerId) qs.set("customerId", params.customerId);
  if (params?.fullName) qs.set("fullName", params.fullName);
  if (params?.phone) qs.set("phone", params.phone);
  if (params?.email) qs.set("email", params.email);
  if (params?.status) qs.set("status", params.status);
  if (params?.item) qs.set("item", params.item);
  const orderByParams = serializeOrderBy(params?.orderBy);
  orderByParams.forEach((value, key) => qs.set(key, value));

  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url, { method: "GET" });
  return handleResponse<PaginatedData<DbOrderWithCustomer>>(res);
};

export const getOrder = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "GET" });
  return handleResponse<DbOrderWithCustomer>(res);
};

export const updateOrder = async ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateOrderInput;
}) => {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<DbOrderWithCustomer>(res);
};

export const deleteOrder = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  await handleResponse<null>(res);
};

export function useOrders(
  params?: OrderListParams,
  options?: UseQueryOptions<PaginatedData<DbOrderWithCustomer>, Error>,
) {
  return useQuery<PaginatedData<DbOrderWithCustomer>, Error>({
    queryKey: orderKeys.list(params),
    queryFn: () => listOrders(params),
    ...(options ?? {}),
  });
}

export function useOrder(
  id?: string | null,
  options?: UseQueryOptions<DbOrderWithCustomer, Error>,
) {
  return useQuery<DbOrderWithCustomer, Error>({
    queryKey: id ? orderKeys.detail(id) : ["order", "empty"],
    queryFn: () => getOrder(id!),
    enabled: !!id,
    ...options,
  });
}

export function useUpdateOrder() {
  const qc = useQueryClient();
  return useMutation<
    DbOrderWithCustomer,
    Error,
    { id: string; payload: UpdateOrderInput }
  >({
    mutationFn: updateOrder,
    onSuccess: (_data: DbOrderWithCustomer, variables) => {
      qc.invalidateQueries({ queryKey: orderKeys.all });
      qc.invalidateQueries({
        queryKey: orderKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteOrder() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id: string) => deleteOrder(id),
    onSuccess: (_data: void, id: string) => {
      qc.invalidateQueries({ queryKey: orderKeys.all });
      qc.removeQueries({ queryKey: orderKeys.detail(id) });
    },
  });
}

export default useOrders;
