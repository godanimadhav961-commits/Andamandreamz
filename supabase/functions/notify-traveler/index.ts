// deno-lint-ignore-file no-explicit-any
// Multi-channel traveler alert delivery: email, WhatsApp, SMS hooks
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

type Body = {
  alertId?: string;
  bookingId?: string;
  channels?: ("email" | "whatsapp" | "sms")[];
};

async function sendEmail(to: string, subject: string, body: string): Promise<boolean> {
  const apiKey = Deno.env.get("RESEND_API_KEY");
  if (!apiKey) return false;
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: Deno.env.get("NOTIFY_EMAIL_FROM") ?? "alerts@andamanfiesta.com",
      to,
      subject,
      html: `<p>${body}</p><hr><p><small>Weather & Ferry Terms accepted at booking. Andaman Fiesta acts as travel facilitator only.</small></p>`,
    }),
  });
  return res.ok;
}

async function sendWhatsApp(phone: string, message: string): Promise<boolean> {
  const token = Deno.env.get("WHATSAPP_API_TOKEN");
  const phoneId = Deno.env.get("WHATSAPP_PHONE_ID");
  if (!token || !phoneId) return false;
  const res = await fetch(`https://graph.facebook.com/v18.0/${phoneId}/messages`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      messaging_product: "whatsapp",
      to: phone.replace(/\D/g, ""),
      type: "text",
      text: { body: message },
    }),
  });
  return res.ok;
}

async function sendSms(phone: string, message: string): Promise<boolean> {
  const sid = Deno.env.get("TWILIO_ACCOUNT_SID");
  const token = Deno.env.get("TWILIO_AUTH_TOKEN");
  const from = Deno.env.get("TWILIO_PHONE_NUMBER");
  if (!sid || !token || !from) return false;
  const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
    method: "POST",
    headers: {
      Authorization: `Basic ${btoa(`${sid}:${token}`)}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({ To: phone, From: from, Body: message }),
  });
  return res.ok;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response("Method not allowed", { status: 405 });

  const body = (await req.json()) as Body;
  const channels = body.channels ?? ["email"];

  let alerts: any[] = [];
  if (body.alertId) {
    const { data } = await supabase.from("traveler_alerts").select("*").eq("alert_id", body.alertId);
    alerts = data ?? [];
  } else if (body.bookingId) {
    const { data } = await supabase
      .from("traveler_alerts")
      .select("*")
      .eq("booking_id", body.bookingId)
      .eq("is_read", false);
    alerts = data ?? [];
  }

  const deliveryResults: Record<string, boolean>[] = [];

  for (const alert of alerts) {
    const { data: booking } = await supabase
      .from("bookings")
      .select("guest_email, guest_phone, guest_name")
      .eq("booking_id", alert.booking_id)
      .single();
    if (!booking) continue;

    const message = alert.message;
    const subject = `Andaman Fiesta Alert: ${alert.alert_type}`;
    const results: Record<string, boolean> = {};

    if (channels.includes("email") && booking.guest_email) {
      results.email = await sendEmail(booking.guest_email, subject, message);
    }
    if (channels.includes("whatsapp") && booking.guest_phone) {
      results.whatsapp = await sendWhatsApp(booking.guest_phone, message);
    }
    if (channels.includes("sms") && booking.guest_phone) {
      results.sms = await sendSms(booking.guest_phone, message);
    }

    deliveryResults.push(results);

    await supabase
      .from("traveler_alerts")
      .update({ is_read: true })
      .eq("alert_id", alert.alert_id);
  }

  return new Response(JSON.stringify({ delivered: deliveryResults }), {
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
});
