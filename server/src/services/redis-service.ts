import { logger } from '../utils/logger.js';

// In-memory fallback for when Redis is not available
const inMemoryStore = new Map<string, { value: string; expiry?: number }>();

logger.info('Using in-memory storage for Redis operations');

// Token management
export const storeToken = async (jti: string, userId: string, expiresIn: number): Promise<void> => {
  const expiry = Date.now() + expiresIn * 1000;
  inMemoryStore.set(`token:${jti}`, { value: userId, expiry });
};

export const checkToken = async (jti: string): Promise<string | null> => {
  const item = inMemoryStore.get(`token:${jti}`);
  if (item && (!item.expiry || item.expiry > Date.now())) {
    return item.value;
  }
  inMemoryStore.delete(`token:${jti}`);
  return null;
};

export const revokeToken = async (jti: string): Promise<void> => {
  inMemoryStore.delete(`token:${jti}`);
};

// Rate limiting
export const incrementRateLimit = async (key: string, expiresIn: number): Promise<number> => {
  const item = inMemoryStore.get(key);
  let count = 1;
  if (item && (!item.expiry || item.expiry > Date.now())) {
    count = parseInt(item.value) + 1;
  }
  const expiry = Date.now() + expiresIn * 1000;
  inMemoryStore.set(key, { value: count.toString(), expiry });
  return count;
};

// Caching
export const setCache = async (key: string, value: any, expiresIn: number): Promise<void> => {
  const expiry = Date.now() + expiresIn * 1000;
  inMemoryStore.set(key, { value: JSON.stringify(value), expiry });
};

export const getCache = async <T>(key: string): Promise<T | null> => {
  const item = inMemoryStore.get(key);
  if (item && (!item.expiry || item.expiry > Date.now())) {
    return JSON.parse(item.value) as T;
  }
  inMemoryStore.delete(key);
  return null;
};

export const invalidateCache = async (pattern: string): Promise<void> => {
  // Simple pattern matching for in-memory
  for (const [key] of inMemoryStore) {
    if (key.includes(pattern.replace('*', ''))) {
      inMemoryStore.delete(key);
    }
  }
};

// Lock mechanism for distributed operations
export const acquireLock = async (key: string, ttl: number): Promise<boolean> => {
  const lockKey = `lock:${key}`;
  if (inMemoryStore.has(lockKey)) {
    return false;
  }
  const expiry = Date.now() + ttl * 1000;
  inMemoryStore.set(lockKey, { value: '1', expiry });
  return true;
};

export const releaseLock = async (key: string): Promise<void> => {
  inMemoryStore.delete(`lock:${key}`);
};


