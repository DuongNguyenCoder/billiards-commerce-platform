"use client";

import { useEffect, useState } from "react";
import { PhoneCall, Siren } from "lucide-react";
import Image from "next/image";

const ACTIONS = [
  // {
  //   id: "messenger",
  //   label: "Messenger",
  //   href: "https://m.me/1176036212252711",
  //   icon: "/icons/messenger.png",
  //   // className: "bg-[#1877F2] hover:bg-[#1666D9]",
  // },
  {
    id: "zalo",
    label: "Zalo",
    href: "https://zalo.me/0922985555",
    icon: "/icons/zalo.png",
    // className: "bg-[#2563EB] hover:bg-[#1D4ED8]",
  },
];

export default function FloatingSidebar() {
  // const [visible, setVisible] = useState(false);

  // useEffect(() => {
  //   const handleScroll = () => {
  //     setVisible(window.scrollY > 120);
  //   };

  //   handleScroll();

  //   window.addEventListener("scroll", handleScroll, { passive: true });

  //   return () => window.removeEventListener("scroll", handleScroll);
  // }, []);

  return (
    <div
      className={`
        fixed
        right-4
        top-1/2
        z-[9997]
        border border-red-100/30 p-2 rounded-4xl bg-sky-100/25
        flex flex-col gap-2.5

        transition-all duration-500

        
      `}
    >
      {/* SOS */}
      <SidebarButton
        label="Hotline ANT Tutor"
        className="
          bg-[#B71C1C]
          hover:bg-[#9F1717]
          relative
        "
        href="tel:0922985555"
        pulse
      >
        <PhoneCall size={18} />
      </SidebarButton>

      {/* Facebook + Zalo */}
      {ACTIONS.map((item) => {
        const Icon = item.icon;

        return (
          <SidebarButton
            key={item.id}
            label={item.label}
            href={item.href}
            // className={item.className}
          >
            <Image
              src={Icon}
              alt={item.label}
              fill
              className="object-contain object-center"
            />
            {/* </div> */}
          </SidebarButton>
        );
      })}
    </div>
  );
}

interface SidebarButton {
  children: React.ReactNode;
  label?: string;
  href?: string;
  onClick?: () => void;
  className?: string;
  pulse?: boolean;
}

function SidebarButton({
  children,
  label,
  href,
  onClick,
  className,
  pulse = false,
}: SidebarButton) {
  const content = (
    <button
      onClick={onClick}
      className={`
        group
        relative

        w-11 h-11 sm:w-12 sm:h-12
        rounded-full

        flex items-center justify-center

        text-white
        shadow-[0_8px_24px_rgba(0,0,0,0.18)]

        transition-all duration-300
        hover:scale-110

        ${className}
      `}
    >
      {/* pulse SOS */}
      {pulse && (
        <span
          className="
            absolute inset-0
            rounded-full
            bg-[#B71C1C]/30
            animate-ping
          "
        />
      )}

      <span className="relative w-full h-full flex items-center justify-center overflow-hidden z-10">
        {children}
      </span>

      {/* tooltip desktop */}
      <div
        className="
          hidden md:block

          absolute
          right-[calc(100%+12px)]
          top-1/2
          -translate-y-1/2

          whitespace-nowrap

          rounded-xl
          bg-[#1A1A1A]
          px-3 py-2

          text-[12px]
          font-semibold
          text-white

          opacity-0
          pointer-events-none

          translate-x-2

          transition-all duration-200

          group-hover:opacity-100
          group-hover:translate-x-0
        "
      >
        {label}
      </div>
    </button>
  );

  if (href) {
    return (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {content}
      </a>
    );
  }

  return content;
}
