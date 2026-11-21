"use client"

import { useTheme } from "next-themes"
import { Toaster as Sonner, type ToasterProps } from "sonner"
import { CircleCheckIcon, InfoIcon, TriangleAlertIcon, OctagonXIcon, Loader2Icon } from "lucide-react"
import { useMediaQuery } from "@/hooks/useMediaQuery"

const Toaster = ({
  position,
  closeButton = true,
  visibleToasts = 3,
  duration = 3500,
  gap = 10,
  toastOptions,
  style,
  ...props
}: ToasterProps) => {
  const { theme = "system" } = useTheme()
  const isMobile = useMediaQuery("(max-width: 639px)", false)

  return (
    <Sonner
      theme={theme as ToasterProps["theme"]}
      position={position ?? (isMobile ? "top-center" : "top-right")}
      closeButton={closeButton}
      visibleToasts={visibleToasts}
      duration={duration}
      gap={gap}
      offset={{ top: 16, right: 16 }}
      mobileOffset={{ top: 12, left: 12, right: 12 }}
      swipeDirections={isMobile ? ["top", "right", "left"] : ["right", "top"]}
      className="toaster group"
      icons={{
        success: <CircleCheckIcon className="size-4 shrink-0" />,
        info: <InfoIcon className="size-4 shrink-0" />,
        warning: <TriangleAlertIcon className="size-4 shrink-0" />,
        error: <OctagonXIcon className="size-4 shrink-0" />,
        loading: <Loader2Icon className="size-4 shrink-0 animate-spin" />,
      }}
      style={
        {
          "--normal-bg": "var(--popover)",
          "--normal-text": "var(--popover-foreground)",
          "--normal-border": "var(--border)",
          "--border-radius": "1rem",
          ...style,
        } as React.CSSProperties
      }
      toastOptions={{
        ...toastOptions,
        classNames: {
          toast:
            "cn-toast font-sans shadow-lg backdrop-blur-md",
          title: "text-sm font-semibold leading-snug",
          description: "text-xs opacity-90 leading-relaxed",
          closeButton:
            "!bg-background/90 !border-border/80 !text-muted-foreground hover:!text-foreground transition-colors",
          ...toastOptions?.classNames,
        },
      }}
      {...props}
    />
  )
}

export { Toaster }
