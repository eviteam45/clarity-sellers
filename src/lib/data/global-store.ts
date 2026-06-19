import "server-only";

export function globalStore<T>(key: string, create: () => T): T {
  const registry = globalThis as unknown as Record<string, unknown>;
  const pinned = `__clarity_store_${key}`;
  if (!registry[pinned]) registry[pinned] = create();
  return registry[pinned] as T;
}
