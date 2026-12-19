import { PrismaClient } from "@prisma/client";

// In development Next.js hot-reloads modules, which would create a new
// PrismaClient (and a new pool of database connections) on every save.
// Caching it on globalThis keeps exactly one client alive.
const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
