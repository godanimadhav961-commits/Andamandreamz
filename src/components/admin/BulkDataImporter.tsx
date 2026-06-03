/**
 * BulkDataImporter — Admin component for importing ferry schedules and cab rates via CSV.
 *
 * Features:
 * - Strict client-side validation before any DB write
 * - Two import modes: Ferry Schedules | Cab Rates
 * - Template downloads with correct column headers
 * - Row-level error reporting
 * - Upsert to Supabase on success
 */
import { useState, useRef, useCallback } from "react";
import Papa from "papaparse";
import { Upload, Download, CheckCircle2, AlertTriangle, X, Loader2, FileText } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

type ImportMode = "ferry" | "cab";

interface ValidationError {
  row: number;
  field: string;
  message: string;
}

interface FerryRow {
  date: string;
  route: string;
  origin: string;
  destination: string;
  departure_time: string;
  arrival_time: string;
  operator: string;
  price: string;
  vessel_name?: string;
}

interface CabRow {
  island: string;
  from_location: string;
  to_location: string;
  vehicle_type: string;
  price_per_trip: string;
  effective_date: string;
}

const VALID_ISLANDS = ["Port Blair", "Havelock", "Neil"];
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const TIME_RE = /^\d{2}:\d{2}(:\d{2})?$/;

const FERRY_HEADERS = ["date", "route", "origin", "destination", "departure_time", "arrival_time", "operator", "price", "vessel_name"];
const CAB_HEADERS = ["island", "from_location", "to_location", "vehicle_type", "price_per_trip", "effective_date"];

const FERRY_TEMPLATE_ROWS = [
  ["2026-11-01", "PB-HVL", "Port Blair", "Havelock", "06:00", "09:30", "Makruzz", "1200", "MV Island Queen"],
  ["2026-11-01", "HVL-NL", "Havelock", "Neil", "10:00", "11:15", "Green Ocean", "750", "MV Coral"],
];
const CAB_TEMPLATE_ROWS = [
  ["Port Blair", "Airport", "Phoenix Bay Jetty", "sedan", "800", "2026-11-01"],
  ["Havelock", "Jetty", "Radhanagar Beach", "suv", "600", "2026-11-01"],
];

