import { useEffect } from "react";
import { RefreshCw, AlertTriangle, Package } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useInventoryAudit } from "@/hooks/useItinerary";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export default function InventoryAuditPage() {
  const { rows, loading, fetch } = useInventoryAudit();
  const { toast } = useToast();

  useEffect(() => { fetch(); }, [fetch]);

  const staleCount = rows.filter((r) => r.is_stale).length;

  const triggerSync = async () => {
    const { error } = await supabase.functions.invoke("sync-supplier-inventory");
    if (error) {
      toast({ title: "Sync failed", description: error.message, variant: "destructive" });
    } else {
      toast({ title: "Inventory sync started" });
      fetch();
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold">Inventory Audit</h1>
          <p className="text-sm text-muted-foreground">
            Live supplier sync status · {staleCount} stale resource(s)
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={triggerSync} className="gap-1">
          <RefreshCw className="h-3.5 w-3.5" /> Sync suppliers
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm flex items-center gap-2">
            <Package className="h-4 w-4" /> Inventory sovereignty
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-sm text-muted-foreground">Loading…</p>
          ) : rows.length === 0 ? (
            <p className="text-sm text-muted-foreground">No inventory data.</p>
          ) : (
            <div className="space-y-2">
              {rows.map((row) => (
                <div
                  key={`${row.resource_type}-${row.resource_id}`}
                  className="flex items-center justify-between rounded-lg border p-3 text-sm"
                >
                  <div>
                    <span className="font-medium capitalize">{row.resource_type}</span>
                    <span className="text-muted-foreground ml-2">{row.available_units} units</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {row.is_stale && (
                      <Badge variant="destructive" className="gap-1">
                        <AlertTriangle className="h-3 w-3" /> Stale
                      </Badge>
                    )}
                    <span className="text-xs text-muted-foreground">
                      Updated {new Date(row.last_updated).toLocaleString()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
