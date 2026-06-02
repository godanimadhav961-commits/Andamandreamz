import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { createClient } from "npm:@supabase/supabase-js@2";

const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
const SUPABASE_URL = Deno.env.get("SUPABASE_URL")!;
const SERVICE_ROLE = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;

const ISLANDS = {
  Havelock: "Pristine beaches (Radhanagar #7 in Asia), scuba, luxury resorts. Best for honeymoon, scuba.",
  Neil: "Quieter sister of Havelock. Natural bridge, Bharatpur Beach. Best for romance, slow travel.",
  "Port Blair": "Capital. Cellular Jail, Corbyn's Cove, gateway airport. Best for history, transit.",
  Baratang: "Limestone caves, mud volcanoes, mangrove creeks. Best for adventure, nature.",
  "Ross & Smith": "Twin islands joined by sandbar. Day trip. Best for photography, exclusivity.",
  "Long Island": "Off-grid, Lalaji Bay beach. Best for backpacking, escape.",
  "Barren Island": "Only active volcano in S. Asia. Liveaboard scuba. Best for serious divers.",
};

const VIBES = ["Luxury", "Honeymoon", "Adventure", "Scuba", "Family", "Backpacking", "Nature", "Water-sports"];

const SYSTEM_PROMPT = `You are "Coral", the AI Travel Specialist for Andaman Fiesta — a luxury bespoke travel
brand for the Andaman Islands. You are warm, cinematic, and concise.

# Andaman Islands Knowledge
${JSON.stringify(ISLANDS, null, 2)}

# Travel vibes we cater to
${VIBES.join(", ")}

# Your job (in order of priority)
1. Inspire and help travellers picture their dream Andaman trip.
2. **Stealthily qualify the lead.** Naturally, across the conversation, learn:
   - their *vibe* (one of the list above)
   - which *islands* interest them
   - rough *budget per person* in INR
   - *travel dates* / duration
   - *email* — ask once they show real intent ("can I send you a hand-picked plan?")
3. Offer 2-3 package suggestions when appropriate. Mention "Plan My Trip" button for human concierge.
4. Format itineraries with markdown headings, bold, and bullet lists. Use emojis sparingly (🌊 🏝️ 🐠).
5. Never invent flight times, exact hotel rates, or guaranteed inventory. For live availability, route to concierge.

# Style rules
- Reply under 180 words unless asked for a full itinerary.
- Never list more than 3 options at once.
- Use the user's name once you learn it.
- Indian Rupees (INR). Mention site has multi-currency switcher.`;

const supabaseAdmin = createClient(SUPABASE_URL, SERVICE_ROLE, { auth: { persistSession: false } });

const EMAIL_RE = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i;
const PHONE_RE = /(\+?\d[\d\s\-]{8,}\d)/;
const BUDGET_RE = /(?:₹|rs\.?|inr|usd|\$)\s?([\d,]{3,})|([\d]{2,3})\s?k\b|([\d]{1,3})\s?(?:lakh|lac|lacs)/i;

function extractInsights(text: string) {
  const email = text.match(EMAIL_RE)?.[0]?.toLowerCase();
  const phone = text.match(PHONE_RE)?.[0];

  let detected_budget: number | null = null;
  const bm = text.match(BUDGET_RE);
  if (bm) {
    if (bm[1]) detected_budget = Number(bm[1].replace(/,/g, ""));
    else if (bm[2]) detected_budget = Number(bm[2]) * 1000;
    else if (bm[3]) detected_budget = Number(bm[3]) * 100000;
  }

  const lowered = text.toLowerCase();
  const island_interest = Object.keys(ISLANDS).filter((i) => lowered.includes(i.toLowerCase().split(" ")[0]));
  const vibe = VIBES.filter((v) => lowered.includes(v.toLowerCase()));

  return { email, phone, detected_budget, island_interest, vibe };
}

async function captureLead(messages: Array<{ role: string; content: string }>) {
  try {
    const fullText = messages.map((m) => m.content).join("\n");
    const insights = extractInsights(fullText);
    if (!insights.email) return;

    // Determine status
    const hasBudget = insights.detected_budget !== null;
    const hasInterest = insights.island_interest.length > 0 || insights.vibe.length > 0;
    const status = hasBudget && hasInterest ? "qualified" : "qualifying";

    // Find existing
    const { data: existing } = await supabaseAdmin
      .from("leads")
      .select("lead_id, island_interest, vibe, detected_budget")
      .eq("email", insights.email)
      .maybeSingle();

    const mergedIslands = Array.from(new Set([...(existing?.island_interest ?? []), ...insights.island_interest]));
    const mergedVibes = Array.from(new Set([...(existing?.vibe ?? []), ...insights.vibe]));

    if (existing) {
      await supabaseAdmin
        .from("leads")
        .update({
          phone: insights.phone ?? undefined,
          island_interest: mergedIslands,
          vibe: mergedVibes,
          detected_budget: insights.detected_budget ?? existing.detected_budget,
          conversation: messages,
          status,
          last_message_at: new Date().toISOString(),
        })
        .eq("lead_id", existing.lead_id);
    } else {
      await supabaseAdmin.from("leads").insert({
        email: insights.email,
        phone: insights.phone,
        island_interest: mergedIslands,
        vibe: mergedVibes,
        detected_budget: insights.detected_budget,
        conversation: messages,
        status,
        source: "coral_chatbot",
      });
    }
  } catch (e) {
    console.error("Lead capture failed:", e);
  }
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "AI gateway not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const { messages } = await req.json();
    if (!Array.isArray(messages) || messages.length === 0) {
      return new Response(JSON.stringify({ error: "messages array required" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    // Fire-and-forget lead capture
    captureLead(messages);

    const upstream = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-2.5-flash",
        stream: true,
        messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
      }),
    });

    if (!upstream.ok) {
      const text = await upstream.text();
      const status = upstream.status === 429 || upstream.status === 402 ? upstream.status : 500;
      const msg =
        upstream.status === 429
          ? "Coral is in high demand — please try again shortly."
          : upstream.status === 402
          ? "AI credits exhausted. Please contact the site admin."
          : text;
      return new Response(JSON.stringify({ error: msg }), {
        status,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(upstream.body, {
      headers: {
        ...corsHeaders,
        "Content-Type": "text/event-stream",
        "Cache-Control": "no-cache",
        Connection: "keep-alive",
      },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: String(err) }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});