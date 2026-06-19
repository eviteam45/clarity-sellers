export const flags = {
  realtimeEnabled: process.env.NEXT_PUBLIC_REALTIME_ENABLED !== "false",
} as const;
