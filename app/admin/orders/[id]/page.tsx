import { OrderDetailAdmin } from "@/features/order/components/order-detail-admin";

type AdminCustomerDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminOrderDetailPage({
  params,
}: AdminCustomerDetailPageProps) {
  const { id } = await params;

  return (
    <div className="p-6">
      <OrderDetailAdmin orderId={id} />
    </div>
  );
}
