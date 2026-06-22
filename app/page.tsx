import { Header } from "@/components/layout/header/header";
import OrderSection from "@/features/order/components/order-section";

export const revalidate = 600;

export default function Home() {
  return (
    <div className="relative min-h-screen flex flex-col items-center font-sans overflow-hidden">
      {/* BACKGROUND */}

      <div className="absolute inset-0 -z-10">
        <div
          className="hidden md:block absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/bg-desktop.jpg')" }}
        />

        <div
          className="block md:hidden absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: "url('/bg-mobile.jpg')" }}
        />

        <div className="absolute inset-0 bg-linear-to-b from-[#0f172acc] via-[#0f172a55] to-[#304357]" />
      </div>

      {/* CONTENT */}
      <Header />

      <main className="flex w-full max-w-7xl mx-auto flex-col items-center justify-start">
        <OrderSection />
      </main>
    </div>
  );
}
