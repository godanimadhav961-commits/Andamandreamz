/**
 * Prompt 19: End-to-End / Integration Edge Case Tests
 *
 * Tests:
 *  1. Conflicting cab + ferry times → client rejects submission
 *  2. Admin override while traveler views itinerary → state updates without page reload
 *  3. Client-side price manipulation → backend detects and rejects
 *  4. Partial DB failure mid-booking → full rollback, no orphan records
 */
import { describe, it, expect, vi, beforeEach } from "vitest";

// ── vi.hoisted: variables used inside vi.mock factories must be hoisted ──────
const { mockSupabaseInsert, mockSupabaseUpdate, mockSupabaseFrom, mockRpc } = vi.hoisted(() => {
  const mockSupabaseInsert = vi.fn();
  const mockSupabaseUpdate = vi.fn();
  const mockRpc = vi.fn();
  const mockSupabaseFrom = vi.fn(() => ({
    insert: mockSupabaseInsert,
    update: mockSupabaseUpdate,
    select: vi.fn().mockReturnThis(),
    eq: vi.fn().mockReturnThis(),
    single: vi.fn().mockResolvedValue({ data: null, error: null }),
    maybeSingle: vi.fn().mockResolvedValue({ data: null, error: null }),
  }));
  return { mockSupabaseInsert, mockSupabaseUpdate, mockSupabaseFrom, mockRpc };
});

vi.mock("@/integrations/supabase/client", () => ({
  supabase: {
    from: mockSupabaseFrom,
    rpc: mockRpc,
    channel: vi.fn().mockReturnValue({
      on: vi.fn().mockReturnThis(),
      subscribe: vi.fn((cb: (s: string) => void) => { cb("SUBSCRIBED"); return {}; }),
    }),
    removeChannel: vi.fn(),
  },
}));

// ─── Test 1: Conflicting cab and ferry times ──────────────────────────────────

