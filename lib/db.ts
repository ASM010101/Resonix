import { PrismaClient } from "@prisma/client";
import { validateEnv } from "./env";
import * as fs from "fs";
import * as path from "path";
import * as net from "net";

// Validate env vars early
validateEnv();

type MockRecord = Record<string, unknown> & { id?: string };
type WhereClause = Record<string, unknown> | undefined;

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient };

// Real Prisma Client
const realPrisma = new PrismaClient({
  log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
});

// JSON Mock DB path
const MOCK_DB_DIR = path.join(process.cwd(), "prisma");
const MOCK_DB_PATH = path.join(MOCK_DB_DIR, "mock_db.json");

// Default initial database content
const DEFAULT_DB = {
  user: [
    {
      id: "user_local_dev",
      clerkId: "user_local_dev",
      email: "local@resonix.dev",
      name: "Local Developer",
      imageUrl: "",
      plan: "FREE",
      charsUsed: 0,
      charsLimit: 10000,
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      stripePriceId: null,
      stripeCurrentPeriodEnd: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    }
  ],
  generation: [],
  customVoice: [],
  usageRecord: [],
  apiKey: []
};

type MockDb = Record<string, MockRecord[]>;

// Helper functions for mock DB read/write
function readMockDb(): MockDb {
  try {
    if (!fs.existsSync(MOCK_DB_PATH)) {
      if (!fs.existsSync(MOCK_DB_DIR)) {
        fs.mkdirSync(MOCK_DB_DIR, { recursive: true });
      }
      fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(DEFAULT_DB, null, 2));
      return DEFAULT_DB as unknown as MockDb;
    }
    const content = fs.readFileSync(MOCK_DB_PATH, "utf8");
    return JSON.parse(content);
  } catch (e) {
    console.error("Error reading mock DB:", e);
    return DEFAULT_DB as unknown as MockDb;
  }
}

function writeMockDb(data: MockDb) {
  try {
    fs.writeFileSync(MOCK_DB_PATH, JSON.stringify(data, null, 2));
  } catch (e) {
    console.error("Error writing mock DB:", e);
  }
}

// Simple logic to evaluate where clauses in memory
function matchesWhere(item: MockRecord, where: WhereClause): boolean {
  if (!where) return true;
  for (const [key, val] of Object.entries(where)) {
    if (val && typeof val === "object" && !Array.isArray(val)) {
      if (key === "userId_month_year") {
        const sub = val as { userId: string; month: number; year: number };
        if (item.userId !== sub.userId || item.month !== sub.month || item.year !== sub.year) {
          return false;
        }
        continue;
      }

      const op = val as Record<string, unknown>;
      // Handle operators like equals/in/not
      if ("equals" in op) {
        if (item[key] !== op.equals) return false;
        continue;
      }
      if ("in" in op) {
        if (!(op.in as unknown[]).includes(item[key])) return false;
        continue;
      }
      if ("not" in op) {
        if (item[key] === op.not) return false;
        continue;
      }

      const itemVal = item[key];
      if (itemVal && typeof itemVal === "object") {
        if (!matchesWhere(itemVal as MockRecord, val as WhereClause)) return false;
      } else {
        return false;
      }
    } else {
      if (item[key] !== val) return false;
    }
  }
  return true;
}

const MODEL_DEFAULTS: Record<string, Record<string, unknown>> = {
  user: {
    plan: "FREE",
    charsUsed: 0,
    charsLimit: 10000,
    stripeCustomerId: null,
    stripeSubscriptionId: null,
    stripePriceId: null,
    stripeCurrentPeriodEnd: null,
  },
  apiKey: {
    requestCount: 0,
    isActive: true,
    lastUsedAt: null,
  },
  generation: {
    status: "PENDING",
    durationSeconds: null,
    audioUrl: null,
    errorMessage: null,
    metadata: {},
  },
  customVoice: {
    description: null,
    status: "PROCESSING",
    isPublic: false,
  },
  usageRecord: {
    chars: 0,
  }
};

