import { CustomerDetailAdmin } from "@/features/customer/components/customer-detail-admin";

type AdminCustomerDetailPageProps = {
  params: Promise<{ id: string }>;
};

export default async function AdminCustomerDetailPage({
  params,
}: AdminCustomerDetailPageProps) {
  const { id } = await params;

  console.log("ID CUSTOMER => ", id);

  return (
    <div className="space-y-6 p-6">
      <CustomerDetailAdmin customerId={id} />
    </div>
  );
}
