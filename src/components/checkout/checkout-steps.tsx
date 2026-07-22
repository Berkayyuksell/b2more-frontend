"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = [
  { path: "/checkout/cart-list", label: "Sepet" },
  { path: "/checkout/checkout", label: "Ödeme" },
  { path: "/checkout/payment", label: "Onay" },
];

export function CheckoutSteps() {
  const pathname = usePathname();
  const currentIndex = steps.findIndex((s) => s.path === pathname);

  return (
    <ul className="mx-auto my-10 flex max-w-lg items-center justify-center px-4">
      {steps.map((step, index) => {
        const isCompleted = index < currentIndex;
        const isCurrent = index === currentIndex;
        return (
          <li
            key={step.path}
            className={cn(
              "relative flex w-full items-center",
              index < steps.length - 1 &&
                "after:absolute after:left-1/2 after:top-[15px] after:h-0.5 after:w-full after:content-['']",
              isCompleted ? "after:bg-success" : "after:bg-border"
            )}
          >
            <Link href={step.path} className="relative z-10 flex flex-col items-center gap-3">
              <span
                className={cn(
                  "flex h-[30px] w-[30px] items-center justify-center rounded-full text-sm",
                  isCompleted && "bg-success text-white",
                  isCurrent && !isCompleted && "border-4 border-success bg-white",
                  !isCompleted && !isCurrent && "border-4 border-border bg-border"
                )}
              >
                {isCompleted && <Check className="h-4 w-4" />}
              </span>
              <small
                className={cn(
                  "absolute -bottom-7 whitespace-nowrap text-xs font-medium capitalize",
                  isCompleted || isCurrent ? "text-success" : "text-muted"
                )}
              >
                {step.label}
              </small>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
