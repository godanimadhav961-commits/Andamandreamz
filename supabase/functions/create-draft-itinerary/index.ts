// deno-lint-ignore-file no-explicit-any
// Server-side draft itinerary creation with short-lived token (prevents public abuse)
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.45.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

type SegmentInput = {
  segment_type: string;
  origin_island_code: string;
  destination_island_code: string;
  start_time: string;
  end_time: string;
  details: Record<string, any>;
  sort_order: number;
};

type Body = {
  startDate: string;
  endDate: string;
  travelerCount: number;
  hotelTier: string;
  totalPrice: number;
  segments: SegmentInput[];
};

function bad(message: string, status = 400) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

async function hashToken(token: string): Promise<string> {
  const data = new TextEncoder().encode(token);
  const hash = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(hash)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return bad("Method not allowed", 405);

  try {
    const body = (await req.json()) as Body;
    const { startDate, endDate, travelerCount, hotelTier, segments } = body;

    if (!startDate || !endDate || !travelerCount || !segments?.length) {
      return bad("Missing required fields");
    }
    if (segments.length > 50) return bad("Too many segments");

    const { data: itin, error: itinErr } = await supabase
      .from("trip_itineraries")
      .insert({
        start_date: startDate,
        end_date: endDate,
        traveler_count: travelerCount,
        hotel_tier: hotelTier,
        status: "draft",
        total_price: body.totalPrice ?? 0,
      })
      .select()
      .single();

    if (itinErr || !itin) return bad("Failed to create draft", 500);

    const { data: islands } = await supabase.from("islands").select("island_id, code");
    const codeToId: Record<string, string> = {};
    if (islands) islands.forEach((i) => (codeToId[i.code] = i.island_id));

    const segmentRows = segments.map((seg, i) => ({
      itinerary_id: itin.itinerary_id,
      segment_type: seg.segment_type,
      origin_island_id: codeToId[seg.origin_island_code] ?? null,
      destination_island_id: codeToId[seg.destination_island_code] ?? null,
      start_time: seg.start_time,
      end_time: seg.end_time,
      details: seg.details,
      sort_order: seg.sort_order ?? i,
    }));

    await supabase.from("itinerary_segments").insert(segmentRows);

    const rawToken = crypto.randomUUID();
    const tokenHash = await hashToken(rawToken);
    const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString();

    await supabase.from("draft_itinerary_tokens").insert({
      itinerary_id: itin.itinerary_id,
      token_hash: tokenHash,
      expires_at: expiresAt,
    });

    return new Response(
      JSON.stringify({
        itineraryId: itin.itinerary_id,
        draftToken: rawToken,
        expiresAt,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (e: any) {
    console.error("create-draft-itinerary error", e);
    return bad(e?.message ?? "Server error", 500);
  }
});
