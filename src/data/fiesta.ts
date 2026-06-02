import {
  Building2,
  Car,
  Clock3,
  Compass,
  MapPinned,
  Sailboat,
  ShieldCheck,
  Ship,
  Star,
  Waves,
  Mountain,
  TreeDeciduous,
  Palmtree,
  Camera,
} from "lucide-react";

export const beaches = ["Radhanagar", "Elephant", "Kalapathar", "Corbyns Cove", "Wandoor", "Vijaynagar", "Laxmanpur"];
export const islands = ["Havelock", "Neil", "Baratang", "Ross", "North Bay", "Long Island", "Barren", "Diglipur"];
export const museums = ["Samudrika", "Anthropological", "Cellular Jail", "Fisheries", "Zoological", "Forest"];

export const trustBadges = [
  {
    title: "Official Partner",
    label: "Andaman Tourism Board",
    note: "Official Partner of Andaman Tourism Board",
    Icon: ShieldCheck,
  },
  {
    title: "Member of",
    label: "IATO & TAAI",
    note: "Active member of Indian Association of Tour Operators",
    Icon: Star,
  },
  {
    title: "Legacy",
    label: "Since 2008",
    note: "17 years of navigating the Emerald Isles",
    Icon: Clock3,
  },
];

export const fiestaStats = [
  { value: "17", label: "Years of Excellence" },
  { value: "12,000+", label: "Families Served" },
  { value: "4.9/5", label: "Google Rating" },
];

export const carRentals = [
  {
    island: "Port Blair",
    categories: [
      { 
        vehicle: "Luxury Sedans", 
        rate: "Starting from INR 2,200/day", 
        use: "Corporate transfers, Cellular Jail visits, premium city runs" 
      },
      { 
        vehicle: "Ertiga/Innova", 
        rate: "Starting from INR 3,200/day", 
        use: "Family sightseeing with maximum luggage comfort" 
      },
      { 
        vehicle: "Tempo Travellers", 
        rate: "Starting from INR 5,800/day", 
        use: "Group arrivals, school excursions, and corporate retreats" 
      },
    ],
  },
  {
    island: "Havelock",
    categories: [
      { 
        vehicle: "Luxury Sedans", 
        rate: "Starting from INR 2,500/day", 
        use: "Jetty to Radhanagar beach transfers and resort hops" 
      },
      { 
        vehicle: "Ertiga/Innova", 
        rate: "Starting from INR 3,600/day", 
        use: "Beach hopping with precision ferry-aligned pickups" 
      },
      { 
        vehicle: "Tempo Travellers", 
        rate: "Starting from INR 6,500/day", 
        use: "Dive group logistics and luxury wedding guest movements" 
      },
    ],
  },
  {
    island: "Neil Island",
    categories: [
      { 
        vehicle: "Luxury Sedans", 
        rate: "Starting from INR 2,000/day", 
        use: "Bharatpur, Laxmanpur sunset points, and Natural Bridge" 
      },
      { 
        vehicle: "Ertiga/Innova", 
        rate: "Starting from INR 3,000/day", 
        use: "Leisurely island circuits for small families" 
      },
      { 
        vehicle: "Tempo Travellers", 
        rate: "Starting from INR 5,200/day", 
        use: "Coordinated group sightseeing for island loops" 
      },
    ],
  },
];

export const hotelCollections = [
  {
    island: "Port Blair",
    stays: [
      { 
        name: "Harbour View Premium", 
        vibe: "Luxury", 
        locationHighlights: "Overlooking Aberdeen Bazaar, minutes from Cellular Jail",
        quickBook: true 
      },
      { 
        name: "Marina Comfort Stays", 
        vibe: "Budget", 
        locationHighlights: "Proximity to Phoenix Bay Jetty for early ferries",
        quickBook: true 
      },
    ],
  },
  {
    island: "Havelock",
    stays: [
      { 
        name: "Radhanagar Sands", 
        vibe: "Luxury", 
        locationHighlights: "Direct access to Asia's best beach, sunset decks",
        quickBook: true 
      },
      { 
        name: "Govind Nagar Cottages", 
        vibe: "Budget", 
        locationHighlights: "Walkable to the main market and dive centers",
        quickBook: true 
      },
    ],
  },
  {
    island: "Neil Island",
    stays: [
      { 
        name: "Laxmanpur Bliss", 
        vibe: "Luxury", 
        locationHighlights: "Secluded beachfront villas, honeymoon specialty",
        quickBook: true 
      },
      { 
        name: "Bharatpur Reef Residency", 
        vibe: "Budget", 
        locationHighlights: "Steps away from the coral safari start points",
        quickBook: true 
      },
    ],
  },
];

