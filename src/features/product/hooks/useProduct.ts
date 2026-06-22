import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { PaginatedData } from "@/types/api.type";
import { DbProduct, ProductListQuery } from "@/types";
import { CreateProductInput, UpdateProductInput } from "@/validations";

const API_BASE = "/api/products";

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

const productKeys = {
  all: ["products"] as const,
  lists: () => [...productKeys.all, "list"] as const,
  list: (params?: ProductListParams) =>
    [...productKeys.lists(), params] as const,

  details: () => [...productKeys.all, "detail"] as const,
  detail: (id: string) => [...productKeys.details(), id] as const,
};

export type ProductListParams = ProductListQuery & {
  page?: number;
  limit?: number;
};

const serializeOrderBy = (orderBy: ProductListQuery["orderBy"]) => {
  const params = new URLSearchParams();
  if (!orderBy) return params;

  Object.entries(orderBy).forEach(([field, direction]) => {
    if (direction) params.set(`orderBy[${field}]`, direction);
  });

  return params;
};

export const listProducts = async (params?: ProductListParams) => {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.isActive) qs.set("isActive", String(params.isActive));

  if (params?.name) qs.set("name", params.name);
  if (params?.type) qs.set("type", params.type);
  const orderByParams = serializeOrderBy(params?.orderBy);
  orderByParams.forEach((value, key) => qs.set(key, value));

  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url, { method: "GET" });
  return handleResponse<PaginatedData<DbProduct>>(res);
};

export const getProduct = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "GET" });
  return handleResponse<DbProduct>(res);
};

export const updateProduct = async ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateProductInput;
}) => {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<DbProduct>(res);
};

export const deleteProduct = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  await handleResponse<null>(res);
};

export function useProducts(
  params?: ProductListParams,
  options?: UseQueryOptions<PaginatedData<DbProduct>, Error>,
) {
  return useQuery<PaginatedData<DbProduct>, Error>({
    queryKey: productKeys.list(params),
    queryFn: () => listProducts(params),
    ...(options ?? {}),
  });
}

export function useProduct(
  id?: string | null,
  options?: UseQueryOptions<DbProduct, Error>,
) {
  return useQuery<DbProduct, Error>({
    queryKey: id ? productKeys.detail(id) : ["product", "empty"],
    queryFn: () => getProduct(id!),
    enabled: !!id,
    ...options,
  });
}

export const createProduct = async (payload: CreateProductInput) => {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<DbProduct>(res);
};

export function useCreateProduct() {
  const qc = useQueryClient();
  return useMutation<DbProduct, Error, CreateProductInput>({
    mutationFn: createProduct,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: productKeys.all });
    },
  });
}

export function useUpdateProduct() {
  const qc = useQueryClient();
  return useMutation<
    DbProduct,
    Error,
    { id: string; payload: UpdateProductInput }
  >({
    mutationFn: updateProduct,
    onSuccess: (_data: DbProduct, variables) => {
      qc.invalidateQueries({ queryKey: productKeys.all });
      qc.invalidateQueries({
        queryKey: productKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteProduct() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id: string) => deleteProduct(id),
    onSuccess: (_data: void, id: string) => {
      qc.invalidateQueries({ queryKey: productKeys.all });
      qc.removeQueries({ queryKey: productKeys.detail(id) });
    },
  });
}

export default useProducts;
