export type LimitPagePagination = {
  limit?: number;
  page?: number;
};

export type TakeSkipPagination = {
  take?: number;
  skip?: number;
};

// export type PaginationParams = LimitPagePagination | TakeSkipPagination;

export const convertLimitPageToTakeSkip = (
  pagination?: LimitPagePagination,
): TakeSkipPagination => {
  if (!pagination) {
    return {};
  }

  //   if ("take" in pagination || "skip" in pagination) {
  //     return {
  //       take: pagination.take,
  //       skip: pagination.skip,
  //     };
  //   }

  const take =
    typeof pagination.limit === "number" &&
    Number.isFinite(pagination.limit) &&
    pagination.limit > 0
      ? Math.floor(pagination.limit)
      : undefined;

  const page =
    typeof pagination.page === "number" &&
    Number.isFinite(pagination.page) &&
    pagination.page > 0
      ? Math.floor(pagination.page)
      : undefined;

  return {
    take,
    skip: take && page ? take * (page - 1) : undefined,
  };
};
