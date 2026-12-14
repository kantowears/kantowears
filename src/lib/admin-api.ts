import { NextResponse } from "next/server";
import { getAdminSession, AdminSessionPayload } from "@/lib/auth";

export async function requireAdminApi(): Promise<
  | { admin: AdminSessionPayload; error: null }
  | { admin: null; error: NextResponse }
> {
  const admin = await getAdminSession();
  if (!admin) {
    return {
      admin: null,
      error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }
  return { admin, error: null };
}
