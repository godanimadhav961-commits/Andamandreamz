import { supabase } from "@/integrations/supabase/client";

export interface ItineraryInput {
  islands: string[]; // e.g. ['port-blair', 'havelock', 'neil']
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  travelerCount: number;
  hotelTier: '3-star' | '4-star' | '5-star' | 'boutique';
  activities: string[]; // e.g. ['scuba', 'snorkeling']
  ferryPreference?: string;
  cabPreference?: string;
}

export interface ItinerarySegment {
  segment_type: 'ferry' | 'cab' | 'hotel_checkin' | 'activity' | 'custom';
  origin_island_code: 'PB' | 'HL' | 'NL';
  destination_island_code: 'PB' | 'HL' | 'NL';
  start_time: string; // ISO
  end_time: string; // ISO
  details: {
    title: string;
    description?: string;
    operator_name?: string;
    vessel_name?: string;
    price?: number;
    ferry_schedule_id?: string;
    hotel_id?: string;
    hotel_name?: string;
    cab_id?: string;
    vehicle_type?: string;
    activity_id?: string;
    warning?: string;
  };
  sort_order: number;
}

export interface GeneratedItinerary {
  start_date: string;
  end_date: string;
  traveler_count: number;
  hotel_tier: string;
  total_price: number;
  segments: ItinerarySegment[];
  warnings: string[];
}

// Map UI names to DB codes
const ISLAND_MAP: Record<string, 'PB' | 'HL' | 'NL'> = {
  'port-blair': 'PB',
  'havelock': 'HL',
  'neil': 'NL',
  'PB': 'PB',
  'HL': 'HL',
  'NL': 'NL'
};

const ISLAND_NAMES: Record<'PB' | 'HL' | 'NL', string> = {
  'PB': 'Port Blair',
  'HL': 'Havelock Island',
  'NL': 'Neil Island'
};

// Fallback Mock Data for testing or DB failures
export const MOCK_FERRIES = [
  { ferry_schedule_id: "fs-1", origin: "PB", destination: "HL", departure: "08:00:00", arrival: "09:30:00", operator: "Makruzz", vessel: "Makruzz Gold", price: 1200 },
  { ferry_schedule_id: "fs-2", origin: "HL", destination: "NL", departure: "11:00:00", arrival: "12:00:00", operator: "Makruzz", vessel: "Makruzz Gold", price: 1000 },
  { ferry_schedule_id: "fs-3", origin: "NL", destination: "PB", departure: "15:00:00", arrival: "16:15:00", operator: "Green Ocean", vessel: "Green Ocean 1", price: 950 },
  { ferry_schedule_id: "fs-4", origin: "HL", destination: "PB", departure: "16:00:00", arrival: "17:30:00", operator: "Makruzz", vessel: "Makruzz Gold", price: 1200 }
];

export const MOCK_HOTELS = [
  { hotel_id: "h-1", name: "Sea Shell Port Blair", island: "PB", tier: "4-star", price: 6500 },
  { hotel_id: "h-2", name: "Barefoot at Havelock", island: "HL", tier: "5-star", price: 14500 },
  { hotel_id: "h-3", name: "Summer Sands Neil", island: "NL", tier: "3-star", price: 4200 }
];

export const MOCK_CABS = [
  { cab_id: "c-1", island: "PB", operator: "Fiesta Cabs PB 1", type: "SUV", price: 1500 },
  { cab_id: "c-2", island: "HL", operator: "Fiesta Cabs HL 1", type: "Sedan", price: 1200 },
  { cab_id: "c-3", island: "NL", operator: "Fiesta Cabs NL 1", type: "Sedan", price: 1000 }
];

