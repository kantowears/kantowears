import React from "react";

interface KantoLogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
}

export function KantoLogo({
  variant = "light",
  className = "",
}: KantoLogoProps) {
  const src =
    variant === "dark"
      ? "/images/kanto-logo-dark.png"
      : "/images/kanto-logo-light.png";

  return (
    <img
      src={src}
      alt="KANTO Fashion House"
      width={1024}
      height={289}
      className={`h-9 sm:h-10 w-auto object-contain select-none ${className}`}
    />
  );
}