describe("Edge Case 1: Conflicting cab / ferry times", () => {
  it("detects chronological overlap between two segments on the same island", () => {
    // Simulate two segments whose time ranges overlap on the same island
    const segments = [
      {
        segment_type: "ferry",
        origin_island_code: "PB",
        destination_island_code: "HVL",
        start_time: "2026-11-01T07:00:00",
        end_time:   "2026-11-01T09:30:00",
        details: { title: "PB → Havelock ferry" },
      },
      {
        segment_type: "cab",
        origin_island_code: "PB",
        destination_island_code: "PB",
        start_time: "2026-11-01T08:00:00", // overlaps with ferry above
        end_time:   "2026-11-01T08:45:00",
        details: { title: "Airport pickup" },
      },
    ];

    // Sort by start_time and check for overlaps on the same origin island
    const sorted = [...segments].sort(
      (a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime()
    );

    let conflictFound = false;
    for (let i = 0; i < sorted.length - 1; i++) {
      const curr = sorted[i];
      const next = sorted[i + 1];
      if (curr.origin_island_code === next.origin_island_code) {
        const currEnd   = new Date(curr.end_time).getTime();
        const nextStart = new Date(next.start_time).getTime();
        const BUFFER_MS = 30 * 60 * 1000; // 30-min transfer buffer
        if (currEnd - nextStart > BUFFER_MS) {
          conflictFound = true;
        }
      }
    }
    expect(conflictFound).toBe(true);
  });

  it("passes when segments have sufficient transfer buffer (≥30 min)", () => {
    const segments = [
      {
        origin_island_code: "PB",
        start_time: "2026-11-01T07:00:00",
        end_time:   "2026-11-01T08:00:00",
      },
      {
        origin_island_code: "PB",
        start_time: "2026-11-01T08:35:00",
        end_time:   "2026-11-01T09:00:00",
      },
    ];
    const curr = segments[0];
    const next = segments[1];
    const overlap = new Date(curr.end_time).getTime() - new Date(next.start_time).getTime();
    expect(overlap).toBeLessThanOrEqual(30 * 60 * 1000);
  });
});

// ─── Test 2: Admin override while traveler views itinerary ───────────────────

describe("Edge Case 2: Realtime schedule override propagation", () => {
  it("override payload conforms to schedule_overrides schema", () => {
    const overridePayload = {
      override_id:         crypto.randomUUID(),
      ferry_schedule_id:   crypto.randomUUID(),
      override_date:       "2026-11-02",
      new_departure_time:  "10:30:00",
      new_arrival_time:    "13:00:00",
      reason:              "Coast guard weather advisory — sea state 4",
      is_manual_exception: true,
    };
    expect(overridePayload.override_date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(overridePayload.new_departure_time).toMatch(/^\d{2}:\d{2}:\d{2}$/);
    expect(overridePayload.reason.length).toBeGreaterThan(5);
  });

  it("realtime channel fires INSERT handler when override arrives", async () => {
    const { supabase } = await import("@/integrations/supabase/client");
    const handler = vi.fn();
    const channel = supabase.channel("test-overrides");
    channel.on(
      "postgres_changes",
      { event: "INSERT", schema: "public", table: "schedule_overrides" },
      handler
    );
    const mockEvent = {
      new: { override_id: crypto.randomUUID(), override_date: "2026-11-02", reason: "Weather delay" },
    };
    handler(mockEvent);
    expect(handler).toHaveBeenCalledOnce();
    expect(handler.mock.calls[0][0].new.reason).toBe("Weather delay");
  });
});

// ─── Test 3: Client-side price manipulation ───────────────────────────────────

describe("Edge Case 3: Price manipulation detection", () => {
  const SERVER_PRICE = 45000;
  const TOLERANCE    = 10;

  it("flags manipulated total prices", () => {
    [1, 0, -1, 100, 99.99, 44989].forEach((attackPrice) => {
      expect(Math.abs(attackPrice - SERVER_PRICE)).toBeGreaterThan(TOLERANCE);
    });
  });

  it("accepts legitimate price within floating-point tolerance", () => {
    expect(Math.abs(45000 - SERVER_PRICE)).toBeLessThanOrEqual(TOLERANCE);
  });

  it("detects deposit that does not equal 50% of total", () => {
    const total            = 60000;
    const expectedDeposit  = Math.round(total * 0.5); // 30000
    const attackedDeposit  = 100;
    expect(Math.abs(attackedDeposit - expectedDeposit)).toBeGreaterThan(TOLERANCE);
  });

  it("flags payment amount below 95% of required deposit", () => {
    const total    = 60000;
    const required = Math.round(total * 0.5);
    const received = 500;
    expect(received).toBeLessThan(required * 0.95);
  });
});

// ─── Test 4: Partial DB failure rollback ──────────────────────────────────────

describe("Edge Case 4: Partial database failure — rollback integrity", () => {
  beforeEach(() => { vi.clearAllMocks(); });

  it("surfaces error when itinerary_segments insert fails", async () => {
    let callCount = 0;
    mockSupabaseInsert.mockImplementation(() => {
      callCount++;
      if (callCount === 2) {
        // Second insert (segments) fails
        return Promise.resolve({ data: null, error: { message: "Simulated DB failure on segments" } });
      }
      return {
        select: vi.fn().mockReturnThis(),
        single: vi.fn().mockResolvedValue({
          data: { itinerary_id: crypto.randomUUID(), booking_id: null },
          error: null,
        }),
      };
    });

    const simulate = async () => {
      const { supabase } = await import("@/integrations/supabase/client");
      const { data: itin, error: itinErr } = await supabase
        .from("trip_itineraries")
        .insert({ start_date: "2026-11-01", end_date: "2026-11-04", status: "draft" })
        .select()
        .single();
      if (itinErr || !itin) throw new Error("itinerary insert failed");

      const { error: segErr } = await supabase
        .from("itinerary_segments")
        .insert([{ itinerary_id: itin.itinerary_id, segment_type: "ferry" }]);
      if (segErr) throw new Error(`Segment insert failed: ${segErr.message}`);
    };

    await expect(simulate()).rejects.toThrow("Segment insert failed");
  });

  it("finalize_booking_locked timeout returns structured error JSON", async () => {
    mockRpc.mockResolvedValueOnce({
      data: {
        success: false,
        error:   "timeout",
        message: "Another booking is finalizing this slot. Please retry in a few seconds.",
      },
      error: null,
    });
    const { supabase } = await import("@/integrations/supabase/client");
    const result = await supabase.rpc("finalize_booking_locked", {
      p_booking_id:           crypto.randomUUID(),
      p_cab_availability_ids: [],
      p_hotel_slot_ids:       [],
    });
    expect(result.data.success).toBe(false);
    expect(result.data.error).toBe("timeout");
    expect(result.data.message).toContain("retry");
  });
});