export const signatureActivities = [
  {
    id: "semi-submarine",
    title: "Semi-Submarine",
    fullTitle: "Coral Safari Semi-Submarine",
    location: "North Bay",
    skillLevel: "Easy (No swimming required)",
    marineLifeExpectancy: "High",
    isFiestaVerified: true,
    Icon: Ship,
    image: "https://images.unsplash.com/photo-1559827260-dc66d52bef19?w=1200&q=85",
    desc: "Witness the magnificent reefs of North Bay through underwater viewing panels. Perfect for families, children, and senior travelers.",
  },
  {
    id: "seakart",
    title: "Seakart",
    fullTitle: "Self-Drive Seakart Adventure",
    location: "Port Blair",
    skillLevel: "Beginner",
    marineLifeExpectancy: "Medium",
    isFiestaVerified: true,
    Icon: Sailboat,
    image: "https://images.unsplash.com/photo-1569263979104-865ab7cd8d13?w=1200&q=85",
    desc: "India's first self-drive sea circuit. Take control of your craft and explore the coastline under professional guidance.",
  },
  {
    id: "sea-walk",
    title: "Sea Walk",
    fullTitle: "Underwater Sea Walk",
    location: "Havelock Island",
    skillLevel: "Easy",
    marineLifeExpectancy: "Very High",
    isFiestaVerified: true,
    Icon: Waves,
    image: "https://images.unsplash.com/photo-1582967788606-a171c1080cb0?w=1200&q=85",
    desc: "Walk on the ocean floor at Elephant Beach. Encounter exotic fish and vibrant corals without any diving experience.",
  },
  {
    id: "parasailing",
    title: "Parasailing",
    fullTitle: "Aerial Parasailing Experience",
    location: "Port Blair",
    skillLevel: "Beginner",
    marineLifeExpectancy: "N/A (Aerial View)",
    isFiestaVerified: true,
    Icon: Compass,
    image: "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?w=1200&q=85",
    desc: "Soar above the turquoise waters of the Andaman Sea and enjoy a bird's-eye view of the islands and reefs.",
  },
  {
    id: "scuba-diving",
    title: "Scuba Diving",
    fullTitle: "PADI Discovery Scuba Diving",
    location: "Havelock & Neil",
    skillLevel: "Beginner (No swimming required)",
    marineLifeExpectancy: "Extreme",
    isFiestaVerified: true,
    Icon: Waves,
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=85",
    desc: "Dive into the crystal clear waters of Havelock or Neil. Experience the vibrant coral reefs and diverse marine life under expert supervision.",
  },
];

