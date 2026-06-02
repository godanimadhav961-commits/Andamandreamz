import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

type Settings = {
  id: string;
  admin_email: string | null;
  notify_new_bookings: boolean;
  send_booking_confirmation: boolean;
  send_payment_reminder: boolean;
  send_pretrip_itinerary: boolean;
  send_review_request: boolean;
};

const TOGGLES: { key: keyof Settings; label: string; desc: string }[] = [
  { key: "send_booking_confirmation", label: "Send booking confirmation", desc: "Email guest immediately after deposit paid." },
  { key: "send_payment_reminder", label: "Payment reminder", desc: "Remind guest 7 days before check-in." },
  { key: "send_pretrip_itinerary", label: "Pre-trip itinerary", desc: "Send full itinerary 3 days before check-in." },
  { key: "send_review_request", label: "Review request", desc: "Ask for a review 3 days after travel." },
  { key: "notify_new_bookings", label: "Notify me of new bookings", desc: "Email admin when a booking is created." },
];

export default function NotificationsPage() {
  const { toast } = useToast();
  const [settings, setSettings] = useState<Settings | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    supabase.from("admin_settings").select("*").limit(1).single().then(({ data }) => {
      setSettings(data as Settings);
      setLoading(false);
    });
  }, []);

  async function save() {
    if (!settings) return;
    setSaving(true);
    const { error } = await supabase.from("admin_settings").update({
      admin_email: settings.admin_email,
      notify_new_bookings: settings.notify_new_bookings,
      send_booking_confirmation: settings.send_booking_confirmation,
      send_payment_reminder: settings.send_payment_reminder,
      send_pretrip_itinerary: settings.send_pretrip_itinerary,
      send_review_request: settings.send_review_request,
    }).eq("id", settings.id);
    setSaving(false);
    if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    toast({ title: "Settings saved" });
  }

  if (loading || !settings) return <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-4 max-w-2xl">
      <h1 className="text-2xl font-semibold">Notification Settings</h1>

      <Card>
        <CardHeader>
          <CardTitle>Admin email</CardTitle>
          <CardDescription>Where booking notifications are sent.</CardDescription>
        </CardHeader>
        <CardContent>
          <Input
            type="email"
            placeholder="you@andamanfiesta.com"
            value={settings.admin_email ?? ""}
            onChange={(e) => setSettings({ ...settings, admin_email: e.target.value })}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Email notifications</CardTitle>
          <CardDescription>Toggle which messages get sent. Templates and delivery will be configured in a follow-up step.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {TOGGLES.map(({ key, label, desc }) => (
            <div key={key} className="flex items-start justify-between gap-4">
              <div>
                <Label htmlFor={key} className="font-medium">{label}</Label>
                <p className="text-sm text-muted-foreground">{desc}</p>
              </div>
              <Switch
                id={key}
                checked={settings[key] as boolean}
                onCheckedChange={(v) => setSettings({ ...settings, [key]: v })}
              />
            </div>
          ))}
        </CardContent>
      </Card>

      <Button onClick={save} disabled={saving}>
        {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save changes
      </Button>
    </div>
  );
}