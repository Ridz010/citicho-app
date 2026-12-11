"use client";

import type { CSSProperties } from "react";
import {
  PiCheckCircleBold,
  PiCircleNotchBold,
  PiInfoBold,
  PiWarningBold,
  PiXCircleBold,
} from "react-icons/pi";
import { Toaster as Sonner, type ToasterProps } from "sonner";
import { useTheme } from "@/lib/preferences";

/**
 * Toasts styled as small paper slips: 2 px ink border and a solid shadow,
 * matching the sticky notes on the landing page.
 */
function Toaster(props: ToasterProps) {
  const theme = useTheme();

  return (
    <Sonner
      theme={theme}
      className="toaster group"
      icons={{
        success: <PiCheckCircleBold aria-hidden className="size-4" />,
        info: <PiInfoBold aria-hidden className="size-4" />,
        warning: <PiWarningBold aria-hidden className="size-4" />,
        error: <PiXCircleBold aria-hidden className="size-4" />,
        loading: (
          <PiCircleNotchBold aria-hidden className="size-4 animate-spin" />
        ),
      }}
      toastOptions={{
        classNames: {
          toast:
            "!rounded-md !border-2 !border-foreground !shadow-[3px_3px_0_var(--foreground)] !font-sans",
          title: "!font-bold",
        },
      }}
      style={
        {
          "--normal-bg": "var(--paper)",
          "--normal-text": "var(--foreground)",
          "--normal-border": "var(--foreground)",
          "--border-radius": "var(--radius-md)",
        } as CSSProperties
      }
      {...props}
    />
  );
}

export { Toaster };
