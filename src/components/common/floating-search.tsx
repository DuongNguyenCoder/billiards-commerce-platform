// FloatingSearch.tsx
"use client";

import { Search, X } from "lucide-react";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import Image from "next/image";

type Props = {
  value: string;
  onChange: (v: string) => void;
  open: boolean;
  setOpen: (v: boolean) => void;
};

export function FloatingSearch({ value, onChange, open, setOpen }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const fn = (e: MouseEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", fn);
    return () => document.removeEventListener("mousedown", fn);
  }, [open, setOpen]);

  return (
    <>
      {/* BACKDROP — chỉ khi open */}
      <div
        onClick={() => setOpen(false)}
        className={cn(
          "fixed inset-0 z-40 transition-all duration-300",
          open
            ? "pointer-events-auto bg-[#16212b]/30 backdrop-blur-[2px]"
            : "pointer-events-none bg-transparent",
        )}
      />

      {/* PILL CONTAINER — centered */}
      <div
        ref={wrapRef}
        className={cn(
          "fixed left-1/2 top-3 z-50 -translate-x-1/2 transition-[width] duration-380 ease-[cubic-bezier(.4,0,.2,1)]",
          open ? "w-[calc(100%-28px)]" : "w-48",
        )}
      >
        <div
          onClick={() => !open && setOpen(true)}
          className={cn(
            // blur + semi-transparent luôn hiện diện
            "flex h-11 w-full cursor-pointer items-center overflow-hidden",
            "border border-[#2d5979]/20 bg-white/60 backdrop-blur-[18px] [-webkit-backdrop-filter:blur(18px)]",
            "shadow-[0_2px_12px_rgba(45,89,121,0.10)]",
            "transition-[border-radius,background,border-color,box-shadow] duration-[360ms] ease-[cubic-bezier(.4,0,.2,1)]",
            open
              ? "cursor-default rounded-2xl border-[#2d5979]/25 bg-white/72 shadow-[0_4px_20px_rgba(45,89,121,0.13)]"
              : "rounded-full",
          )}
        >
          {/* LOGO */}
          <div className=" relative ml-2 flex h-7.5 w-7.5 shrink-0 items-center justify-center rounded-full overflow-hidden">
            <Image
              src="/logo.png"
              alt="logo-floating-search"
              fill
              className="object-cover transition-transform"
            />
          </div>

          {/* SEPARATOR */}
          <div
            className={cn(
              "mx-2.5 h-4 w-px shrink-0 bg-[#2d5979]/20 transition-opacity duration-200",
              open && "opacity-0",
            )}
          />

          {/* SEARCH ICON */}
          <Search
            size={16}
            className={cn(
              "shrink-0 text-[#2d5979]/70 transition-[margin] duration-300",
              open ? "ml-2" : "-ml-1",
            )}
          />

          {/* INPUT */}
          <div
            className={cn(
              "min-w-0 flex-1 pl-2 transition-all duration-200",
              open
                ? "translate-x-0 opacity-100 delay-[110ms]"
                : "pointer-events-none -translate-x-2 opacity-0",
            )}
          >
            <input
              ref={inputRef}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="Tìm gậy, ngọn, chuôi..."
              className="w-full bg-transparent pl-1.5 text-[14px] text-[#16212b] outline-none placeholder:text-[#475569]/80"
            />
          </div>

          {/* COLLAPSED LABEL */}
          {!value && (
            <span
              className={cn(
                "shrink-0 pr-4 text-[13px] text-[#2d5979]/80 transition-opacity duration-150",
                open && "hidden",
              )}
            >
              Tìm kiếm
            </span>
          )}

          {value && !open && (
            <span className="min-w-0 flex-1 truncate pr-3 pl-1.5 text-[13px] font-medium text-[#2d5979]">
              {value}
            </span>
          )}

          {/* CLOSE */}
          <button
            type="button"
            aria-label="Đóng"
            onClick={(e) => {
              e.stopPropagation();
              setOpen(false);
            }}
            className={cn(
              "mr-1.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-[#475569]/70 transition-opacity duration-200 hover:text-[#16212b]",
              open ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          >
            <X size={15} />
          </button>
        </div>
      </div>
    </>
  );
}
