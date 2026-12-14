import Link from "next/link";
import { ShieldAlert } from "lucide-react";

export function AccessDenied({
  title = "Access Restricted",
  message = "Your staff account does not have permission to view this section. Contact an administrator if you need access.",
}: {
  title?: string;
  message?: string;
}) {
  return (
    <div className="border border-[#D90429] bg-white p-8 max-w-xl mx-auto mt-10 text-center space-y-4">
      <div className="mx-auto h-12 w-12 flex items-center justify-center bg-[#D90429]/10 text-[#D90429]">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#D90429]">
        403 — PERMISSION REQUIRED
      </p>
      <h1 className="font-display text-2xl font-extrabold uppercase">
        {title}
      </h1>
      <p className="text-xs text-[#52525B] leading-relaxed">{message}</p>
      <div className="pt-2">
        <Link
          href="/admin"
          className="inline-block bg-[#0B0B0C] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#D90429] transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