export const sightseeingSpots = [
  {
    slug: "cellular-jail",
    name: "Cellular Jail",
    layout: "Timeline",
    icon: Building2,
    title: "Cellular Jail National Memorial",
    summary: "A solemn reminder of the Indian freedom struggle, famous for its architecture and the moving Light & Sound Show.",
    highlights: ["Freedom Struggle Galleries", "Original Gallows", "Evening Light & Sound Show"],
  },
  {
    slug: "water-sports-complex",
    name: "Water Sports Complex",
    layout: "Gallery-First",
    icon: Waves,
    title: "Rajiv Gandhi Water Sports Complex",
    summary: "The hub for adventure in Port Blair, offering everything from jet skiing to speed boat rides in safe, open waters.",
    highlights: ["Jet Skiing", "Speed Boat Rides", "Safe Swimming Area"],
  },
  {
    slug: "joggers-park",
    name: "Jogger's Park",
    layout: "Gallery-First",
    icon: TreeDeciduous,
    title: "Jogger's Park",
    summary: "Located on a hilltop, this park offers one of the best views of the Port Blair airport runway and the illuminated city at night.",
    highlights: ["Runway Views", "Night Cityscape", "Peaceful Walks"],
  },
  {
    slug: "shoal-bay",
    name: "Shoal Bay",
    layout: "Gallery-First",
    icon: Palmtree,
    title: "Shoal Bay",
    summary: "A hidden gem for those seeking solitude, featuring mangrove-lined shores and clear waters perfect for a quiet day out.",
    highlights: ["Mangrove Forests", "Secluded Beach", "Nature Photography"],
  },
  {
    slug: "mount-harriet",
    name: "Mount Harriet",
    layout: "Gallery-First",
    icon: Mountain,
    title: "Mount Harriet National Park",
    summary: "The highest peak in South Andaman, offering breathtaking views of North Bay and the lighthouse depicted on the older ₹20 note.",
    highlights: ["Trekking Trails", "Panoramic Views", "Diverse Flora & Fauna"],
  },
  {
    slug: "mg-marine-park",
    name: "MG Marine Park",
    layout: "Gallery-First",
    icon: Waves,
    title: "Mahatma Gandhi Marine National Park",
    summary: "A sprawling marine sanctuary near Wandoor, consisting of 15 islands with some of the best coral reefs and marine life.",
    highlights: ["Coral Safari", "Island Hopping", "Glass-Bottom Boat Tours"],
  },
  {
    slug: "chidiya-tapu",
    name: "Chidiya Tapu",
    layout: "Gallery-First",
    icon: MapPinned,
    title: "Chidiya Tapu (Bird Island)",
    summary: "Known as the sunset point of Port Blair, it's a paradise for birdwatchers and nature lovers with lush mangroves.",
    highlights: ["Panoramic Sunset Views", "Munda Pahad Trek", "Tropical Bird Species"],
  },
  {
    slug: "saddle-peak",
    name: "Saddle Peak",
    layout: "Gallery-First",
    icon: Mountain,
    title: "Saddle Peak National Park",
    summary: "The highest point in the entire archipelago, located in Diglipur, offering a challenging trek through dense tropical forests.",
    highlights: ["Trekking to the Peak", "Endemic Species", "Bird Watching"],
  },
  {
    slug: "hut-bay",
    name: "Hut Bay",
    layout: "Gallery-First",
    icon: Palmtree,
    title: "Hut Bay (Little Andaman)",
    summary: "Famous for its white sandy beaches and waterfalls, it's a paradise for surfers and those looking to get off the beaten path.",
    highlights: ["Surfing", "White Waterfalls", "Pristine Beaches"],
  },
];

export const faqItems = [
  {
    q: "What is the best season to visit the Andaman Islands?",
    a: "The ideal time is from October to May. During this period, the weather is pleasant, and the sea is calm, making it perfect for water sports and island hopping.",
  },
  {
    q: "How should I plan for ferry timings between islands?",
    a: "Ferry schedules are critical. We coordinate all your private and government ferry bookings to ensure seamless transitions between Port Blair, Havelock, and Neil.",
  },
  {
    q: "Do I need any special permits to visit the islands?",
    a: "Indian citizens don't need permits for the major islands. For international guests, the RAP (Restricted Area Permit) is granted on arrival at Port Blair airport. We assist with all formalities.",
  },
];

export const testimonials = [
  {
    name: "Ritika S.",
    role: "Family Trip",
    quote: "The hospitality was unmatched. As islanders themselves, the Fiesta team knew exactly where to take us for a peaceful experience.",
    location: "Bangalore",
    isVerifiedGoogleReview: true,
  },
  {
    name: "Ankit M.",
    role: "Honeymoon",
    quote: "Incredible local knowledge. They rearranged our Havelock ferries within minutes when the weather turned. Truly reliable.",
    location: "Delhi",
    isVerifiedGoogleReview: true,
  },
  {
    name: "Meera & Kunal",
    role: "Couple Travel",
    quote: "Fiesta-verified activities meant we had the best dive instructors. The 24/7 support was a lifesaver during our trip.",
    location: "Pune",
    isVerifiedGoogleReview: true,
  },
  {
    name: "Vivek R.",
    role: "Group Tour",
    quote: "Their fleet of Tempo Travellers is top-notch. Seamless coordination for our group of 15. The hospitality was exceptional.",
    location: "Chennai",
    isVerifiedGoogleReview: true,
  },
  {
    name: "Nisha P.",
    role: "Solo Traveler",
    quote: "Safe, professional, and deeply rooted in local culture. I felt like I was traveling with friends who knew the islands inside out.",
    location: "Mumbai",
    isVerifiedGoogleReview: true,
  },
  {
    name: "Saurabh G.",
    role: "Adventure Enthusiast",
    quote: "Best rates for Seakart and Scuba. Their long-standing partnerships with the Tourism Board really show in the priority service.",
    location: "Hyderabad",
    isVerifiedGoogleReview: true,
  },
];