function downloadCsv(headers: string[], rows: string[][], filename: string) {
  const csvContent = [headers.join(","), ...rows.map((r) => r.map((v) => `"${v}"`).join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function validateFerry(rows: FerryRow[]): ValidationError[] {
  const errors: ValidationError[] = [];
  rows.forEach((row, i) => {
    const r = i + 2;
    if (!DATE_RE.test(row.date)) errors.push({ row: r, field: "date", message: `Invalid date format (expected YYYY-MM-DD), got: "${row.date}"` });
    if (!row.route?.trim()) errors.push({ row: r, field: "route", message: "Route is required (e.g. PB-HVL)" });
    if (!VALID_ISLANDS.includes(row.origin?.trim())) errors.push({ row: r, field: "origin", message: `Origin "${row.origin}" must be one of: ${VALID_ISLANDS.join(", ")}` });
    if (!VALID_ISLANDS.includes(row.destination?.trim())) errors.push({ row: r, field: "destination", message: `Destination "${row.destination}" must be one of: ${VALID_ISLANDS.join(", ")}` });
    if (!TIME_RE.test(row.departure_time)) errors.push({ row: r, field: "departure_time", message: `Invalid time format (expected HH:MM), got: "${row.departure_time}"` });
    if (!TIME_RE.test(row.arrival_time)) errors.push({ row: r, field: "arrival_time", message: `Invalid time format (expected HH:MM), got: "${row.arrival_time}"` });
    if (!row.operator?.trim()) errors.push({ row: r, field: "operator", message: "Operator name is required" });
    const price = parseFloat(row.price);
    if (isNaN(price) || price < 100 || price > 20000) errors.push({ row: r, field: "price", message: `Price must be between ₹100 and ₹20,000, got: "${row.price}"` });
  });
  return errors;
}

function validateCab(rows: CabRow[]): ValidationError[] {
  const errors: ValidationError[] = [];
  rows.forEach((row, i) => {
    const r = i + 2;
    if (!VALID_ISLANDS.includes(row.island?.trim())) errors.push({ row: r, field: "island", message: `Island "${row.island}" must be one of: ${VALID_ISLANDS.join(", ")}` });
    if (!row.from_location?.trim()) errors.push({ row: r, field: "from_location", message: "from_location is required" });
    if (!row.to_location?.trim()) errors.push({ row: r, field: "to_location", message: "to_location is required" });
    if (!["sedan", "suv", "tempo", "auto", "bike"].includes(row.vehicle_type?.toLowerCase())) errors.push({ row: r, field: "vehicle_type", message: `vehicle_type "${row.vehicle_type}" must be one of: sedan, suv, tempo, auto, bike` });
    const price = parseFloat(row.price_per_trip);
    if (isNaN(price) || price < 50 || price > 10000) errors.push({ row: r, field: "price_per_trip", message: `Price must be between ₹50 and ₹10,000, got: "${row.price_per_trip}"` });
    if (!DATE_RE.test(row.effective_date)) errors.push({ row: r, field: "effective_date", message: `Invalid effective_date (expected YYYY-MM-DD), got: "${row.effective_date}"` });
  });
  return errors;
}

export default function BulkDataImporter() {
  const [mode, setMode] = useState<ImportMode>("ferry");
  const [rows, setRows] = useState<FerryRow[] | CabRow[]>([]);
  const [errors, setErrors] = useState<ValidationError[]>([]);
  const [fileName, setFileName] = useState("");
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<{ success: number; skipped: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const reset = useCallback(() => {
    setRows([]);
    setErrors([]);
    setFileName("");
    setImportResult(null);
    if (inputRef.current) inputRef.current.value = "";
  }, []);

  const handleFile = useCallback(
    (file: File) => {
      if (!file.name.endsWith(".csv")) {
        toast.error("Please upload a .csv file.");
        return;
      }
      setFileName(file.name);
      setImportResult(null);
      setErrors([]);

      Papa.parse<Record<string, string>>(file, {
        header: true,
        skipEmptyLines: true,
        complete: (result) => {
          const parsed = result.data as FerryRow[] | CabRow[];
          if (parsed.length === 0) {
            setErrors([{ row: 1, field: "file", message: "CSV file is empty or has no data rows." }]);
            return;
          }

          const requiredHeaders = mode === "ferry" ? FERRY_HEADERS.slice(0, -1) : CAB_HEADERS;
          const actualHeaders = Object.keys(parsed[0]);
          const missingHeaders = requiredHeaders.filter((h) => !actualHeaders.includes(h));
          if (missingHeaders.length > 0) {
            setErrors([{
              row: 1,
              field: "headers",
              message: `Missing required columns: ${missingHeaders.join(", ")}. Download the template for the correct format.`,
            }]);
            return;
          }

          const validationErrors =
            mode === "ferry"
              ? validateFerry(parsed as FerryRow[])
              : validateCab(parsed as CabRow[]);

          setRows(parsed);
          setErrors(validationErrors);
        },
        error: (err) => {
          setErrors([{ row: 0, field: "parse", message: `CSV parse error: ${err.message}` }]);
        },
      });
    },
    [mode]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      const file = e.dataTransfer.files[0];
      if (file) handleFile(file);
    },
    [handleFile]
  );

  const handleImport = async () => {
    if (errors.length > 0 || rows.length === 0) return;
    setImporting(true);
    try {
      let upserted = 0;
      if (mode === "ferry") {
        const ferryRows = rows as FerryRow[];
        const payload = ferryRows.map((r) => ({
          schedule_date: r.date,
          route_code: r.route.trim().toUpperCase(),
          origin_island: r.origin.trim(),
          destination_island: r.destination.trim(),
          departure_time: r.departure_time,
          arrival_time: r.arrival_time,
          operator_name: r.operator.trim(),
          price_inr: parseFloat(r.price),
          vessel_name: r.vessel_name?.trim() || null,
        }));
        const { error } = await supabase.from("ferry_schedules").upsert(payload, { onConflict: "schedule_date,route_code,operator_name" });
        if (error) throw new Error(error.message);
        upserted = payload.length;
      } else {
        const cabRows = rows as CabRow[];
        const payload = cabRows.map((r) => ({
          island: r.island.trim(),
          from_location: r.from_location.trim(),
          to_location: r.to_location.trim(),
          vehicle_type: r.vehicle_type.toLowerCase().trim(),
          price_inr: parseFloat(r.price_per_trip),
          effective_from: r.effective_date,
        }));
        const { error } = await supabase.from("cab_rates").upsert(payload, { onConflict: "island,from_location,to_location,vehicle_type,effective_from" });
        if (error) throw new Error(error.message);
        upserted = payload.length;
      }
      setImportResult({ success: upserted, skipped: 0 });
      toast.success(`${upserted} records imported successfully.`);
      reset();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Import failed";
      toast.error(`Import failed: ${msg}`);
    } finally {
      setImporting(false);
    }
  };

  const validRows = rows.length > 0 && errors.length === 0;

  return (
    <Card className="border-border/40">
      <CardHeader className="pb-3">
        <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
          <CardTitle className="text-base flex items-center gap-2">
            <Upload size={18} className="text-primary" />
            Bulk Data Importer
          </CardTitle>
          <div className="flex gap-2">
            <Button
              size="sm"
              variant="outline"
              className="text-xs"
              onClick={() => downloadCsv(FERRY_HEADERS, FERRY_TEMPLATE_ROWS, "ferry-schedule-template.csv")}
            >
              <Download size={13} className="mr-1" />
              Ferry Template
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="text-xs"
              onClick={() => downloadCsv(CAB_HEADERS, CAB_TEMPLATE_ROWS, "cab-rates-template.csv")}
            >
              <Download size={13} className="mr-1" />
              Cab Template
            </Button>
          </div>
        </div>

        {/* Mode toggle */}
        <div className="flex gap-2 mt-2">
          {(["ferry", "cab"] as ImportMode[]).map((m) => (
            <button
              key={m}
              onClick={() => { setMode(m); reset(); }}
              className={cn(
                "px-4 py-1.5 rounded-full text-xs font-semibold transition-all",
                mode === m
                  ? "bg-primary text-primary-foreground shadow"
                  : "bg-muted text-muted-foreground hover:bg-muted/80"
              )}
            >
              {m === "ferry" ? "Ferry Schedules" : "Cab Rates"}
            </button>
          ))}
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Drop zone */}
        <div
          onDrop={handleDrop}
          onDragOver={(e) => e.preventDefault()}
          className="border-2 border-dashed border-border/50 rounded-xl p-6 text-center cursor-pointer hover:border-primary/50 hover:bg-primary/5 transition-all"
          onClick={() => inputRef.current?.click()}
        >
          <input
            ref={inputRef}
            type="file"
            accept=".csv"
            className="hidden"
            onChange={(e) => e.target.files?.[0] && handleFile(e.target.files[0])}
          />
          <FileText size={32} className="mx-auto mb-2 text-muted-foreground/50" />
          {fileName ? (
            <p className="text-sm font-medium text-foreground">{fileName}</p>
          ) : (
            <p className="text-sm text-muted-foreground">
              Drop a .csv file here or <span className="text-primary font-medium">click to browse</span>
            </p>
          )}
          <p className="text-xs text-muted-foreground/60 mt-1">
            {mode === "ferry" ? "Required columns: date, route, origin, destination, departure_time, arrival_time, operator, price" : "Required columns: island, from_location, to_location, vehicle_type, price_per_trip, effective_date"}
          </p>
        </div>

        {/* Parse result summary */}
        {rows.length > 0 && (
          <div className="flex items-center gap-3 text-sm">
            <Badge variant={errors.length > 0 ? "destructive" : "default"} className="text-xs">
              {rows.length} rows parsed
            </Badge>
            {errors.length === 0 ? (
              <span className="text-green-600 flex items-center gap-1 text-xs font-medium">
                <CheckCircle2 size={14} /> All rows valid — ready to import
              </span>
            ) : (
              <span className="text-destructive flex items-center gap-1 text-xs font-medium">
                <AlertTriangle size={14} /> {errors.length} validation error{errors.length > 1 ? "s" : ""} — fix before importing
              </span>
            )}
            <button onClick={reset} className="ml-auto text-muted-foreground hover:text-foreground">
              <X size={14} />
            </button>
          </div>
        )}

        {/* Validation errors */}
        {errors.length > 0 && (
          <div className="rounded-xl bg-destructive/8 border border-destructive/20 p-4 space-y-1.5 max-h-64 overflow-y-auto">
            <p className="text-xs font-semibold text-destructive mb-2 flex items-center gap-1">
              <AlertTriangle size={13} /> Validation Errors — no data has been written
            </p>
            {errors.map((e, i) => (
              <div key={i} className="text-xs text-destructive/90 font-mono">
                <span className="font-bold">Row {e.row}</span> [{e.field}]: {e.message}
              </div>
            ))}
          </div>
        )}

        {/* Import success */}
        {importResult && (
          <div className="rounded-xl bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900 p-4 flex items-center gap-2 text-sm text-green-700 dark:text-green-400">
            <CheckCircle2 size={16} />
            <span>
              <strong>{importResult.success}</strong> records imported to Supabase successfully.
            </span>
          </div>
        )}

        {/* Import button */}
        <div className="flex justify-end">
          <Button
            size="sm"
            disabled={!validRows || importing}
            onClick={handleImport}
            className="min-w-[140px]"
          >
            {importing ? (
              <><Loader2 size={14} className="animate-spin mr-2" />Importing…</>
            ) : (
              <><Upload size={14} className="mr-2" />Import {rows.length > 0 ? `${rows.length} Rows` : ""}</>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
