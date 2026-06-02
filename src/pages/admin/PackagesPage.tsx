import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { Loader2, Plus, Pencil, Trash2 } from "lucide-react";

type Pkg = {
  package_id: string;
  package_name: string;
  description: string | null;
  duration_days: number;
  price: number;
  deposit_percentage: number;
  max_capacity: number | null;
  image_url: string | null;
  highlights: string[];
  included_activities: string[];
  available_dates_start: string | null;
  available_dates_end: string | null;
  is_active: boolean;
};

const empty: Partial<Pkg> = {
  package_name: "",
  description: "",
  duration_days: 5,
  price: 100000,
  deposit_percentage: 50,
  max_capacity: 2,
  image_url: "",
  highlights: [],
  included_activities: [],
  available_dates_start: "",
  available_dates_end: "",
  is_active: true,
};

export default function PackagesPage() {
  const { toast } = useToast();
  const [packages, setPackages] = useState<Pkg[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Pkg> | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function load() {
    setLoading(true);
    const { data, error } = await supabase.from("packages").select("*").order("created_at", { ascending: false });
    if (error) toast({ title: "Failed to load", description: error.message, variant: "destructive" });
    setPackages((data ?? []) as Pkg[]);
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  async function save() {
    if (!editing) return;
    if (!editing.package_name || !editing.price || !editing.duration_days) {
      toast({ title: "Missing fields", description: "Name, price, and duration are required.", variant: "destructive" });
      return;
    }
    setSaving(true);
    const payload = {
      package_name: editing.package_name,
      description: editing.description ?? null,
      duration_days: Number(editing.duration_days),
      price: Number(editing.price),
      deposit_percentage: Number(editing.deposit_percentage ?? 50),
      max_capacity: editing.max_capacity ? Number(editing.max_capacity) : null,
      image_url: editing.image_url ?? null,
      highlights: editing.highlights ?? [],
      included_activities: editing.included_activities ?? [],
      available_dates_start: editing.available_dates_start || null,
      available_dates_end: editing.available_dates_end || null,
      is_active: editing.is_active ?? true,
    };
    const { error } = editing.package_id
      ? await supabase.from("packages").update(payload).eq("package_id", editing.package_id)
      : await supabase.from("packages").insert(payload);
    setSaving(false);
    if (error) { toast({ title: "Save failed", description: error.message, variant: "destructive" }); return; }
    toast({ title: editing.package_id ? "Package updated" : "Package created" });
    setEditing(null);
    load();
  }

  async function confirmDelete() {
    if (!deleteId) return;
    const { error } = await supabase.from("packages").delete().eq("package_id", deleteId);
    if (error) toast({ title: "Delete failed", description: error.message, variant: "destructive" });
    else toast({ title: "Package deleted" });
    setDeleteId(null);
    load();
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Packages</h1>
        <Button onClick={() => setEditing({ ...empty })}><Plus className="mr-2 h-4 w-4" />Add package</Button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center p-12"><Loader2 className="h-6 w-6 animate-spin" /></div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {packages.map((p) => (
            <Card key={p.package_id} className="overflow-hidden">
              {p.image_url && <img src={p.image_url} alt={p.package_name} className="h-40 w-full object-cover" loading="lazy" />}
              <CardHeader>
                <CardTitle className="text-lg">{p.package_name}</CardTitle>
              </CardHeader>
              <CardContent className="text-sm space-y-1">
                <div>₹{Number(p.price).toLocaleString("en-IN")}</div>
                <div className="text-muted-foreground">{p.duration_days} days · capacity {p.max_capacity ?? "—"}</div>
                {!p.is_active && <div className="text-xs text-destructive">Inactive</div>}
              </CardContent>
              <CardFooter className="gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(p)}><Pencil className="mr-1 h-3 w-3" />Edit</Button>
                <Button size="sm" variant="destructive" onClick={() => setDeleteId(p.package_id)}><Trash2 className="mr-1 h-3 w-3" />Delete</Button>
              </CardFooter>
            </Card>
          ))}
          {packages.length === 0 && <div className="text-muted-foreground">No packages yet. Click "Add package".</div>}
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          {editing && (
            <>
              <DialogHeader>
                <DialogTitle>{editing.package_id ? "Edit package" : "New package"}</DialogTitle>
              </DialogHeader>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-2 sm:col-span-2">
                  <Label>Name</Label>
                  <Input value={editing.package_name ?? ""} onChange={(e) => setEditing({ ...editing, package_name: e.target.value })} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Description</Label>
                  <Textarea value={editing.description ?? ""} onChange={(e) => setEditing({ ...editing, description: e.target.value })} rows={3} />
                </div>
                <div className="space-y-2">
                  <Label>Duration (days)</Label>
                  <Input type="number" min={1} value={editing.duration_days ?? ""} onChange={(e) => setEditing({ ...editing, duration_days: Number(e.target.value) })} />
                </div>
                <div className="space-y-2">
                  <Label>Total price (₹)</Label>
                  <Input type="number" min={0} value={editing.price ?? ""} onChange={(e) => setEditing({ ...editing, price: Number(e.target.value) })} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Deposit: {editing.deposit_percentage ?? 50}%</Label>
                  <Slider min={25} max={100} step={5} value={[editing.deposit_percentage ?? 50]} onValueChange={(v) => setEditing({ ...editing, deposit_percentage: v[0] })} />
                </div>
                <div className="space-y-2">
                  <Label>Max capacity</Label>
                  <Input type="number" min={1} value={editing.max_capacity ?? ""} onChange={(e) => setEditing({ ...editing, max_capacity: Number(e.target.value) })} />
                </div>
                <div className="space-y-2">
                  <Label>Image URL</Label>
                  <Input value={editing.image_url ?? ""} onChange={(e) => setEditing({ ...editing, image_url: e.target.value })} />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Highlights (one per line)</Label>
                  <Textarea
                    value={(editing.highlights ?? []).join("\n")}
                    onChange={(e) => setEditing({ ...editing, highlights: e.target.value.split("\n").filter(Boolean) })}
                    rows={3}
                  />
                </div>
                <div className="space-y-2 sm:col-span-2">
                  <Label>Included activities (one per line)</Label>
                  <Textarea
                    value={(editing.included_activities ?? []).join("\n")}
                    onChange={(e) => setEditing({ ...editing, included_activities: e.target.value.split("\n").filter(Boolean) })}
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Available from</Label>
                  <Input type="date" value={editing.available_dates_start ?? ""} onChange={(e) => setEditing({ ...editing, available_dates_start: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Available to</Label>
                  <Input type="date" value={editing.available_dates_end ?? ""} onChange={(e) => setEditing({ ...editing, available_dates_end: e.target.value })} />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditing(null)}>Cancel</Button>
                <Button onClick={save} disabled={saving}>
                  {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Save
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!deleteId} onOpenChange={(o) => !o && setDeleteId(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this package?</AlertDialogTitle>
            <AlertDialogDescription>This cannot be undone. Existing bookings will keep their reference but the package will disappear from the site.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>Delete</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}