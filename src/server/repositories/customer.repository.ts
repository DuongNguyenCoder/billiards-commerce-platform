import { prisma } from "@/server/prisma";
import type { Prisma } from "@/../prisma/generated/prisma";
import type {
  CreateCustomerInput,
  UpdateCustomerInput,
} from "@/validations/customers.schema";

const customerSelect = {
  id: true,
  fullName: true,
  phone: true,
  email: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const customerRepository = {
  findById: (id: string) =>
    prisma.customer.findUnique({
      where: { id },
      select: customerSelect,
    }),

  findByPhone: (phone: string) =>
    prisma.customer.findUnique({
      where: { phone },
      select: customerSelect,
    }),

  findByEmail: (email: string) =>
    prisma.customer.findUnique({
      where: { email },
      select: customerSelect,
    }),

  findMany: (
    filters?: {
      fullName?: string;
      phone?: string;
      email?: string;
      orderBy?: Prisma.CustomerOrderByWithRelationInput[];
    },
    pagination?: { take?: number; skip?: number },
  ) =>
    prisma.customer.findMany({
      where: {
        fullName: filters?.fullName
          ? { contains: filters.fullName, mode: "insensitive" }
          : undefined,
        phone: filters?.phone ? { contains: filters.phone } : undefined,
        email: filters?.email
          ? { contains: filters.email, mode: "insensitive" }
          : undefined,
      },
      orderBy: filters?.orderBy ?? [{ createdAt: "desc" }],
      take: pagination?.take,
      skip: pagination?.skip,
      select: customerSelect,
    }),

  create: (data: CreateCustomerInput) =>
    prisma.customer.create({
      data,
      select: customerSelect,
    }),

  update: (id: string, data: UpdateCustomerInput) =>
    prisma.customer.update({
      where: { id },
      data,
      select: customerSelect,
    }),

  delete: (id: string) =>
    prisma.customer.delete({
      where: { id },
      select: customerSelect,
    }),

  count: (where?: { fullName?: string; phone?: string; email?: string }) =>
    prisma.customer.count({
      where: {
        fullName: where?.fullName
          ? { contains: where.fullName, mode: "insensitive" }
          : undefined,
        phone: where?.phone ? { contains: where.phone } : undefined,
        email: where?.email
          ? { contains: where.email, mode: "insensitive" }
          : undefined,
      },
    }),
};
