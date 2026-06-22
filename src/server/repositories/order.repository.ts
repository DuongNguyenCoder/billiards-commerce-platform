import { prisma } from "@/server/prisma";
import type { Prisma } from "@/../prisma/generated/prisma";
import type {
  CreateOrderInput,
  CreateOrderPersistenceInput,
  UpdateOrderInput,
} from "@/validations";

const orderSelect = {
  id: true,
  customerId: true,
  couponId: true,
  fullName: true,
  phone: true,
  email: true,
  address: true,
  note: true,
  bill: true,
  totalAmount: true,
  discount: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} as const;

const orderDetail = {
  id: true,
  customerId: true,
  couponId: true,
  fullName: true,
  phone: true,
  email: true,
  address: true,
  note: true,
  bill: true,
  totalAmount: true,
  discount: true,
  items: true,
  status: true,
  createdAt: true,
  updatedAt: true,
} as const;

export const orderRepository = {
  findById: (id: string) =>
    prisma.order.findUnique({
      where: { id },
      select: orderDetail,
    }),

  findMany: (
    filters?: {
      customerId?: string;
      fullName?: string;
      phone?: string;
      email?: string;
      status?: "PENDING" | "PROCESSED";
      item?: string;
      orderBy?: Prisma.OrderOrderByWithRelationInput[];
    },
    pagination?: { take?: number; skip?: number },
  ) =>
    prisma.order.findMany({
      where: {
        customerId: filters?.customerId,
        fullName: filters?.fullName
          ? { contains: filters.fullName, mode: "insensitive" }
          : undefined,
        phone: filters?.phone,
        email: filters?.email,
        status: filters?.status,
      },
      orderBy: filters?.orderBy ?? [{ createdAt: "desc" }],
      take: pagination?.take,
      skip: pagination?.skip,
      select: orderSelect,
    }),

  create: (data: CreateOrderPersistenceInput) =>
    prisma.order.create({
      data,
      select: orderSelect,
    }),

  update: (id: string, { items, ...data }: UpdateOrderInput) =>
    prisma.order.update({
      where: { id },
      data,
      select: orderSelect,
    }),

  delete: (id: string) =>
    prisma.order.delete({
      where: { id },
      select: orderSelect,
    }),

  count: (where?: {
    customerId?: string;
    fullName?: string;
    phone?: string;
    email?: string;
    status?: "PENDING" | "PROCESSED";
    item?: string;
  }) =>
    prisma.order.count({
      where: {
        customerId: where?.customerId,
        fullName: where?.fullName
          ? { contains: where.fullName, mode: "insensitive" }
          : undefined,
        phone: where?.phone,
        email: where?.email,
        status: where?.status,
      },
    }),
};
