import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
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

export function revalidateStorefront() {
  try {
    revalidateTag("store-data", "max");
    revalidatePath("/", "layout");
  } catch {
    // Ignore outside request context
  }
}
