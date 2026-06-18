// Production-ready supplier connector interfaces.
// Adapters implement these contracts; internal/seeded data uses InternalSupplierAdapter.

export type SupplierResourceType = "ferry" | "hotel" | "cab" | "activity";

export type SupplierAvailability = {
  resourceId: string;
  resourceType: SupplierResourceType;
  availableUnits: number;
  pricePerUnit: number;
  currency: string;
  validFrom: string;
  validUntil: string;
  metadata?: Record<string, unknown>;
};

export type SupplierSyncResult = {
  supplier: string;
  resourceType: SupplierResourceType;
  synced: number;
  stale: number;
  errors: string[];
  syncedAt: string;
};

export interface SupplierAdapter {
  readonly name: string;
  readonly resourceTypes: SupplierResourceType[];
  fetchAvailability(resourceType: SupplierResourceType, date: string): Promise<SupplierAvailability[]>;
  healthCheck(): Promise<boolean>;
}
