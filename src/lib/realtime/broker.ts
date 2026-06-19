import "server-only";
import { EventEmitter } from "node:events";
import type { RealtimeEvent } from "./events";

export type Unsubscribe = () => void;

const OUTBOX_LIMIT = 100;

export interface RealtimeBroker {
  publish(event: RealtimeEvent): Promise<void>;
  subscribe(
    channels: string[],
    onEvent: (event: RealtimeEvent) => void,
  ): Unsubscribe;

  replay(
    channels: string[],
    afterId: string | null,
    onEvent: (event: RealtimeEvent) => void,
  ): void;
}

export function channelFor(listingId: string): string {
  return `listing:${listingId}`;
}

class InProcessBroker implements RealtimeBroker {
  private readonly emitter = new EventEmitter();
  private readonly outbox = new Map<string, RealtimeEvent[]>();

  constructor() {

    this.emitter.setMaxListeners(0);
  }

  async publish(event: RealtimeEvent): Promise<void> {
    if (!event.listingId) return;
    const channel = channelFor(event.listingId);

    const buffer = this.outbox.get(channel) ?? [];
    buffer.push(event);
    if (buffer.length > OUTBOX_LIMIT) buffer.shift();
    this.outbox.set(channel, buffer);

    this.emitter.emit(channel, event);
  }

  subscribe(
    channels: string[],
    onEvent: (event: RealtimeEvent) => void,
  ): Unsubscribe {
    const handler = (event: RealtimeEvent) => onEvent(event);
    for (const channel of channels) this.emitter.on(channel, handler);
    return () => {
      for (const channel of channels) this.emitter.off(channel, handler);
    };
  }

  replay(
    channels: string[],
    afterId: string | null,
    onEvent: (event: RealtimeEvent) => void,
  ): void {
    if (!afterId) return;
    for (const channel of channels) {
      const buffer = this.outbox.get(channel) ?? [];
      const index = buffer.findIndex((e) => e.id === afterId);

      const start = index >= 0 ? index + 1 : 0;
      for (let i = start; i < buffer.length; i++) onEvent(buffer[i]);
    }
  }
}

const globalRef = globalThis as unknown as { __clarityBroker?: RealtimeBroker };
export const broker: RealtimeBroker =
  globalRef.__clarityBroker ?? (globalRef.__clarityBroker = new InProcessBroker());
