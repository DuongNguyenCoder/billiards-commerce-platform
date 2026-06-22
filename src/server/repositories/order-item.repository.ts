import { prisma } from "@/server/prisma";
import type { Prisma } from "@/../prisma/generated/prisma";
import { UpdateOrderItemInput } from "@/validations";
import { ResolvedOrderItem } from "@/types";

const publicOrderItemSelect = {
  id: true,
  orderId: true,
  productId: true,
  productName: true,
  totalPrice: true,
  createdAt: true,
} as const;

export const orderItemRepository = {
  findById: (id: string) =>
    prisma.orderItem.findUnique({
      where: { id },
      select: publicOrderItemSelect,
    }),

  findMany: (
    filters?: {
      orderId?: string;
      productId?: string;
      orderBy?: Prisma.OrderItemOrderByWithRelationInput[];
    },
    pagination?: { take?: number; skip?: number },
  ) =>
    prisma.orderItem.findMany({
      where: {
        orderId: filters?.orderId,
        productId: filters?.productId,
      },
      orderBy: filters?.orderBy ?? [{ createdAt: "desc" }],
      take: pagination?.take,
      skip: pagination?.skip,
      select: publicOrderItemSelect,
    }),

  create: (orderId: string, data: ResolvedOrderItem) =>
    prisma.orderItem.create({
      data: {
        orderId,
        productId: data.productId,
        productName: data.productName,
        quantity: data.quantity,
        unitPrice: data.unitPrice,
        totalPrice: data.totalPrice,
      },
      select: publicOrderItemSelect,
    }),

  createMany: (orderId: string, data: ResolvedOrderItem[]) =>
    prisma.orderItem.createMany({
      data: data.map((item) => ({
        orderId,
        productId: item.productId,
        productName: item.productName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        totalPrice: item.totalPrice,
      })),
    }),

  update: (id: string, data: UpdateOrderItemInput) =>
    prisma.orderItem.update({
      where: { id },
      data,
      select: publicOrderItemSelect,
    }),

  delete: (id: string) =>
    prisma.orderItem.delete({
      where: { id },
      select: publicOrderItemSelect,
    }),

  deleteManyByOrderId: (orderId: string) =>
    prisma.orderItem.deleteMany({
      where: { orderId },
    }),

  count: (where?: { orderId?: string; productId?: string }) =>
    prisma.orderItem.count({
      where: {
        orderId: where?.orderId,
        productId: where?.productId,
      },
    }),
};
