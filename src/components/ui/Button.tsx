import type { ButtonHTMLAttributes, ReactNode } from "react";
import {
  destructiveButtonClass,
  primaryButtonClass,
  secondaryButtonClass,
} from "@/src/components/expenses/dashboard-ui";

type Variant = "primary" | "secondary" | "destructive";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  children: ReactNode;
  variant?: Variant;
};

const variantClass: Record<Variant, string> = {
  primary: primaryButtonClass,
  secondary: secondaryButtonClass,
  destructive: destructiveButtonClass,
};

export function Button({
  children,
  variant = "primary",
  className = "",
  type = "button",
  ...rest
}: Props) {
  return (
    <button
      type={type}
      className={`${variantClass[variant]} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}
