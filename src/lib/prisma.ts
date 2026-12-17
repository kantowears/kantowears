import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

function getNormalizedDatabaseUrl(): string | undefined {
  const raw = process.env.DATABASE_URL?.trim();
  if (!raw) return undefined;

  try {
    const url = new URL(raw);
    const connectTimeout = Number(url.searchParams.get("connect_timeout"));
    if (!Number.isFinite(connectTimeout) || connectTimeout < 15) {
      url.searchParams.set("connect_timeout", "15");
    }
    const poolTimeout = Number(url.searchParams.get("pool_timeout"));
    if (!Number.isFinite(poolTimeout) || poolTimeout < 15) {
      url.searchParams.set("pool_timeout", "15");
    }
    return url.toString();
  } catch {
    return raw.replace(/connect_timeout=1\b/, "connect_timeout=15");
  }
}

const databaseUrl = getNormalizedDatabaseUrl();

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    ...(databaseUrl ? { datasources: { db: { url: databaseUrl } } } : {}),
    log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
  });

globalForPrisma.prisma = prisma;
