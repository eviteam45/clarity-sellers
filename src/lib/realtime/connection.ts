export type ConnectionStatus =
  | "connecting"
  | "live"
  | "reconnecting"
  | "offline";

export function backoffDelay(
  attempt: number,
  base = 1_000,
  max = 30_000,
  random: () => number = Math.random,
): number {
  const exp = Math.min(max, base * 2 ** Math.max(0, attempt - 1));
  const half = exp / 2;
  return Math.round(half + random() * half);
}

export interface SSEFrame {
  id?: string;
  data: string;
}

export function parseSSEBuffer(buffer: string): {
  frames: SSEFrame[];
  rest: string;
} {
  const frames: SSEFrame[] = [];
  let rest = buffer;
  let boundary = rest.indexOf("\n\n");

  while (boundary !== -1) {
    const raw = rest.slice(0, boundary);
    rest = rest.slice(boundary + 2);
    const frame = parseFrame(raw);
    if (frame) frames.push(frame);
    boundary = rest.indexOf("\n\n");
  }

  return { frames, rest };
}

function parseFrame(raw: string): SSEFrame | null {
  let id: string | undefined;
  const dataLines: string[] = [];

  for (const line of raw.split("\n")) {
    if (line === "" || line.startsWith(":")) continue;
    const colon = line.indexOf(":");
    const field = colon === -1 ? line : line.slice(0, colon);
    const value = colon === -1 ? "" : line.slice(colon + 1).replace(/^ /, "");
    if (field === "id") id = value;
    else if (field === "data") dataLines.push(value);
  }

  if (dataLines.length === 0) return null;
  return { id, data: dataLines.join("\n") };
}
