import { Redis } from "@upstash/redis";

type MemoryEntry = { value: string; expiresAt: number };

const memory = new Map<string, MemoryEntry>();

function memoryGet(key: string): string | null {
  const entry = memory.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    memory.delete(key);
    return null;
  }
  return entry.value;
}

function memorySet(key: string, value: string, ttlSeconds: number) {
  memory.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
}

function memoryIncr(key: string, ttlSeconds: number): number {
  const current = Number(memoryGet(key) ?? "0") + 1;
  memorySet(key, String(current), ttlSeconds);
  return current;
}

function hasUpstash() {
  return Boolean(
    process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN,
  );
}

function getUpstash(): Redis | null {
  if (!hasUpstash()) return null;
  return Redis.fromEnv();
}

export async function redisGet(key: string): Promise<string | null> {
  const redis = getUpstash();
  if (!redis) return memoryGet(key);
  const value = await redis.get<string>(key);
  return value ?? null;
}

export async function redisSet(
  key: string,
  value: string,
  ttlSeconds: number,
): Promise<void> {
  const redis = getUpstash();
  if (!redis) {
    memorySet(key, value, ttlSeconds);
    return;
  }
  await redis.set(key, value, { ex: ttlSeconds });
}

export async function redisIncr(
  key: string,
  ttlSeconds: number,
): Promise<number> {
  const redis = getUpstash();
  if (!redis) return memoryIncr(key, ttlSeconds);
  const count = await redis.incr(key);
  if (count === 1) await redis.expire(key, ttlSeconds);
  return count;
}

export async function redisDel(key: string): Promise<void> {
  const redis = getUpstash();
  if (!redis) {
    memory.delete(key);
    return;
  }
  await redis.del(key);
}