export async function generateItinerary(
  input: ItineraryInput,
  mocks?: {
    ferries?: any[];
    hotels?: any[];
    cabs?: any[];
  }
): Promise<GeneratedItinerary> {
  const warnings: string[] = [];
  const segments: ItinerarySegment[] = [];
  let totalPrice = 0;

  // Resolve inputs
  const rawIslands = input.islands.map(i => ISLAND_MAP[i.toLowerCase()]).filter(Boolean);
  if (rawIslands.length === 0) {
    throw new Error("Invalid or empty island selection");
  }

  // Ensure Port Blair is entry and exit point
  if (rawIslands[0] !== 'PB') {
    rawIslands.unshift('PB');
    warnings.push("All trips must begin at Port Blair. Port Blair has been prepended to your itinerary.");
  }
  if (rawIslands[rawIslands.length - 1] !== 'PB') {
    rawIslands.push('PB');
    warnings.push("All trips must exit from Port Blair. Port Blair has been appended to your itinerary.");
  }

  const startDate = new Date(input.startDate);
  const endDate = new Date(input.endDate);
  const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;

  if (totalDays <= 0) {
    throw new Error("End date must be on or after start date");
  }

  // Fetch catalog data
  let ferries = mocks?.ferries;
  let hotels = mocks?.hotels;
  let cabs = mocks?.cabs;

  if (!mocks) {
    try {
      const [fRes, hRes, cRes] = await Promise.all([
        supabase.from("ferry_schedules").select("*, ferry_services(*), routes(*)"),
        supabase.from("hotels").select("*"),
        supabase.from("cabs").select("*")
      ]);
      ferries = fRes.data?.map(f => ({
        ferry_schedule_id: f.ferry_schedule_id,
        origin: ISLAND_MAP[f.routes.origin_island_id] || f.routes.origin_island_id,
        destination: ISLAND_MAP[f.routes.destination_island_id] || f.routes.destination_island_id,
        departure: f.departure_time,
        arrival: f.arrival_time,
        operator: f.ferry_services.operator_name,
        vessel: f.ferry_services.vessel_name,
        price: Number(f.price_premium)
      })) || [];

      hotels = hRes.data?.map(h => ({
        hotel_id: h.hotel_id,
        name: h.name,
        island: ISLAND_MAP[h.island_id] || h.island_id,
        star_rating: h.star_rating,
        price: Number(h.base_price_per_night)
      })) || [];

      cabs = cRes.data?.map(c => ({
        cab_id: c.cab_id,
        island: ISLAND_MAP[c.island_id] || c.island_id,
        operator: c.operator_name,
        type: c.vehicle_type,
        price: 1500 // standard local cab fee
      })) || [];
    } catch (e) {
      console.warn("Failed to fetch from DB, falling back to mocks for generation", e);
      ferries = MOCK_FERRIES;
      hotels = MOCK_HOTELS;
      cabs = MOCK_CABS;
    }
  }

  // Fallback to mocks if arrays are empty and no mocks were explicitly provided
  if (!mocks) {
    if (!ferries || ferries.length === 0) ferries = MOCK_FERRIES;
    if (!hotels || hotels.length === 0) hotels = MOCK_HOTELS;
    if (!cabs || cabs.length === 0) cabs = MOCK_CABS;
  }

  // Distribute days across selected islands
  // PB -> HL -> NL -> PB
  const islandSequence: ('PB' | 'HL' | 'NL')[] = [];
  rawIslands.forEach(code => {
    if (islandSequence.length === 0 || islandSequence[islandSequence.length - 1] !== code) {
      islandSequence.push(code as any);
    }
  });

  // Calculate stays per island
  const stays: Record<'PB' | 'HL' | 'NL', number> = { PB: 0, HL: 0, NL: 0 };
  const islandStaysCount = islandSequence.length;
  const baseStays = Math.floor((totalDays - 1) / islandStaysCount);
  let remainder = (totalDays - 1) % islandStaysCount;

  islandSequence.forEach(code => {
    stays[code] = baseStays + (remainder > 0 ? 1 : 0);
    remainder--;
  });

  // Build Day by Day
  const currentDate = new Date(startDate);
  let sortOrder = 1;
  let currentIsland: 'PB' | 'HL' | 'NL' = 'PB';

  // 1. Day 1: Arrival & Local PB
  const d1Str = currentDate.toISOString().slice(0, 10);
  const cabArrival: ItinerarySegment = {
    segment_type: 'cab',
    origin_island_code: 'PB',
    destination_island_code: 'PB',
    start_time: `${d1Str}T09:00:00Z`,
    end_time: `${d1Str}T10:00:00Z`,
    details: {
      title: "Airport Pickup & Hotel Transfer",
      description: "Driver will meet you at the Port Blair airport exit gate.",
      operator_name: cabs.find(c => c.island === 'PB')?.operator || "Fiesta Cabs PB",
      vehicle_type: input.cabPreference || "SUV",
      cab_id: cabs.find(c => c.island === 'PB')?.cab_id || "c-1",
      price: 1500
    },
    sort_order: sortOrder++
  };
  segments.push(cabArrival);
  totalPrice += cabArrival.details.price || 0;

  const pbHotel = hotels.find(h => h.island === 'PB') || hotels[0];
  const hotelStay1: ItinerarySegment = {
    segment_type: 'hotel_checkin',
    origin_island_code: 'PB',
    destination_island_code: 'PB',
    start_time: `${d1Str}T12:00:00Z`,
    end_time: `${d1Str}T18:00:00Z`, // checkout date will be computed later based on stay nights
    details: {
      title: `Hotel Check-in: ${pbHotel.name}`,
      hotel_id: pbHotel.hotel_id,
      hotel_name: pbHotel.name,
      price: pbHotel.price
    },
    sort_order: sortOrder++
  };
  
  // Track checkin segment references
  const hotelCheckinSegments: Record<'PB' | 'HL' | 'NL', ItinerarySegment | null> = { PB: hotelStay1, HL: null, NL: null };
  const hotelNights: Record<'PB' | 'HL' | 'NL', number> = { PB: 0, HL: 0, NL: 0 };
  
  segments.push(hotelStay1);
  hotelNights['PB']++;
  totalPrice += pbHotel.price;

  // Add Day 1 activity: Cellular Jail
  const cellularJail: ItinerarySegment = {
    segment_type: 'activity',
    origin_island_code: 'PB',
    destination_island_code: 'PB',
    start_time: `${d1Str}T16:00:00Z`,
    end_time: `${d1Str}T18:30:00Z`,
    details: {
      title: "Cellular Jail Tour & Sound/Light Show",
      description: "Historic colonial prison tour followed by light and sound show."
    },
    sort_order: sortOrder++
  };
  segments.push(cellularJail);

  // 2. Loop through subsequent days
  let islandIndex = 0;
  for (let day = 2; day <= totalDays; day++) {
    currentDate.setDate(currentDate.getDate() + 1);
    const dateStr = currentDate.toISOString().slice(0, 10);
    const prevIsland = currentIsland;

    // Check if we need to transfer to next island
    let needsTransfer = false;
    if (islandIndex < islandSequence.length - 1) {
      const daysSpentOnCurrent = Math.max(1, stays[currentIsland]);
      // Calculate how many days we've spent in current island
      let daysSpent = 0;
      segments.forEach(s => {
        if (new Date(s.start_time).toDateString() === currentDate.toDateString()) return;
        if (s.origin_island_code === currentIsland) daysSpent++;
      });

      if (daysSpent >= daysSpentOnCurrent) {
        islandIndex++;
        currentIsland = islandSequence[islandIndex];
        needsTransfer = true;
      }
    }

    if (needsTransfer) {
      // Create transfer segments
      // A. Cab to Jetty
      const cabToJetty: ItinerarySegment = {
        segment_type: 'cab',
        origin_island_code: prevIsland,
        destination_island_code: prevIsland,
        start_time: `${dateStr}T06:30:00Z`,
        end_time: `${dateStr}T07:30:00Z`,
        details: {
          title: "Transfer to Jetty",
          operator_name: cabs.find(c => c.island === prevIsland)?.operator,
          cab_id: cabs.find(c => c.island === prevIsland)?.cab_id,
          price: 1000
        },
        sort_order: sortOrder++
      };
      segments.push(cabToJetty);
      totalPrice += cabToJetty.details.price || 0;

      // B. Ferry Segment
      const ferrySched = ferries.find(f => f.origin === prevIsland && f.destination === currentIsland);
      if (!ferrySched) {
        warnings.push(`No ferry schedules found between ${ISLAND_NAMES[prevIsland]} and ${ISLAND_NAMES[currentIsland]} for day ${day}.`);
        // Fallback segment to prevent crash
        const mockFerry: ItinerarySegment = {
          segment_type: 'ferry',
          origin_island_code: prevIsland,
          destination_island_code: currentIsland,
          start_time: `${dateStr}T08:00:00Z`,
          end_time: `${dateStr}T09:30:00Z`,
          details: {
            title: `Ferry from ${ISLAND_NAMES[prevIsland]} to ${ISLAND_NAMES[currentIsland]} (UNSCHEDULED)`,
            price: 1200
          },
          sort_order: sortOrder++
        };
        segments.push(mockFerry);
        totalPrice += 1200;
      } else {
        const ferry: ItinerarySegment = {
          segment_type: 'ferry',
          origin_island_code: prevIsland,
          destination_island_code: currentIsland,
          start_time: `${dateStr}T${ferrySched.departure}Z`,
          end_time: `${dateStr}T${ferrySched.arrival}Z`,
          details: {
            title: `${ferrySched.operator} Cruise to ${ISLAND_NAMES[currentIsland]}`,
            operator_name: ferrySched.operator,
            vessel_name: ferrySched.vessel,
            ferry_schedule_id: ferrySched.ferry_schedule_id,
            price: ferrySched.price * input.travelerCount
          },
          sort_order: sortOrder++
        };
        segments.push(ferry);
        totalPrice += ferry.details.price || 0;
      }

      // C. Cab from Jetty to new Hotel
      const arrivalFerry = segments[segments.length - 1];
      const arrivalTime = new Date(arrivalFerry.end_time).getUTCHours();
      const arrivalMin = new Date(arrivalFerry.end_time).getUTCMinutes();
      const pickupHour = arrivalTime;
      const pickupMinStr = arrivalMin.toString().padStart(2, '0');

      const cabFromJetty: ItinerarySegment = {
        segment_type: 'cab',
        origin_island_code: currentIsland,
        destination_island_code: currentIsland,
        start_time: `${dateStr}T${pickupHour}:${pickupMinStr}:00Z`,
        end_time: `${dateStr}T${pickupHour + 1}:${pickupMinStr}:00Z`,
        details: {
          title: "Jetty Pickup & Hotel Transfer",
          operator_name: cabs.find(c => c.island === currentIsland)?.operator,
          cab_id: cabs.find(c => c.island === currentIsland)?.cab_id,
          price: 1200
        },
        sort_order: sortOrder++
      };
      segments.push(cabFromJetty);
      totalPrice += cabFromJetty.details.price || 0;

      // D. Hotel Check-in
      const isldHotel = hotels.find(h => h.island === currentIsland) || hotels[0];
      const hotelStay: ItinerarySegment = {
        segment_type: 'hotel_checkin',
        origin_island_code: currentIsland,
        destination_island_code: currentIsland,
        start_time: `${dateStr}T13:00:00Z`,
        end_time: `${dateStr}T18:00:00Z`,
        details: {
          title: `Hotel Check-in: ${isldHotel.name}`,
          hotel_id: isldHotel.hotel_id,
          hotel_name: isldHotel.name,
          price: isldHotel.price
        },
        sort_order: sortOrder++
      };
      segments.push(hotelStay);
      hotelCheckinSegments[currentIsland] = hotelStay;
      hotelNights[currentIsland] = 1;
      totalPrice += isldHotel.price;
    } else {
      // Local day: Increment hotel stays
      hotelNights[currentIsland]++;
      const curHotel = hotels.find(h => h.island === currentIsland) || hotels[0];
      totalPrice += curHotel.price;
    }

    // Add activities for today if applicable
    if (currentIsland === 'HL' && input.activities.includes('scuba')) {
      const scuba: ItinerarySegment = {
        segment_type: 'activity',
        origin_island_code: 'HL',
        destination_island_code: 'HL',
        start_time: `${dateStr}T08:30:00Z`,
        end_time: `${dateStr}T12:00:00Z`,
        details: {
          title: "Discover Scuba Diving (Radhanagar Beach)",
          description: "Includes basic training and 45-minute guided dive."
        },
        sort_order: sortOrder++
      };
      // Check for overlap on same day
      if (!isOverlapping(scuba, segments)) {
        segments.push(scuba);
      }
    } else if (currentIsland === 'NL' && input.activities.includes('snorkeling')) {
      const snorkel: ItinerarySegment = {
        segment_type: 'activity',
        origin_island_code: 'NL',
        destination_island_code: 'NL',
        start_time: `${dateStr}T10:00:00Z`,
        end_time: `${dateStr}T12:30:00Z`,
        details: {
          title: "Snorkeling at Bharatpur Beach",
          description: "Guided coral exploration reef tour."
        },
        sort_order: sortOrder++
      };
      if (!isOverlapping(snorkel, segments)) {
        segments.push(snorkel);
      }
    }
  }

  // Adjust checkin checkout date bounds
  Object.keys(hotelCheckinSegments).forEach(key => {
    const k = key as 'PB' | 'HL' | 'NL';
    const checkinSeg = hotelCheckinSegments[k];
    if (checkinSeg) {
      const checkoutDate = new Date(checkinSeg.start_time);
      checkoutDate.setDate(checkoutDate.getDate() + hotelNights[k]);
      checkinSeg.end_time = checkoutDate.toISOString();
      checkinSeg.details.description = `Stay of ${hotelNights[k]} night(s).`;
    }
  });

  // Day 5/End Day: Departure
  const endStr = endDate.toISOString().slice(0, 10);
  const cabDeparture: ItinerarySegment = {
    segment_type: 'cab',
    origin_island_code: 'PB',
    destination_island_code: 'PB',
    start_time: `${endStr}T10:30:00Z`,
    end_time: `${endStr}T11:30:00Z`,
    details: {
      title: "Airport Departure Drop-off",
      description: "Transfer from hotel to Port Blair Veer Savarkar Airport.",
      operator_name: cabs.find(c => c.island === 'PB')?.operator,
      cab_id: cabs.find(c => c.island === 'PB')?.cab_id,
      price: 1500
    },
    sort_order: sortOrder++
  };
  segments.push(cabDeparture);
  totalPrice += cabDeparture.details.price || 0;

  // Recalculate/validate timings
  recalculateCabPickups(segments);
  validateItineraryRules(segments, warnings);

  return {
    start_date: input.startDate,
    end_date: input.endDate,
    traveler_count: input.travelerCount,
    hotel_tier: input.hotelTier,
    total_price: totalPrice,
    segments,
    warnings
  };
}

