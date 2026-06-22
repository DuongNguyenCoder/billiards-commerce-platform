import { AppError } from "@/server/http/app-error";
import { productRepository } from "@/server/repositories/product.repository";
import { PaginationQuery, ProductListQuery } from "@/types/query.type";
import { convertLimitPageToTakeSkip } from "@/lib/pagination";
import { buildPagination } from "@/server/utils/pagination";
import type {
  CreateProductInput,
  UpdateProductInput,
} from "@/validations/products.schema";

export const productService = {
  list: async ({
    filters,
    pagination,
  }: {
    filters?: ProductListQuery;
    pagination?: PaginationQuery;
  }) => {
    const limit = pagination?.limit ?? 10;
    const page = pagination?.page ?? 1;
    const { take, skip } = convertLimitPageToTakeSkip({ limit, page });

    const orderBy = filters?.orderBy
      ? Object.entries(filters.orderBy).map(([key, direction]) => ({
          [key]: direction,
        }))
      : [{ createdAt: "desc" as const }];

    const [items, total] = await Promise.all([
      productRepository.findMany(
        {
          ...filters,
          orderBy,
        },
        { take, skip },
      ),
      productRepository.count(filters),
    ]);

    return {
      items,
      pagination: buildPagination(total, take, skip),
    };
  },

  getById: async (id: string) => {
    const product = await productRepository.findById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return product;
  },

  create: async (data: CreateProductInput) => {
    return productRepository.create(data);
  },

  update: async (id: string, data: UpdateProductInput) => {
    const product = await productRepository.findById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return productRepository.update(id, data);
  },

  delete: async (id: string) => {
    const product = await productRepository.findById(id);

    if (!product) {
      throw new AppError("Product not found", 404);
    }

    return productRepository.delete(id);
  },
};
