"use client";
import { ShieldCheck } from "lucide-react";
import Image from "next/image";
import { ReactTyped } from "react-typed";

export function Header() {
  return (
    <header className="w-full max-w-7xl mx-auto px-4 pt-20 pb-6">
      {/* BRAND */}
      <div className="flex flex-col items-center text-center gap-2.5">
        <div className="flex items-center gap-2">
          {/* Logo placeholder */}
          <div className="relative h-12 w-12 md:h-18 md:w-18 overflow-hidden rounded-full bg-primary/10 flex items-center justify-center">
            <Image
              src="/logo.png"
              alt="Logo Đình Khoa Billard"
              fill
              priority
              className="object-cover transition-transform"
            />
          </div>

          <h1 className="text-lg lg:text-[26px] font-semibold text-amber-100">
            Đình Khoa Billiards
          </h1>
        </div>
        <p className="text-xs uppercase tracking-[0.18em] text-muted-foreground">
          <span className="font-semibold shine-silver text-[16px] lg:text-[20px]">
            CAM KẾT BẢO HÀNH{" "}
          </span>
          <br />
          <span className="shine-cyan text-[14px] lg:text-[18px]">
            <ReactTyped
              strings={[
                "ngọn carbon custom",
                "về cong vênh ngọn",
                "về phip - về ren",
                "Free thay tẩy lần đầu",
              ]}
              typeSpeed={45}
              backSpeed={28}
              backDelay={1800}
              loop
              smartBackspace
            />
          </span>
        </p>
      </div>

      {/* BENEFITS */}
      <div className="mt-4 grid grid-cols-1 xs:grid-cols-3 gap-2.5 lg:gap-5">
        <BenefitItem
          icon={<ShieldCheck className="size-4 md:size-6" />}
          text="Bảo hành trọn đơi về vấn đề cong vênh ngọn"
        />
        <BenefitItem
          icon={<ShieldCheck className="size-4 md:size-6" />}
          text="Bảo hành trọn đời về phip - về ren"
        />
        <BenefitItem
          icon={<ShieldCheck className="size-4 md:size-6" />}
          text="Free thay tẩy lần đầu với tẩy cá nhân"
        />
      </div>
    </header>
  );
}

function BenefitItem({ icon, text }: { icon: React.ReactNode; text: string }) {
  return (
    <div className="flex items-center pl-2 justify-start xs:justify-center gap-1 rounded-xl border border-[var(--border)] bg-white/70 backdrop-blur-sm py-2">
      <div className="text-[#356cae]">{icon}</div>
      <span className="text-[12px] md:text-[14px] text-muted-foreground">
        {text}
      </span>
    </div>
  );
}
