import Image from "next/image";
import { cn } from "@/lib/utils";

interface FancomLogoProps {
  className?: string;
  variant?: "light" | "dark";
  showManagerLabel?: boolean;
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}

const heights = {
  sm: 28,
  md: 36,
  lg: 52,
};

export function FancomLogo({
  className,
  variant = "dark",
  showManagerLabel = true,
  showTagline = true,
  size = "md",
}: FancomLogoProps) {
  const height = heights[size];
  const isLight = variant === "light";

  return (
    <div className={cn("flex flex-col gap-1", className)}>
      <Image
        src="/logo.png"
        alt="Fancom"
        width={Math.round(height * 4.2)}
        height={height}
        className="object-contain"
        style={{ height, width: "auto" }}
        priority
      />
      {showManagerLabel && (
        <p
          className={cn(
            "text-[10px] font-semibold uppercase tracking-[0.25em] pl-0.5",
            isLight ? "text-blue-200" : "text-muted-foreground"
          )}
        >
          Company Manager
        </p>
      )}
      {showTagline && (
        <p
          className={cn(
            "text-[9px] font-medium tracking-wide pl-0.5 leading-snug",
            isLight ? "text-blue-300/90" : "text-muted-foreground/80"
          )}
        >
          AI Powered Business-Suite
        </p>
      )}
    </div>
  );
}
