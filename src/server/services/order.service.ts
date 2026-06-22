import { AppError } from "@/server/http/app-error";
import { orderRepository } from "@/server/repositories/order.repository";
import { customerRepository } from "@/server/repositories/customer.repository";
import { PaginationQuery, OrderListQuery } from "@/types/query.type";
import { convertLimitPageToTakeSkip } from "@/lib/pagination";
import { buildPagination } from "@/server/utils/pagination";
import type {
  CreateOrderInput,
  UpdateOrderInput,
} from "@/validations/orders.schema";
import { orderItemRepository } from "@/server/repositories/order-item.repository";
import { productRepository } from "@/server/repositories/product.repository";
import { ResolvedOrderItem } from "@/types";
import { prisma } from "@/server/prisma";

export const orderService = {
  list: async ({
    filters,
    pagination,
  }: {
    filters?: OrderListQuery;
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
      orderRepository.findMany({ ...filters, orderBy }, { take, skip }),
      orderRepository.count(filters),
    ]);

    return { items, pagination: buildPagination(total, take, skip) };
  },

  getById: async (id: string) => {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new AppError("Order not found", 404);
    }
    return order;
  },

  create: async (data: CreateOrderInput) => {
    if (data.customerId) {
      const customer = await customerRepository.findById(data.customerId);
      if (!customer) {
        throw new AppError("Customer not found", 404);
      }
    }

    const resolvedItems: ResolvedOrderItem[] = await Promise.all(
      data.items.map(async (item) => {
        const product = await productRepository.findById(item.productId);

        if (!product) {
          throw new AppError("Product not found", 404);
        }

        return {
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.quantity * item.unitPrice,
        };
      }),
    );

    const { items, ...orderData } = data;

    const order = await orderRepository.create(orderData);

    await orderItemRepository.createMany(order.id, resolvedItems);

    return order;
  },

  createWithCustomerFromSubmission: async (data: CreateOrderInput) => {
    const existingCustomer = await customerRepository.findByPhone(data.phone);

    const customer =
      existingCustomer ??
      (await customerRepository.create({
        fullName: data.fullName,
        phone: data.phone,
        email: data.email,
      }));

    const resolvedItems: ResolvedOrderItem[] = await Promise.all(
      data.items.map(async (item) => {
        const product = await productRepository.findById(item.productId);

        if (!product) {
          throw new AppError("Product not found", 404);
        }

        return {
          productId: product.id,
          productName: product.name,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          totalPrice: item.quantity * item.unitPrice,
        };
      }),
    );

    const { items, couponId, ...orderData } = data;
    const result = await prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          ...orderData,
          customerId: customer.id,
        },
      });

      await tx.orderItem.createMany({
        data: resolvedItems.map((item) => ({
          ...item,
          orderId: order.id,
        })),
      });

      if (couponId) {
        await tx.coupon.update({
          where: { id: couponId },
          data: {
            usedCount: { increment: 1 },
          },
        });
      }

      return order;
    });

    return result;
  },

  update: async (id: string, data: UpdateOrderInput) => {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new AppError("Order not found", 404);
    }

    if (data.customerId && data.customerId !== order.customerId) {
      const customer = await customerRepository.findById(data.customerId);
      if (!customer) {
        throw new AppError("Customer not found", 404);
      }
    }

    const { items, ...orderData } = data;

    const updatedOrder = await orderRepository.update(id, orderData);

    return updatedOrder;
  },

  delete: async (id: string) => {
    const order = await orderRepository.findById(id);
    if (!order) {
      throw new AppError("Order not found", 404);
    }
    return orderRepository.delete(id);
  },
};