// Check if a segment overlaps with existing segments
function isOverlapping(newSeg: ItinerarySegment, existing: ItinerarySegment[]): boolean {
  const start = new Date(newSeg.start_time).getTime();
  const end = new Date(newSeg.end_time).getTime();
  return existing.some(s => {
    const sStart = new Date(s.start_time).getTime();
    const sEnd = new Date(s.end_time).getTime();
    return (start < sEnd && end > sStart);
  });
}

// Adjust cab pickups automatically based on ferry schedules
export function recalculateCabPickups(segments: ItinerarySegment[]) {
  segments.forEach((seg, idx) => {
    if (seg.segment_type === 'ferry') {
      const departureTime = new Date(seg.start_time);
      const arrivalTime = new Date(seg.end_time);

      // Find cab segment directly preceding this ferry (cab to jetty)
      const prevCab = segments.find(s => 
        s.segment_type === 'cab' && 
        s.origin_island_code === seg.origin_island_code &&
        new Date(s.end_time).toDateString() === departureTime.toDateString() &&
        new Date(s.end_time).getTime() <= departureTime.getTime() &&
        departureTime.getTime() - new Date(s.end_time).getTime() < 3 * 60 * 60 * 1000 // within 3 hours
      );
      if (prevCab) {
        // Cab drop off must be exactly 60 mins buffer before ferry departure
        const newDropTime = new Date(departureTime.getTime() - 60 * 60 * 1000);
        const newPickTime = new Date(newDropTime.getTime() - 60 * 60 * 1000); // 1 hour duration
        prevCab.start_time = newPickTime.toISOString();
        prevCab.end_time = newDropTime.toISOString();
        prevCab.details.warning = undefined;
      }

      // Find cab segment directly succeeding this ferry (cab from jetty)
      const nextCab = segments.find(s => 
        s.segment_type === 'cab' && 
        s.origin_island_code === seg.destination_island_code &&
        new Date(s.start_time).toDateString() === arrivalTime.toDateString() &&
        new Date(s.start_time).getTime() >= arrivalTime.getTime() &&
        new Date(s.start_time).getTime() - arrivalTime.getTime() < 3 * 60 * 60 * 1000 // within 3 hours
      );
      if (nextCab) {
        // Cab pickup must be exactly aligned with ferry arrival
        const newDropTime = new Date(arrivalTime.getTime() + 60 * 60 * 1000);
        nextCab.start_time = arrivalTime.toISOString();
        nextCab.end_time = newDropTime.toISOString();
        nextCab.details.warning = undefined;
      }
    }
  });
}

