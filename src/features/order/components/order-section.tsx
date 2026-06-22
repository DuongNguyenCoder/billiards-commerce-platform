"use client";
import { OrderCreateForm } from "@/components/form/form-create-order";
import { useProducts } from "@/features/product";

export default function OrderSection() {
  const productsQuery = useProducts();
  const products = productsQuery.data?.items ?? [];

  return <OrderCreateForm products={products} />;
}
