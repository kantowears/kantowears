import React from "react";

interface KantoLogoProps {
  variant?: "light" | "dark";
  showTagline?: boolean;
  className?: string;
}

export function KantoLogo({
  variant = "light",
  showTagline = false,
  className = "",
}: KantoLogoProps) {
  const textColor = variant === "dark" ? "text-white" : "text-[#111111]";
  const taglineColor = variant === "dark" ? "text-white/75" : "text-[#6B7280]";

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {/* Stylized Red Geometric K Mark */}
      <svg
        width="30"
        height="30"
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <path d="M4 4H11V32H4V4Z" fill="#C41212" />
        <path d="M13 18L24.5 4H33L20.5 18L33 32H24.5L13 18Z" fill="#C41212" />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={`font-sans text-xl sm:text-[22px] font-extrabold tracking-[0.06em] uppercase ${textColor}`}
        >
          KANTO
        </span>
        {showTagline && (
          <span className={`mt-1 text-[10px] font-medium tracking-wide ${taglineColor}`}>
            Build. Sell. Grow.
          </span>
        )}
      </span>
    </span>
  );
}