interface FindArgs {
  where?: WhereClause;
  take?: number;
  orderBy?: Record<string, "asc" | "desc">;
  [k: string]: unknown;
}
interface MutateArgs {
  where?: WhereClause;
  data?: Record<string, unknown>;
  create?: Record<string, unknown>;
  update?: Record<string, unknown>;
  _sum?: Record<string, boolean>;
  [k: string]: unknown;
}

function cleanRelationalData(raw: Record<string, unknown>): Record<string, unknown> {
  const cleanData: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(raw)) {
    if (val && typeof val === "object" && ("connect" in val || "create" in val)) {
      const rel = val as { connect?: { id?: string; clerkId?: string } };
      if (rel.connect) {
        cleanData[`${key}Id`] = rel.connect.id || rel.connect.clerkId;
      }
      continue;
    }
    cleanData[key] = val;
  }
  return cleanData;
}

// Helper to construct a Mock delegate for a model
function createMockDelegate(modelName: string) {
  const getDefaults = () => MODEL_DEFAULTS[modelName] || {};
  return {
    findUnique: async (args?: FindArgs) => {
      const data = readMockDb();
      const list = data[modelName] || [];
      return list.find((item) => matchesWhere(item, args?.where)) ?? null;
    },
    findFirst: async (args?: FindArgs) => {
      const data = readMockDb();
      const list = data[modelName] || [];
      return list.find((item) => matchesWhere(item, args?.where)) ?? null;
    },
    findMany: async (args?: FindArgs) => {
      const data = readMockDb();
      let list = data[modelName] || [];
      if (args?.where) {
        list = list.filter((item) => matchesWhere(item, args.where));
      }
      if (args?.take !== undefined) {
        list = list.slice(0, args.take);
      }
      if (args?.orderBy) {
        const orderKey = Object.keys(args.orderBy)[0];
        const orderVal = args.orderBy[orderKey];
        list = [...list].sort((a, b) => {
          if ((a[orderKey] as string | number) < (b[orderKey] as string | number)) return orderVal === "asc" ? -1 : 1;
          if ((a[orderKey] as string | number) > (b[orderKey] as string | number)) return orderVal === "asc" ? 1 : -1;
          return 0;
        });
      }
      return list;
    },
    create: async (args: MutateArgs) => {
      const data = readMockDb();
      if (!data[modelName]) data[modelName] = [];

      const cleanData = cleanRelationalData(args.data ?? {});

      const newItem: MockRecord = {
        id: (cleanData.id as string) || Math.random().toString(36).substring(7),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...getDefaults(),
        ...cleanData,
      };

      data[modelName].push(newItem);
      writeMockDb(data);
      return newItem;
    },
    update: async (args: MutateArgs) => {
      const data = readMockDb();
      const list = data[modelName] || [];
      const idx = list.findIndex((item) => matchesWhere(item, args?.where));
      if (idx === -1) {
        throw new Error(`Record not found to update in mock ${modelName}`);
      }

      const updateData = { ...(args.data ?? {}) };
      for (const [key, val] of Object.entries(updateData)) {
        if (val && typeof val === "object" && "increment" in (val as Record<string, unknown>)) {
          const current = (list[idx][key] as number) || 0;
          updateData[key] = current + ((val as { increment: number }).increment);
        }
      }

      const updated: MockRecord = {
        ...list[idx],
        ...updateData,
        updatedAt: new Date().toISOString(),
      };
      list[idx] = updated;
      writeMockDb(data);
      return updated;
    },
    upsert: async (args: MutateArgs) => {
      const data = readMockDb();
      const list = data[modelName] || [];
      const idx = list.findIndex((item) => matchesWhere(item, args?.where));
      if (idx !== -1) {
        const updateData = { ...(args.update ?? {}) };
        for (const [key, val] of Object.entries(updateData)) {
          if (val && typeof val === "object" && "increment" in (val as Record<string, unknown>)) {
            const current = (list[idx][key] as number) || 0;
            updateData[key] = current + ((val as { increment: number }).increment);
          }
        }
        const updated: MockRecord = {
          ...list[idx],
          ...updateData,
          updatedAt: new Date().toISOString(),
        };
        list[idx] = updated;
        writeMockDb(data);
        return updated;
      } else {
        if (!data[modelName]) data[modelName] = [];

        const cleanData = cleanRelationalData(args.create ?? {});

        const newItem: MockRecord = {
          id: (cleanData.id as string) || Math.random().toString(36).substring(7),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          ...getDefaults(),
          ...cleanData,
        };
        data[modelName].push(newItem);
        writeMockDb(data);
        return newItem;
      }
    },
    aggregate: async (args?: MutateArgs) => {
      const data = readMockDb();
      let list = data[modelName] || [];
      if (args?.where) {
        list = list.filter((item) => matchesWhere(item, args.where));
      }

      const result: { _sum?: Record<string, number> } = {};
      if (args?._sum) {
        result._sum = {};
        for (const key of Object.keys(args._sum)) {
          result._sum[key] = list.reduce((sum, item) => sum + ((item[key] as number) || 0), 0);
        }
      }
      return result;
    },
    delete: async (args: MutateArgs) => {
      const data = readMockDb();
      const list = data[modelName] || [];
      const idx = list.findIndex((item) => matchesWhere(item, args?.where));
      if (idx === -1) {
        throw new Error(`Record not found to delete in mock ${modelName}`);
      }
      const deleted = list[idx];
      data[modelName] = list.filter((_, i) => i !== idx);
      writeMockDb(data);
      return deleted;
    },
    deleteMany: async (args?: MutateArgs) => {
      const data = readMockDb();
      const list = data[modelName] || [];
      const beforeCount = list.length;
      if (args?.where) {
        data[modelName] = list.filter((item) => !matchesWhere(item, args.where));
      } else {
        data[modelName] = [];
      }
      writeMockDb(data);
      return { count: beforeCount - data[modelName].length };
    },
    count: async (args?: FindArgs) => {
      const data = readMockDb();
      let list = data[modelName] || [];
      if (args?.where) {
        list = list.filter((item) => matchesWhere(item, args.where));
      }
      return list.length;
    }
  };
}

