import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import ws from "ws";
import { neonConfig } from "@neondatabase/serverless";
import { PrismaNeon } from "@prisma/adapter-neon";
import { PrismaClient } from "@prisma/client";

const currentDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(currentDir, "../../..");

function loadDatabaseEnv(): void {
  if (process.env.DATABASE_URL && process.env.DATABASE_URL_UNPOOLED) {
    return;
  }

  for (const filename of [".env.local", ".env"]) {
    const candidate = path.join(repoRoot, filename);
    if (fs.existsSync(candidate)) {
      dotenv.config({ path: candidate, override: false });
    }
  }
}

loadDatabaseEnv();

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error(
    "DATABASE_URL is not set. Run `npx neon@latest deploy` or populate .env.local / .env."
  );
}

// Wire the `ws` WebSocket constructor explicitly for Node.js (@neondatabase/serverless).
neonConfig.webSocketConstructor = ws;

const adapter = new PrismaNeon({ connectionString });

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
};

/**
 * Shared Prisma client wired to Neon Postgres via DATABASE_URL and @prisma/adapter-neon.
 */
export const db: PrismaClient =
  globalForPrisma.prisma ?? new PrismaClient({ adapter });

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

/**
 * Verifies live connectivity to Neon Postgres with a lightweight query.
 */
export async function checkDbHealth(): Promise<boolean> {
  const result = await db.$queryRaw<Array<{ ok: number }>>`SELECT 1 AS ok`;
  return result[0]?.ok === 1;
}

/**
 * Cleanly closes the Prisma database connection pool.
 */
export async function disconnectDb(): Promise<void> {
  await db.$disconnect();
}
