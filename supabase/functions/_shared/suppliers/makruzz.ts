import type { SupplierAdapter, SupplierAvailability, SupplierResourceType } from "./types.ts";

/**
 * Makruzz ferry API adapter (production interface).
 * Set MAKRUZZ_API_KEY + MAKRUZZ_API_BASE_URL to enable live sync.
 * Falls back to empty results when credentials are absent.
 */
export class MakruzzAdapter implements SupplierAdapter {
  readonly name = "makruzz";
  readonly resourceTypes: SupplierResourceType[] = ["ferry"];

  private baseUrl(): string {
    return Deno.env.get("MAKRUZZ_API_BASE_URL") ?? "https://api.makruzz.com/v1";
  }

  private apiKey(): string | undefined {
    return Deno.env.get("MAKRUZZ_API_KEY");
  }

  async healthCheck(): Promise<boolean> {
    const key = this.apiKey();
    if (!key) return false;
    try {
      const res = await fetch(`${this.baseUrl()}/health`, {
        headers: { Authorization: `Bearer ${key}` },
        signal: AbortSignal.timeout(5000),
      });
      return res.ok;
    } catch {
      return false;
    }
  }

  async fetchAvailability(_resourceType: SupplierResourceType, date: string): Promise<SupplierAvailability[]> {
    const key = this.apiKey();
    if (!key) return [];

    const res = await fetch(`${this.baseUrl()}/schedules?date=${date}`, {
      headers: { Authorization: `Bearer ${key}` },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];

    const data = await res.json();
    const schedules = data?.schedules ?? data?.data ?? [];

    return schedules.map((s: Record<string, unknown>) => ({
      resourceId: String(s.schedule_id ?? s.id),
      resourceType: "ferry" as const,
      availableUnits: Number(s.available_seats ?? s.seats ?? 0),
      pricePerUnit: Number(s.price ?? s.base_price ?? 0),
      currency: "INR",
      validFrom: date,
      validUntil: date,
      metadata: { operator: "makruzz", route: s.route_name },
    }));
  }
}
