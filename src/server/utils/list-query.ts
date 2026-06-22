import type { OrderBy, OrderByField, OrderDirection } from "@/types/query.type";

const orderDirections = new Set<OrderDirection>(["asc", "desc"]);

export const parsePaginationParams = (searchParams: URLSearchParams) => {
  const page = searchParams.get("page");
  const limit = searchParams.get("limit");

  return {
    page: page ? parseInt(page, 10) : undefined,
    limit: limit ? parseInt(limit, 10) : undefined,
  };
};

export const getSearchValue = (searchParams: URLSearchParams, key: string) => {
  const value = searchParams.get(key)?.trim();
  return value ? value : undefined;
};

export const parseOrderByParams = (
  searchParams: URLSearchParams,
  allowedFields: OrderByField[],
): OrderBy | undefined => {
  const orderBy: OrderBy = {};
  const allowed = new Set<OrderByField>(allowedFields);

  searchParams.forEach((value, key) => {
    const match = /^orderBy\[(.+)\]$/.exec(key);
    if (!match) return;

    const field = match[1] as OrderByField;
    const direction = value as OrderDirection;
    if (allowed.has(field) && orderDirections.has(direction)) {
      orderBy[field] = direction;
    }
  });

  return Object.keys(orderBy).length ? orderBy : undefined;
};
