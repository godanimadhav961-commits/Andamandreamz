import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Mail, Phone, MessageSquare, Trash2, ExternalLink } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

type Lead = {
  lead_id: string;
  email: string;
  name: string | null;
  phone: string | null;
  island_interest: string[];
  vibe: string[];
  detected_budget: number | null;
  status: string;
  source: string;
  notes: string | null;
  conversation: Array<{ role: string; content: string }>;
  created_at: string;
  last_message_at: string;
};

const STATUS_COLORS: Record<string, string> = {
  anonymous: "bg-muted text-muted-foreground",
  qualifying: "bg-amber-100 text-amber-800",
  qualified: "bg-emerald-100 text-emerald-800",
  contacted: "bg-blue-100 text-blue-800",
  converted: "bg-purple-100 text-purple-800",
  lost: "bg-red-100 text-red-800",
};

export default function LeadsPage() {
  const { toast } = useToast();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selected, setSelected] = useState<Lead | null>(null);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase
      .from("leads")
      .select("*")
      .order("last_message_at", { ascending: false });
    if (error) toast({ title: "Failed to load leads", description: error.message, variant: "destructive" });
    setLeads((data ?? []) as any[]);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function updateStatus(id: string, status: string) {
    const { error } = await supabase.from("leads").update({ status }).eq("lead_id", id);
    if (error) toast({ title: "Update failed", description: error.message, variant: "destructive" });
    else {
      toast({ title: "Status updated" });
      load();
    }
  }

  async function deleteLead(id: string) {
    if (!confirm("Delete this lead permanently?")) return;
    const { error } = await supabase.from("leads").delete().eq("lead_id", id);
    if (error) toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    else { toast({ title: "Lead deleted" }); load(); setSelected(null); }
  }

  const filtered = leads.filter((l) => {
    const matchesText = !filter || l.email.includes(filter.toLowerCase()) || (l.name ?? "").toLowerCase().includes(filter.toLowerCase());
    const matchesStatus = statusFilter === "all" || l.status === statusFilter;
    return matchesText && matchesStatus;
  });

  if (loading) return <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin" /></div>;

  return (
    <div className="space-y-4">
      <div>
        <h1 className="text-2xl font-semibold">Leads</h1>
        <p className="text-sm text-muted-foreground">{leads.length} captured by Coral · {leads.filter((l) => l.status === "qualified").length} qualified</p>
      </div>

      <div className="flex flex-wrap gap-2">
        <Input placeholder="Search email or name…" value={filter} onChange={(e) => setFilter(e.target.value)} className="max-w-xs" />
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-44"><SelectValue /></SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            <SelectItem value="anonymous">Anonymous</SelectItem>
            <SelectItem value="qualifying">Qualifying</SelectItem>
            <SelectItem value="qualified">Qualified</SelectItem>
            <SelectItem value="contacted">Contacted</SelectItem>
            <SelectItem value="converted">Converted</SelectItem>
            <SelectItem value="lost">Lost</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Lead list */}
        <div className="lg:col-span-1 space-y-2 max-h-[70vh] overflow-y-auto pr-1">
          {filtered.map((l) => (
            <Card
              key={l.lead_id}
              onClick={() => setSelected(l)}
              className={`cursor-pointer hover:shadow-md transition ${selected?.lead_id === l.lead_id ? "border-primary" : ""}`}
            >
              <CardContent className="p-4 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-sm truncate">{l.name ?? l.email}</div>
                  <Badge className={STATUS_COLORS[l.status] ?? ""}>{l.status}</Badge>
                </div>
                <div className="text-xs text-muted-foreground truncate">{l.email}</div>
                <div className="flex flex-wrap gap-1 mt-1">
                  {l.vibe.slice(0, 2).map((v) => <Badge key={v} variant="outline" className="text-[10px]">{v}</Badge>)}
                  {l.island_interest.slice(0, 2).map((v) => <Badge key={v} variant="secondary" className="text-[10px]">{v}</Badge>)}
                </div>
                <div className="text-[10px] text-muted-foreground">{format(new Date(l.last_message_at), "dd MMM, HH:mm")}</div>
              </CardContent>
            </Card>
          ))}
          {filtered.length === 0 && <div className="text-sm text-muted-foreground p-4 text-center">No leads match.</div>}
        </div>

        {/* Detail */}
        <div className="lg:col-span-2">
          {!selected ? (
            <Card><CardContent className="p-12 text-center text-muted-foreground">Select a lead to view details.</CardContent></Card>
          ) : (
            <Card>
              <CardContent className="p-6 space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-semibold">{selected.name ?? selected.email}</h2>
                    <div className="text-sm text-muted-foreground mt-1 space-y-0.5">
                      <div className="flex items-center gap-2"><Mail size={12} />{selected.email}</div>
                      {selected.phone && <div className="flex items-center gap-2"><Phone size={12} />{selected.phone}</div>}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <Select value={selected.status} onValueChange={(v) => updateStatus(selected.lead_id, v)}>
                      <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="qualifying">Qualifying</SelectItem>
                        <SelectItem value="qualified">Qualified</SelectItem>
                        <SelectItem value="contacted">Contacted</SelectItem>
                        <SelectItem value="converted">Converted</SelectItem>
                        <SelectItem value="lost">Lost</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button size="icon" variant="ghost" onClick={() => deleteLead(selected.lead_id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm">
                  <Stat label="Budget" value={selected.detected_budget ? `₹${Number(selected.detected_budget).toLocaleString("en-IN")}` : "—"} />
                  <Stat label="Source" value={selected.source} />
                  <Stat label="Captured" value={format(new Date(selected.created_at), "dd MMM yy")} />
                  <Stat label="Messages" value={String(selected.conversation?.length ?? 0)} />
                </div>

                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Vibes</div>
                  <div className="flex flex-wrap gap-1">
                    {selected.vibe.length ? selected.vibe.map((v) => <Badge key={v} variant="outline">{v}</Badge>) : <span className="text-sm text-muted-foreground">None detected</span>}
                  </div>
                </div>

                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-1">Islands of interest</div>
                  <div className="flex flex-wrap gap-1">
                    {selected.island_interest.length ? selected.island_interest.map((v) => <Badge key={v} variant="secondary">{v}</Badge>) : <span className="text-sm text-muted-foreground">None detected</span>}
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <Button asChild size="sm" variant="outline">
                    <a href={`mailto:${selected.email}`}><Mail className="mr-2 h-3 w-3" />Email</a>
                  </Button>
                  {selected.phone && (
                    <Button asChild size="sm" variant="outline">
                      <a href={`https://wa.me/${selected.phone.replace(/\D/g, "")}`} target="_blank" rel="noopener noreferrer">
                        <MessageSquare className="mr-2 h-3 w-3" />WhatsApp <ExternalLink className="ml-1 h-3 w-3" />
                      </a>
                    </Button>
                  )}
                </div>

                {/* Conversation */}
                <div>
                  <div className="text-xs uppercase tracking-wider text-muted-foreground mb-2">Conversation</div>
                  <div className="max-h-80 overflow-y-auto space-y-2 p-3 rounded-lg bg-muted/30 border">
                    {(selected.conversation ?? []).map((m, i) => (
                      <div key={i} className={`text-sm ${m.role === "user" ? "text-foreground" : "text-muted-foreground"}`}>
                        <span className="font-medium">{m.role === "user" ? "Guest" : "Coral"}:</span> {m.content}
                      </div>
                    ))}
                    {!selected.conversation?.length && <div className="text-sm text-muted-foreground">No transcript stored.</div>}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="p-3 rounded-lg border bg-muted/20">
      <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="font-medium text-sm mt-0.5">{value}</div>
    </div>
  );
}