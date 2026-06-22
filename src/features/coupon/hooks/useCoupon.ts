import {
  useQuery,
  useMutation,
  useQueryClient,
  type UseQueryOptions,
} from "@tanstack/react-query";
import type { PaginatedData } from "@/types/api.type";
import { CouponListQuery, DbCoupon } from "@/types";
import { CreateCouponInput, UpdateCouponInput } from "@/validations";

const API_BASE = "/api/coupons";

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

const couponKeys = {
  all: ["coupons"] as const,
  lists: () => [...couponKeys.all, "list"] as const,
  list: (params?: CouponListParams) => [...couponKeys.lists(), params] as const,

  details: () => [...couponKeys.all, "detail"] as const,
  detail: (id: string) => [...couponKeys.details(), id] as const,
};

export type CouponListParams = CouponListQuery & {
  page?: number;
  limit?: number;
};

const serializeOrderBy = (orderBy: CouponListQuery["orderBy"]) => {
  const params = new URLSearchParams();
  if (!orderBy) return params;

  Object.entries(orderBy).forEach(([field, direction]) => {
    if (direction) params.set(`orderBy[${field}]`, direction);
  });

  return params;
};

export const listCoupons = async (params?: CouponListParams) => {
  const qs = new URLSearchParams();
  if (params?.page) qs.set("page", String(params.page));
  if (params?.limit) qs.set("limit", String(params.limit));
  if (params?.isActive !== undefined)
    qs.set("isActive", String(params.isActive));
  if (params?.code) qs.set("code", params.code);
  if (params?.expireAt) qs.set("expireAt", params.expireAt.toISOString());

  const orderByParams = serializeOrderBy(params?.orderBy);
  orderByParams.forEach((value, key) => qs.set(key, value));

  const url = qs.toString() ? `${API_BASE}?${qs.toString()}` : API_BASE;
  const res = await fetch(url, { method: "GET" });
  return handleResponse<PaginatedData<DbCoupon>>(res);
};

export const getCoupon = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "GET" });
  return handleResponse<DbCoupon>(res);
};

export const updateCoupon = async ({
  id,
  payload,
}: {
  id: string;
  payload: UpdateCouponInput;
}) => {
  const res = await fetch(`${API_BASE}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<DbCoupon>(res);
};

export const deleteCoupon = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
  await handleResponse<null>(res);
};

export const validateCoupon = async (code: string) => {
  const res = await fetch(`${API_BASE}/validate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ code }),
  });

  return handleResponse<DbCoupon>(res);
};

export const useCouponApi = async (id: string) => {
  const res = await fetch(`${API_BASE}/${id}/use`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
  });

  return handleResponse<DbCoupon>(res);
};

export function useCoupons(
  params?: CouponListParams,
  options?: UseQueryOptions<PaginatedData<DbCoupon>, Error>,
) {
  return useQuery<PaginatedData<DbCoupon>, Error>({
    queryKey: couponKeys.list(params),
    queryFn: () => listCoupons(params),
    ...(options ?? {}),
  });
}

export function useCoupon(
  id?: string | null,
  options?: UseQueryOptions<DbCoupon, Error>,
) {
  return useQuery<DbCoupon, Error>({
    queryKey: id ? couponKeys.detail(id) : ["coupon", "empty"],
    queryFn: () => getCoupon(id!),
    enabled: !!id,
    ...options,
  });
}

export const createCoupon = async (payload: CreateCouponInput) => {
  const res = await fetch(API_BASE, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return handleResponse<DbCoupon>(res);
};

export function useCreateCoupon() {
  const qc = useQueryClient();
  return useMutation<DbCoupon, Error, CreateCouponInput>({
    mutationFn: createCoupon,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: couponKeys.all });
    },
  });
}

export function useUpdateCoupon() {
  const qc = useQueryClient();
  return useMutation<
    DbCoupon,
    Error,
    { id: string; payload: UpdateCouponInput }
  >({
    mutationFn: updateCoupon,
    onSuccess: (_data: DbCoupon, variables) => {
      qc.invalidateQueries({ queryKey: couponKeys.all });
      qc.invalidateQueries({
        queryKey: couponKeys.detail(variables.id),
      });
    },
  });
}

export function useDeleteCoupon() {
  const qc = useQueryClient();
  return useMutation<void, Error, string>({
    mutationFn: (id: string) => deleteCoupon(id),
    onSuccess: (_data: void, id: string) => {
      qc.invalidateQueries({ queryKey: couponKeys.all });
      qc.removeQueries({ queryKey: couponKeys.detail(id) });
    },
  });
}

export function useCouponValidation() {
  return useMutation({
    mutationKey: [...couponKeys.all, "validate"],
    mutationFn: (code: string) => validateCoupon(code),
  });
}

export function useUseCoupon() {
  const qc = useQueryClient();
  return useMutation<DbCoupon, Error, string>({
    mutationFn: useCouponApi,
    onSuccess: (updatedCoupon) => {
      qc.setQueryData(couponKeys.detail(updatedCoupon.id), updatedCoupon);
      qc.invalidateQueries({ queryKey: couponKeys.all });
    },
  });
}

export default useCoupons;