type MockDelegate = ReturnType<typeof createMockDelegate>;

// In-Memory/JSON database fallback client
const mockPrisma = {
  user: createMockDelegate("user"),
  generation: createMockDelegate("generation"),
  customVoice: createMockDelegate("customVoice"),
  usageRecord: createMockDelegate("usageRecord"),
  apiKey: createMockDelegate("apiKey"),
  $queryRaw: async () => [{ "1": 1 }],
  $executeRaw: async () => 1,
  $transaction: async (actions: unknown) => {
    if (typeof actions === "function") {
      return (actions as (client: typeof mockPrisma) => unknown)(mockPrisma);
    }
    const results: unknown[] = [];
    for (const action of actions as Promise<unknown>[]) {
      results.push(await action);
    }
    return results;
  }
};

// Determine database availability. Run a fast connection test
let isDbOnline = false;
let connectionTested = false;

function checkTcpReachable(host: string, port: number, timeout = 250): Promise<boolean> {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    let resolved = false;

    socket.setTimeout(timeout);

    socket.on("connect", () => {
      if (!resolved) {
        resolved = true;
        socket.destroy();
        resolve(true);
      }
    });

    socket.on("timeout", () => {
      if (!resolved) {
        resolved = true;
        socket.destroy();
        resolve(false);
      }
    });

    socket.on("error", () => {
      if (!resolved) {
        resolved = true;
        socket.destroy();
        resolve(false);
      }
    });

    socket.connect(port, host);
  });
}

function getDbHostAndPort(): { host: string; port: number } {
  const url = process.env.DATABASE_URL || "";
  try {
    const match = url.match(/@([^/:]+)(?::(\d+))?/);
    if (match) {
      return {
        host: match[1],
        port: match[2] ? parseInt(match[2], 10) : 5432,
      };
    }
  } catch {}
  return { host: "localhost", port: 5432 };
}

// The JSON mock DB is a local-development-only convenience so the app can be
// explored without standing up Postgres first. It must NEVER silently kick in
// in production — a production outage should surface as a loud error, not a
// quiet switch to an unpersisted, non-durable, single-instance JSON file.
const MOCK_DB_ALLOWED = process.env.NODE_ENV !== "production";