// Validate business logic constraints
export function validateItineraryRules(segments: ItinerarySegment[], warnings: string[]) {
  // Check overlapping segments
  for (let i = 0; i < segments.length; i++) {
    for (let j = i + 1; j < segments.length; j++) {
      const s1 = segments[i];
      const s2 = segments[j];
      const s1Start = new Date(s1.start_time).getTime();
      const s1End = new Date(s1.end_time).getTime();
      const s2Start = new Date(s2.start_time).getTime();
      const s2End = new Date(s2.end_time).getTime();

      if (s1Start < s2End && s1End > s2Start) {
        if (s1.segment_type !== 'hotel_checkin' && s2.segment_type !== 'hotel_checkin') {
          warnings.push(`Overlap conflict: '${s1.details.title}' overlaps with '${s2.details.title}'.`);
        }
      }
    }
  }

  segments.forEach(seg => {
    if (seg.segment_type === 'ferry') {
      const departureTime = new Date(seg.start_time);
      const arrivalTime = new Date(seg.end_time);

      // Rule: Cab pickup before ferry docks
      const earlyCab = segments.find(s => 
        s.segment_type === 'cab' &&
        s.origin_island_code === seg.destination_island_code &&
        new Date(s.start_time).toDateString() === arrivalTime.toDateString() &&
        new Date(s.start_time).getTime() < arrivalTime.getTime()
      );
      if (earlyCab) {
        warnings.push(`Impossible pickup: Cab pickup '${earlyCab.details.title}' is scheduled before ferry docks.`);
        earlyCab.details.warning = "Cab scheduled before ferry docks!";
      }

      // Rule: Hotel check-in before ferry arrival
      const earlyHotel = segments.find(s => 
        s.segment_type === 'hotel_checkin' &&
        s.origin_island_code === seg.destination_island_code &&
        new Date(s.start_time).toDateString() === arrivalTime.toDateString() &&
        new Date(s.start_time).getTime() < arrivalTime.getTime()
      );
      if (earlyHotel) {
        warnings.push(`Hotel Warning: Hotel check-in at '${earlyHotel.details.hotel_name}' is scheduled before ferry arrival.`);
        earlyHotel.details.warning = "Check-in scheduled before ferry arrival!";
      }
    }
  });
}
