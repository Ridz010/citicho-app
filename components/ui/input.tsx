import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/**
 * Text field in the CitiCho control style: 2 px border, paper fill, 44 px
 * tall for touch. Focus uses the global outline from globals.css, and an
 * invalid field also thickens its shadow so the state never relies on color.
 */
function Input({ className, type, ...props }: ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        "h-11 w-full min-w-0 rounded-sm border-2 border-input bg-surface px-3 text-base text-foreground transition-[border-color,box-shadow] selection:bg-primary selection:text-primary-foreground placeholder:text-muted-foreground hover:border-foreground disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        "focus-visible:border-foreground",
        "aria-invalid:border-overload aria-invalid:shadow-[3px_3px_0_var(--overload)]",
        className,
      )}
      {...props}
    />
  );
}

export { Input };
