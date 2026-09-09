import * as React from "react"
import { cn } from "../../lib/utils"

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "secondary" | "outline" | "success" | "warning" | "danger"
}

function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <div
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
        {
          "border-transparent bg-medical-100 text-medical-900": variant === "default",
          "border-transparent bg-slate-100 text-slate-900": variant === "secondary",
          "text-slate-950": variant === "outline",
          "border-transparent bg-success-50 text-success-700": variant === "success",
          "border-transparent bg-warning-50 text-warning-700": variant === "warning",
          "border-transparent bg-danger-50 text-danger-700": variant === "danger",
        },
        className
      )}
      {...props}
    />
  )
}

export { Badge }
