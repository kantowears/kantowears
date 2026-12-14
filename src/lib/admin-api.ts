import { NextResponse } from "next/server";
import { revalidatePath, revalidateTag } from "next/cache";
import { getAdminSession, AdminSessionPayload } from "@/lib/auth";
import { AdminPermission, hasPermission, isAdminRole } from "@/lib/rbac";

export async function requireAdminApi(options?: {
  permission?: AdminPermission;
  adminOnly?: boolean;
}): Promise<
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

  if (options?.adminOnly && !isAdminRole(admin.role)) {
    return {
      admin: null,
      error: NextResponse.json(
        { error: "Forbidden: Administrator access required." },
        { status: 403 }
      ),
    };
  }

  if (options?.permission && !hasPermission(admin, options.permission)) {
    return {
      admin: null,
      error: NextResponse.json(
        { error: "Forbidden: You do not have permission for this action." },
        { status: 403 }
      ),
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
