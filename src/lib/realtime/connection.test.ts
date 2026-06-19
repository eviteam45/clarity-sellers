import { describe, it, expect } from "vitest";
import { backoffDelay, parseSSEBuffer } from "./connection";

describe("backoffDelay", () => {
  it("grows exponentially and is capped at max (full jitter)", () => {
    const r = () => 1;
    expect(backoffDelay(1, 1000, 30000, r)).toBe(1000);
    expect(backoffDelay(2, 1000, 30000, r)).toBe(2000);
    expect(backoffDelay(10, 1000, 30000, r)).toBe(30000);
  });

  it("never drops below the lower half of the window (zero jitter)", () => {
    const r = () => 0;
    expect(backoffDelay(1, 1000, 30000, r)).toBe(500);
    expect(backoffDelay(3, 1000, 30000, r)).toBe(2000);
  });
});

describe("parseSSEBuffer", () => {
  it("parses complete frames and returns the partial remainder", () => {
    const { frames, rest } = parseSSEBuffer(
      'id: 1\ndata: {"a":1}\n\nid: 2\ndata: hal',
    );
    expect(frames).toEqual([{ id: "1", data: '{"a":1}' }]);
    expect(rest).toBe("id: 2\ndata: hal");
  });

  it("ignores comment/heartbeat lines and dataless frames", () => {
    const { frames } = parseSSEBuffer(": ping\n\nid: 3\ndata: x\n\n");
    expect(frames).toEqual([{ id: "3", data: "x" }]);
  });

  it("joins multi-line data fields", () => {
    const { frames } = parseSSEBuffer("data: a\ndata: b\n\n");
    expect(frames[0].data).toBe("a\nb");
  });
});
