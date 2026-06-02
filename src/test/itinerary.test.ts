import { describe, it, expect } from "vitest";
import { 
  generateItinerary, 
  recalculateCabPickups, 
  validateItineraryRules, 
  MOCK_FERRIES,
  MOCK_HOTELS,
  MOCK_CABS,
  type ItinerarySegment
} from "../lib/itineraryEngine";

describe("Itinerary Engine Unit Tests", () => {
  const inputBase = {
    islands: ["port-blair", "havelock", "neil"],
    startDate: "2026-06-10",
    endDate: "2026-06-14",
    travelerCount: 2,
    hotelTier: "4-star" as const,
    activities: ["scuba", "snorkeling"]
  };

  it("should generate a valid Port Blair -> Havelock -> Neil -> Port Blair circuit", async () => {
    const itinerary = await generateItinerary(inputBase, { ferries: MOCK_FERRIES, hotels: MOCK_HOTELS, cabs: MOCK_CABS });
    
    expect(itinerary.start_date).toBe("2026-06-10");
    expect(itinerary.end_date).toBe("2026-06-14");
    expect(itinerary.traveler_count).toBe(2);
    
    // Check key segments are present
    const segmentTypes = itinerary.segments.map(s => s.segment_type);
    expect(segmentTypes).toContain("ferry");
    expect(segmentTypes).toContain("hotel_checkin");
    expect(segmentTypes).toContain("cab");
    expect(segmentTypes).toContain("activity");

    // Check islands order
    const firstSegment = itinerary.segments[0];
    expect(firstSegment.origin_island_code).toBe("PB");
  });

  it("should adjust cab pickup times if same-day ferry departure shifts (ferry delay recalculation)", () => {
    // Arrange: Create a mock itinerary where ferry shifts from 08:00 to 09:30
    const segments: ItinerarySegment[] = [
      {
        segment_type: "cab",
        origin_island_code: "PB",
        destination_island_code: "PB",
        start_time: "2026-06-11T07:00:00Z",
        end_time: "2026-06-11T08:00:00Z",
        details: { title: "Transfer to Jetty" },
        sort_order: 1
      },
      {
        segment_type: "ferry",
        origin_island_code: "PB",
        destination_island_code: "HL",
        start_time: "2026-06-11T09:30:00Z", // shifted departure
        end_time: "2026-06-11T11:00:00Z",
        details: { title: "Ferry to Havelock" },
        sort_order: 2
      }
    ];

    // Act: Run recalculation
    recalculateCabPickups(segments);

    // Assert: Check that cab end time is exactly 60 minutes before 09:30 (i.e. 08:30)
    expect(segments[0].end_time).toBe("2026-06-11T08:30:00.000Z");
    expect(segments[0].start_time).toBe("2026-06-11T07:30:00.000Z");
  });

  it("should flag a warning when a hotel check-in is scheduled before ferry arrival", () => {
    const segments: ItinerarySegment[] = [
      {
        segment_type: "ferry",
        origin_island_code: "PB",
        destination_island_code: "HL",
        start_time: "2026-06-11T08:00:00Z",
        end_time: "2026-06-11T09:30:00Z",
        details: { title: "Ferry to Havelock" },
        sort_order: 1
      },
      {
        segment_type: "hotel_checkin",
        origin_island_code: "HL",
        destination_island_code: "HL",
        start_time: "2026-06-11T09:00:00Z", // check-in before ferry arrival (09:30)
        end_time: "2026-06-12T11:00:00Z",
        details: { title: "Hotel Check-in", hotel_name: "Barefoot" },
        sort_order: 2
      }
    ];

    const warnings: string[] = [];
    validateItineraryRules(segments, warnings);

    expect(warnings.some(w => w.includes("Hotel check-in at 'Barefoot' is scheduled before ferry arrival"))).toBe(true);
    expect(segments[1].details.warning).toBe("Check-in scheduled before ferry arrival!");
  });

  it("should flag a warning when a cab pickup is scheduled before ferry arrival", () => {
    const segments: ItinerarySegment[] = [
      {
        segment_type: "ferry",
        origin_island_code: "PB",
        destination_island_code: "HL",
        start_time: "2026-06-11T08:00:00Z",
        end_time: "2026-06-11T09:30:00Z",
        details: { title: "Ferry to Havelock" },
        sort_order: 1
      },
      {
        segment_type: "cab",
        origin_island_code: "HL",
        destination_island_code: "HL",
        start_time: "2026-06-11T09:15:00Z", // cab pickup before ferry arrival (09:30)
        end_time: "2026-06-11T10:15:00Z",
        details: { title: "Jetty Pickup Transfer" },
        sort_order: 2
      }
    ];

    const warnings: string[] = [];
    validateItineraryRules(segments, warnings);

    expect(warnings.some(w => w.includes("Cab pickup 'Jetty Pickup Transfer' is scheduled before ferry docks"))).toBe(true);
    expect(segments[1].details.warning).toBe("Cab scheduled before ferry docks!");
  });

  it("should report a warning when a ferry schedule is missing", async () => {
    const emptyFerries: any[] = []; // force missing ferry schedule
    const itinerary = await generateItinerary(inputBase, {
      ferries: emptyFerries,
      hotels: MOCK_HOTELS,
      cabs: MOCK_CABS
    });

    expect(itinerary.warnings.some(w => w.includes("No ferry schedules found"))).toBe(true);
  });

  it("should report an alert for overlapping segments", () => {
    const segments: ItinerarySegment[] = [
      {
        segment_type: "cab",
        origin_island_code: "PB",
        destination_island_code: "PB",
        start_time: "2026-06-10T10:00:00Z",
        end_time: "2026-06-10T11:00:00Z",
        details: { title: "Port Blair Tour" },
        sort_order: 1
      },
      {
        segment_type: "activity",
        origin_island_code: "PB",
        destination_island_code: "PB",
        start_time: "2026-06-10T10:30:00Z", // overlapping
        end_time: "2026-06-10T12:00:00Z",
        details: { title: "Cellular Jail Visit" },
        sort_order: 2
      }
    ];

    const warnings: string[] = [];
    validateItineraryRules(segments, warnings);

    expect(warnings.some(w => w.includes("Overlap conflict"))).toBe(true);
  });
});
