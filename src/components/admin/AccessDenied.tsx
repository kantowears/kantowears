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
    <div className="border border-[#9E1B24] bg-white p-8 max-w-xl mx-auto mt-10 text-center space-y-4">
      <div className="mx-auto h-12 w-12 flex items-center justify-center bg-[#9E1B24]/10 text-[#9E1B24]">
        <ShieldAlert className="h-6 w-6" />
      </div>
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#9E1B24]">
        403 — PERMISSION REQUIRED
      </p>
      <h1 className="font-display text-2xl font-extrabold uppercase">
        {title}
      </h1>
      <p className="text-xs text-[#525866] leading-relaxed">{message}</p>
      <div className="pt-2">
        <Link
          href="/admin"
          className="inline-block bg-[#181A1F] px-5 py-2.5 font-mono text-xs uppercase tracking-[0.14em] text-white hover:bg-[#9E1B24] transition-colors"
        >
          Return to Dashboard
        </Link>
      </div>
    </div>
  );
}
