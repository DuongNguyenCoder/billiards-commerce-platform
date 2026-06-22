"use server";

import { orderService } from "@/server/services/order.service";
import { CreateOrderInput } from "@/validations";

export async function createOrderAction(data: CreateOrderInput) {
  return orderService.createWithCustomerFromSubmission(data);
}
