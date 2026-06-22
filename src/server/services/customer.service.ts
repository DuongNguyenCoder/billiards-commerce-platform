import { AppError } from "@/server/http/app-error";
import { customerRepository } from "@/server/repositories/customer.repository";
import { PaginationQuery, CustomerListQuery } from "@/types/query.type";
import { convertLimitPageToTakeSkip } from "@/lib/pagination";
import { buildPagination } from "@/server/utils/pagination";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "@/validations/customers.schema";

export const customerService = {
  list: async ({
    filters,
    pagination,
  }: {
    filters?: CustomerListQuery;
    pagination?: PaginationQuery;
  } = {}) => {
    const limit = pagination?.limit ?? 10;
    const page = pagination?.page ?? 1;
    const { take, skip } = convertLimitPageToTakeSkip({ limit, page });

    const orderBy = filters?.orderBy
      ? Object.entries(filters.orderBy).map(([key, direction]) => ({
          [key]: direction,
        }))
      : [{ createdAt: "desc" as const }];

    const [items, total] = await Promise.all([
      customerRepository.findMany({ ...filters, orderBy }, { take, skip }),
      customerRepository.count(filters),
    ]);

    return { items, pagination: buildPagination(total, take, skip) };
  },

  getById: async (id: string) => {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw new AppError("Customer not found", 404);
    }
    return customer;
  },

  create: async (data: CreateCustomerInput) => {
    const existingPhone = await customerRepository.findByPhone(data.phone);
    if (existingPhone) {
      throw new AppError("Phone already exists", 409);
    }

    if (data.email) {
      const existingEmail = await customerRepository.findByEmail(data.email);
      if (existingEmail) {
        throw new AppError("Email already exists", 409);
      }
    }

    return customerRepository.create(data);
  },

  update: async (id: string, data: UpdateCustomerInput) => {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw new AppError("Customer not found", 404);
    }

    if (data.phone && data.phone !== customer.phone) {
      const existingPhone = await customerRepository.findByPhone(data.phone);
      if (existingPhone && existingPhone.id !== id) {
        throw new AppError("Phone already exists", 409);
      }
    }

    if (data.email && data.email !== customer.email) {
      const existingEmail = await customerRepository.findByEmail(data.email);
      if (existingEmail && existingEmail.id !== id) {
        throw new AppError("Email already exists", 409);
      }
    }

    return customerRepository.update(id, data);
  },

  delete: async (id: string) => {
    const customer = await customerRepository.findById(id);
    if (!customer) {
      throw new AppError("Customer not found", 404);
    }
    return customerRepository.delete(id);
  },
};