export const aboutUs = {
  narrative: "Planning a romantic getaway? Born and raised in the Andaman Islands, our founders started Andaman Fiesta in 2008 with a single vision: to share the raw beauty of our home with the world. From the heart of Port Blair and its historic monuments to the farthest islands, we have conducted tours since 2008. With 17 years of on-ground expertise, we aren't just travel agents; we are your local companions.",
  hq: "Port Blair, South Andaman",
  support: "24/7 On-Ground Assistance",
  legacy: "17+ Years of Trusted Service",
  mission: "To deliver unparalleled travel experiences that highlight the unique charm of the Andaman Islands.",
  vision: "To be the most trusted and preferred tour operator in the Andaman Islands.",
  coreValues: [
    { title: "Customer Satisfaction", desc: "Prioritizing traveler happiness above all else." },
    { title: "Integrity", desc: "Maintaining transparency and honesty in every interaction." },
    { title: "Excellence", desc: "Striving for the highest quality in service delivery." },
    { title: "Sustainability", desc: "Protecting our islands' fragile ecosystem for future generations." },
    { title: "Innovation", desc: "Continuously evolving to offer unique and modern experiences." }
  ]
};

export const ferries = [
  {
    name: "Nautika / Nautika Lite",
    type: "Luxury High-Speed Catamaran",
    route: "Port Blair ⇋ Havelock ⇋ Neil",
    speed: "30 Knots",
    image: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=85",
  },
  {
    name: "Makruzz",
    type: "Premium Twin-Hull Vessel",
    route: "Port Blair ⇋ Havelock ⇋ Neil",
    speed: "28 Knots",
    image: "https://images.unsplash.com/photo-1569263979104-865ab7cd8d13?w=800&q=85",
  },
  {
    name: "Green Ocean",
    type: "Large Deep-Sea Vessel",
    route: "Port Blair ⇋ Havelock ⇋ Neil",
    speed: "25 Knots",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=85",
  },
  {
    name: "ITT Majestic",
    type: "High-Speed Craft",
    route: "Port Blair ⇋ Havelock",
    speed: "28 Knots",
    image: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=800&q=85",
  },
];

export const posts = [
  {
    title: "10 Essential Tips for First-Time Andaman Travelers",
    excerpt: "Navigating the Emerald Isles for the first time? Here's everything you need to know about permits, ferries, and local etiquette.",
    image: "https://images.unsplash.com/photo-1589197331516-4d83961a252a?w=800&q=85",
    category: "Travel Guide",
    date: "May 15, 2026",
    readTime: "8 min read",
    author: "Fiesta Concierge",
  },
  {
    title: "Havelock vs. Neil: Which Island Should You Prioritize?",
    excerpt: "Choosing between the two most popular islands can be tough. We break down the vibes, activities, and beaches of each.",
    image: "https://images.unsplash.com/photo-1559128010-7c1ad6e1b6a5?w=800&q=85",
    category: "Island Vibe",
    date: "May 10, 2026",
    readTime: "6 min read",
    author: "Local Expert",
  },
  {
    title: "The Best Time to Visit Andaman: A Seasonal Guide",
    excerpt: "From the crystal clear waters of winter to the lush greenery of the monsoons, find out when to plan your perfect island escape.",
    image: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800&q=85",
    category: "Planning",
    date: "May 5, 2026",
    readTime: "5 min read",
    author: "Island Native",
  },
];