async function testConnection(): Promise<boolean> {
  if (connectionTested) return isDbOnline;

  const { host, port } = getDbHostAndPort();
  const reachable = await checkTcpReachable(host, port, 250);

  if (!reachable) {
    isDbOnline = false;
    connectionTested = true;
    if (!MOCK_DB_ALLOWED) {
      throw new Error(
        `Database unreachable at ${host}:${port}. Refusing to fall back to the local JSON mock DB in production.`
      );
    }
    console.warn("⚠️ PostgreSQL database is OFFLINE. Using self-contained local JSON fallback DB (development only).");
    return false;
  }

  try {
    const promise = realPrisma.$queryRaw`SELECT 1`;
    const timeout = new Promise((_, reject) => setTimeout(() => reject(new Error("Timeout")), 800));
    await Promise.race([promise, timeout]);
    isDbOnline = true;
    console.log("🟢 PostgreSQL database is ONLINE.");
  } catch (e) {
    isDbOnline = false;
    if (!MOCK_DB_ALLOWED) {
      throw new Error(`Database query failed: ${e instanceof Error ? e.message : String(e)}`);
    }
    console.warn("⚠️ PostgreSQL database is OFFLINE. Using self-contained local JSON fallback DB (development only).");
  }
  connectionTested = true;
  return isDbOnline;
}

// Create a proxy db that forwards calls based on online status
export const db = new Proxy(realPrisma as unknown as Record<string, unknown>, {
  get(target, prop) {
    if (typeof prop === "string" && !prop.startsWith("$") && prop !== "then") {
      const delegateName = prop;
      return new Proxy(createMockDelegate(delegateName) as unknown as Record<string, unknown>, {
        get(targetDel, method) {
          return async (...args: unknown[]) => {
            await testConnection();
            if (isDbOnline) {
              try {
                const realDelegate = (realPrisma as PrismaClient & Record<string, Record<string, (...a: unknown[]) => unknown>>)[delegateName];
                const realMethod = realDelegate[method as string];
                return await realMethod.apply(realDelegate, args);
              } catch (err: unknown) {
                const prismaErr = err as { code?: string; message?: string };
                const isConnectionError =
                  prismaErr.code === "P1001" || prismaErr.code === "P1002" || prismaErr.code === "P1003" ||
                  prismaErr.message?.includes("Can't reach database");
                if (isConnectionError && MOCK_DB_ALLOWED) {
                  isDbOnline = false;
                  console.warn(`⚠️ PostgreSQL connection lost during ${String(method)}. Falling back to local JSON DB (development only).`);
                  const mockDel = createMockDelegate(delegateName);
                  return await (mockDel[method as keyof MockDelegate] as (...a: unknown[]) => unknown).apply(mockDel, args);
                }
                if (isConnectionError) {
                  isDbOnline = false;
                  throw new Error(`Database connection lost during ${String(method)}. Refusing to fall back to mock DB in production.`);
                }
                throw err;
              }
            } else {
              const mockDel = createMockDelegate(delegateName);
              return await (mockDel[method as keyof MockDelegate] as (...a: unknown[]) => unknown).apply(mockDel, args);
            }
          };
        }
      });
    }

    if (prop === "$transaction") {
      return async (actions: unknown) => {
        await testConnection();
        if (isDbOnline) {
          try {
            return await realPrisma.$transaction(actions as Parameters<PrismaClient["$transaction"]>[0]);
          } catch (err: unknown) {
            const prismaErr = err as { code?: string; message?: string };
            const isConnectionError = prismaErr.message?.includes("Can't reach database") || prismaErr.code === "P1001";
            if (isConnectionError && MOCK_DB_ALLOWED) {
              isDbOnline = false;
              return await mockPrisma.$transaction(actions);
            }
            if (isConnectionError) {
              isDbOnline = false;
              throw new Error("Database connection lost during transaction. Refusing to fall back to mock DB in production.");
            }
            throw err;
          }
        }
        return await mockPrisma.$transaction(actions);
      };
    }

    return target[prop as string];
  }
}) as unknown as PrismaClient;

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = db;
}

