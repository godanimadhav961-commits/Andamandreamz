import { Star, Flame, Crown, Zap } from "lucide-react";
import type { ReactNode } from "react";

export type Package = {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  duration: string;
  price: string;
  priceValue: number;
  pricePerPerson: string;
  badge: string;
  badgeColor: string;
  badgeIcon: ReactNode;
  image: string;
  gallery: string[];
  highlights: string[];
  inclusions: string[];
  exclusions: string[];
  itinerary: string[];
  rating: number;
  reviews: number;
  description: string;
};

export const packages: Package[] = [
  {
    id: 1,
    slug: "experience-andaman-unbeatable",
    title: "Experience Andaman Unbeatable",
    subtitle: "The Most Popular Island Circuit",
    duration: "4 Nights / 5 Days",
    price: "₹10,999",
    priceValue: 10999,
    pricePerPerson: "per person",
    badge: "UNBEATABLE",
    badgeColor: "hsl(var(--coral))",
    badgeIcon: <Flame size={11} />,
    image: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=1600&q=90",
    gallery: [
      "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=1600&q=90",
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=90",
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1600&q=90",
    ],
    highlights: ["Cellular Jail Light & Sound Show", "Radhanagar Beach", "Elephant Beach Snorkeling"],
    inclusions: ["3-star accommodation", "Breakfast included", "All ferry transfers", "Port Blair & Havelock tours"],
    exclusions: ["Airfare", "Personal expenses", "Lunch & Dinner"],
    itinerary: [
      "Day 1: Arrival at Port Blair, Cellular Jail visit",
      "Day 2: Port Blair to Havelock, Radhanagar Beach sunset",
      "Day 3: Elephant Beach for water activities",
      "Day 4: Havelock to Port Blair, shopping at Aberdeen Bazaar",
      "Day 5: Departure with island memories",
    ],
    rating: 4.8,
    reviews: 156,
    description: "An unbeatable value-for-money experience covering the core highlights of the Andaman Islands with professional coordination.",
  },
  {
    id: 2,
    slug: "experience-andaman",
    title: "Experience Andaman",
    subtitle: "Quick Island Gateway",
    duration: "3 Nights / 4 Days",
    price: "₹6,999",
    priceValue: 6999,
    pricePerPerson: "per person",
    badge: "VALUE",
    badgeColor: "hsl(var(--ocean-teal))",
    badgeIcon: <Star size={11} fill="currentColor" />,
    image: "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1600&q=90",
    gallery: [
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1600&q=90",
      "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=1600&q=90",
    ],
    highlights: ["Corbyn's Cove Beach", "Cellular Jail Memorial", "Port Blair City Tour"],
    inclusions: ["Economy stays", "Breakfast", "Airport transfers", "Private AC vehicle"],
    exclusions: ["Airfare", "Entry tickets", "Ferry to Havelock"],
    itinerary: [
      "Day 1: Arrival, Port Blair local exploration",
      "Day 2: City tour, Museums & Fisheries",
      "Day 3: North Bay & Ross Island day trip",
      "Day 4: Farewell and airport drop",
    ],
    rating: 4.7,
    reviews: 98,
    description: "Perfect for a short break, this package offers a seamless introduction to the history and beaches of Port Blair.",
  },
  {
    id: 3,
    slug: "honeymoon-in-andaman",
    title: "Honeymoon in Andaman",
    subtitle: "Romance in Paradise",
    duration: "5 Nights / 6 Days",
    price: "₹28,500",
    priceValue: 28500,
    pricePerPerson: "per couple",
    badge: "HONEYMOON",
    badgeColor: "hsl(var(--coral))",
    badgeIcon: <Flame size={11} />,
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=90",
    gallery: [
      "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=1600&q=90",
      "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=1600&q=90",
    ],
    highlights: ["Candlelight Dinner", "Flower Bed Decoration", "Sunset Cruise", "Private Transfers"],
    inclusions: ["Premium resort stays", "Honeymoon inclusions", "Private ferry bookings", "Photoshoot session"],
    exclusions: ["Airfare", "Personal tipping", "Adventure activities"],
    itinerary: [
      "Day 1: Arrival, Port Blair, Candlelight dinner",
      "Day 2: Havelock ferry, Radhanagar sunset",
      "Day 3: Neil Island, Natural Bridge exploration",
      "Day 4: Neil to Port Blair, sunset cruise",
      "Day 5: Ross Island & North Bay",
      "Day 6: Departure",
    ],
    rating: 4.9,
    reviews: 215,
    description: "Planning a romantic getaway? This honeymoon specialty focuses on privacy, slow-paced tours, and unforgettable island sunsets.",
  },
  {
    id: 4,
    slug: "family-packages",
    title: "Family Packages",
    subtitle: "Bonding Across the Isles",
    duration: "6 Nights / 7 Days",
    price: "₹19,000",
    priceValue: 19000,
    pricePerPerson: "per person",
    badge: "FAMILY",
    badgeColor: "hsl(var(--gold))",
    badgeIcon: <Star size={11} fill="currentColor" />,
    image: "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=1600&q=90",
    gallery: [
      "https://images.unsplash.com/photo-1583212292454-1fe6229603b7?w=1600&q=90",
      "https://images.unsplash.com/photo-1544644181-1484b3fdfc62?w=1600&q=90",
    ],
    highlights: ["Glass-Bottom Boat Ride", "Samudrika Naval Museum", "Family Beach Games"],
    inclusions: ["Interconnected rooms", "Daily breakfast & dinner", "Guided family excursions", "All land transfers"],
    exclusions: ["Airfare", "Water sports", "Personal expenses"],
    itinerary: [
      "Day 1: Arrival, Port Blair orientation",
      "Day 2: Museums & Cellular Jail",
      "Day 3: North Bay & Ross Island",
      "Day 4: Havelock, Radhanagar Beach",
      "Day 5: Elephant Beach water activities",
      "Day 6: Return to Port Blair",
      "Day 7: Departure",
    ],
    rating: 4.8,
    reviews: 182,
    description: "A comprehensive family tour ensuring comfort for seniors and excitement for kids across the best islands.",
  },
  {
    id: 5,
    slug: "budget-tour",
    title: "Budget Tour",
    subtitle: "Explore More for Less",
    duration: "3 Nights / 4 Days",
    price: "₹7,999",
    priceValue: 7999,
    pricePerPerson: "per person",
    badge: "BUDGET",
    badgeColor: "hsl(var(--ocean-teal))",
    badgeIcon: <Zap size={11} fill="currentColor" />,
    image: "https://images.unsplash.com/photo-1564689510742-4e9c7584181d?w=1600&q=90",
    gallery: [
      "https://images.unsplash.com/photo-1564689510742-4e9c7584181d?w=1600&q=90",
    ],
    highlights: ["Backpacker Friendly", "Local Market Exploration", "Hidden Beaches"],
    inclusions: ["Guesthouse stays", "Breakfast", "Group transfers", "Expert local tips"],
    exclusions: ["Airfare", "Entry fees", "Specialized activities"],
    itinerary: [
      "Day 1: Port Blair arrival, evening at Marina Park",
      "Day 2: Chidiya Tapu birdwatching & sunset",
      "Day 3: Wandoor Beach & MG Marine Park",
      "Day 4: Local shopping and departure",
    ],
    rating: 4.6,
    reviews: 74,
    description: "The perfect choice for backpackers and students looking to explore Port Blair's culture and nature on a budget.",
  },
  {
    id: 6,
    slug: "andaman-adventure",
    title: "Andaman Adventure",
    subtitle: "Adrenaline on the Emerald Isles",
    duration: "7 Nights / 8 Days",
    price: "₹25,000",
    priceValue: 25000,
    pricePerPerson: "per person",
    badge: "ADVENTURE",
    badgeColor: "hsl(var(--coral))",
    badgeIcon: <Zap size={11} fill="currentColor" />,
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1600&q=90",
    gallery: [
      "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1600&q=90",
      "https://images.unsplash.com/photo-1582967788606-a171c1080cb0?w=1600&q=90",
    ],
    highlights: ["Scuba Diving", "Sea Walk", "Mangrove Kayaking", "Barren Island Volcano View"],
    inclusions: ["Mid-range hotels", "Daily breakfast", "Activity coordination", "All island ferries"],
    exclusions: ["Airfare", "Activity costs", "Dinners"],
    itinerary: [
      "Day 1: Arrival, briefing, Port Blair stay",
      "Day 2: Havelock, Scuba diving session",
      "Day 3: Elephant Beach Sea Walk",
      "Day 4: Neil Island, Mangrove Kayaking",
      "Day 5: Baratang Island Limestone Caves",
      "Day 6: Ross & North Bay",
      "Day 7: Port Blair city & shopping",
      "Day 8: Departure",
    ],
    rating: 4.9,
    reviews: 112,
    description: "Designed for thrill-seekers, this 8-day tour packs the best water sports and raw island exploration.",
  },
  {
    id: 7,
    slug: "premium-tour",
    title: "Premium Tour",
    subtitle: "Comfort & Style",
    duration: "6 Nights / 7 Days",
    price: "₹17,275",
    priceValue: 17275,
    pricePerPerson: "per couple",
    badge: "PREMIUM",
    badgeColor: "hsl(var(--gold))",
    badgeIcon: <Crown size={11} />,
    image: "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1600&q=90",
    gallery: [
      "https://images.unsplash.com/photo-1488085061387-422e29b40080?w=1600&q=90",
    ],
    highlights: ["Private Yacht transfers", "Beachfront Resorts", "Exclusive City Tours"],
    inclusions: ["4-star accommodation", "Breakfast & Dinner", "Private vehicle", "All entries & fees"],
    exclusions: ["Airfare", "Water sports", "Lunch"],
    itinerary: [
      "Day 1: VIP arrival, luxury resort check-in",
      "Day 2: Cellular Jail & Light/Sound Show",
      "Day 3: Private yacht to Havelock",
      "Day 4: Radhanagar Beach leisure",
      "Day 5: Neil Island exploration",
      "Day 6: Return to Port Blair, farewell dinner",
      "Day 7: Airport drop",
    ],
    rating: 4.9,
    reviews: 143,
    description: "Travel in style with premium accommodations and private transfers tailored for discerning travelers.",
  },
  {
    id: 8,
    slug: "luxury-escape",
    title: "Luxury Escape",
    subtitle: "The Ultimate Indulgence",
    duration: "5 Nights / 6 Days",
    price: "₹32,000",
    priceValue: 32000,
    pricePerPerson: "per person",
    badge: "LUXURY",
    badgeColor: "hsl(var(--gold))",
    badgeIcon: <Crown size={11} />,
    image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1600&q=85",
    gallery: [
      "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1600&q=85",
    ],
    highlights: ["Overwater Villa", "Helicopter Isle Hop", "Personal Concierge"],
    inclusions: ["5-star resorts", "All gourmet meals", "Private butler", "Helicopter transfers"],
    exclusions: ["International flights", "Spa treatments", "Alcoholic beverages"],
    itinerary: [
      "Day 1: Private jet/flight arrival, Villa check-in",
      "Day 2: Helicopter tour of islands",
      "Day 3: Private yacht experience",
      "Day 4: Luxury spa & leisure at resort",
      "Day 5: Fine dining and cultural show",
      "Day 6: Private departure",
    ],
    rating: 5.0,
    reviews: 56,
    description: "Escape to the most exclusive corners of the Andaman Islands with a package that redefines luxury travel.",
  },
];

export const getPackageBySlug = (slug: string) =>
  packages.find((p) => p.slug === slug || String(p.id) === slug);

export const getRelatedPackages = (slug: string, count = 3) =>
  packages.filter((p) => p.slug !== slug).slice(0, count);
