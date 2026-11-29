export const ARENA_IMAGES = {
  logo: '/nexgen-removebg-preview.png',
  heroLounge: '/hero.jpg',
  sportsArena: '/sport_arena.jpg',
  padelCourt: '/padel_court.jpg',
  digitalGaming: '/ps5.jpg',
  tableGames: '/indoor.jpg',
  cafeLounge: '/cafe.jpg',
  cafeFeast: '/cafe.jpg',
  partyNight: '/friends.jpg',
  familySession: '/controller.jpg',
} as const;

/**
 * Add your image file paths here (relative to /public, e.g. '/snookball.jpg').
 * Leave as '' to display the built-in placeholder until the image is ready.
 */
export const SERVICE_IMAGES = {
  snookball: '/snook_ball.jpg',
  counterStrikePc: '/counter_strike.jpg',
  ps5: '/ps5.jpg',
  tableTennis: '/tabble_tennis.jpg',
  snookerTable: '/snooker.png',
  dabooCarrom: '/carrom.jpg',
  foosballPatti: '/patti_foosball.jpg',
  cricketBowlingMachine: '/cricket_bowling_machine.jpg',
  padelCourt: '/padel_court.jpg',
} as const;

export const NEXGEN_WHATSAPP_NUMBER = '923202300053';
export const NEXGEN_PHONE_DISPLAY = '0320-2300053';
export const NEXGEN_MAPS_URL = 'https://maps.app.goo.gl/JhUxMBN24NTRHjGh8?g_st=awb';

export function getWhatsAppBookingUrl(serviceName?: string): string {
  const message = serviceName
    ? `Hi NEXGEN Arena & Cafe! I would like to book ${serviceName}.`
    : 'Hi NEXGEN Arena & Cafe! I would like to book a slot.';
  return `https://wa.me/${NEXGEN_WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export type ZoneId =
  | 'snookball'
  | 'cs-pc'
  | 'ps5-lounge'
  | 'table-tennis'
  | 'snooker-table'
  | 'daboo-carrom'
  | 'foosball-patti'
  | 'cricket-machine'
  | 'padel-court';

export interface BookableZone {
  id: ZoneId;
  category: 'Sports Arena' | 'Digital Gaming' | 'Indoor & Table Games';
  name: string;
  ratePerHour: number;
  maxPlayers: number;
  description: string;
  accent: 'blue' | 'red';
  image: string;
}

export const BOOKABLE_ZONES: BookableZone[] = [
  {
    id: 'snookball',
    category: 'Sports Arena',
    name: 'Snookball',
    ratePerHour: 24,
    maxPlayers: 4,
    description: 'Enjoy exciting snookball matches where football meets cue strategy with your squad.',
    accent: 'blue',
    image: SERVICE_IMAGES.snookball,
  },
  {
    id: 'cs-pc',
    category: 'Digital Gaming',
    name: 'Counter Strike PC',
    ratePerHour: 14,
    maxPlayers: 5,
    description: 'Team up with friends and enjoy action-packed Counter-Strike matches in our gaming zone.',
    accent: 'red',
    image: SERVICE_IMAGES.counterStrikePc,
  },
  {
    id: 'ps5-lounge',
    category: 'Digital Gaming',
    name: 'PS5',
    ratePerHour: 18,
    maxPlayers: 4,
    description: 'Kick back in comfortable lounge seating and enjoy your favorite PlayStation games together.',
    accent: 'red',
    image: SERVICE_IMAGES.ps5,
  },
  {
    id: 'table-tennis',
    category: 'Indoor & Table Games',
    name: 'Table Tennis',
    ratePerHour: 14,
    maxPlayers: 4,
    description: 'Enjoy lively rallies and friendly table tennis matches with friends and family.',
    accent: 'blue',
    image: SERVICE_IMAGES.tableTennis,
  },
  {
    id: 'snooker-table',
    category: 'Indoor & Table Games',
    name: 'Snooker Table',
    ratePerHour: 22,
    maxPlayers: 4,
    description: 'Enjoy classic snooker frames and friendly competition in a relaxed indoor setting.',
    accent: 'blue',
    image: SERVICE_IMAGES.snookerTable,
  },
  {
    id: 'daboo-carrom',
    category: 'Indoor & Table Games',
    name: 'Daboo (Carrom)',
    ratePerHour: 10,
    maxPlayers: 4,
    description: 'Gather around the board and enjoy fun rounds of Daboo and Carrom with everyone.',
    accent: 'blue',
    image: SERVICE_IMAGES.dabooCarrom,
  },
  {
    id: 'foosball-patti',
    category: 'Indoor & Table Games',
    name: 'Foosball / Patti',
    ratePerHour: 12,
    maxPlayers: 4,
    description: 'Jump into energetic Foosball and Patti games built for nonstop group fun.',
    accent: 'blue',
    image: SERVICE_IMAGES.foosballPatti,
  },
  {
    id: 'cricket-machine',
    category: 'Sports Arena',
    name: 'Cricket Bowling Machine',
    ratePerHour: 32,
    maxPlayers: 6,
    description: 'Step up to the crease and enjoy thrilling batting sessions and cricket challenges.',
    accent: 'blue',
    image: SERVICE_IMAGES.cricketBowlingMachine,
  },
  {
    id: 'padel-court',
    category: 'Sports Arena',
    name: 'Padel Court',
    ratePerHour: 45,
    maxPlayers: 4,
    description: 'Enjoy energetic Padel rallies and team matches on a vibrant indoor court.',
    accent: 'blue',
    image: SERVICE_IMAGES.padelCourt,
  },
];

export const TIME_SLOTS = [
  '4:00 PM',
  '5:00 PM',
  '6:00 PM',
  '7:00 PM',
  '8:00 PM',
  '9:00 PM',
  '10:00 PM',
  '11:00 PM',
  '12:00 AM',
  '1:00 AM',
  '2:00 AM',
  '3:00 AM',
  '4:00 AM',
];

export type CafeTabKey = 'burgers' | 'shakes' | 'shareables' | 'latenight';

export interface CafeMenuItem {
  id: string;
  category: CafeTabKey;
  name: string;
  price: number;
  description: string;
  tag: string;
}

export const CAFE_SPOTLIGHT_COPY: Record<CafeTabKey, string> = {
  burgers:
    'Double smash burgers, crispy loaded fries, cold-brew iced coffees, and thick shakes served straight to your pod or booth.',
  shakes:
    'Velvety Oreo & salted caramel shakes, nitro cold brews, and espresso tonics built to keep your reaction time sharp.',
  shareables:
    'Loaded nacho trays, crispy chicken tenders, and cheesy fries made for passing around the squad booth.',
  latenight:
    'Hot wraps, spicy sliders, and midnight snack boxes served fresh until 5 AM every single night.',
};

export const CAFE_CATEGORIES: { key: CafeTabKey; label: string }[] = [
  { key: 'burgers', label: 'Burgers & Fries' },
  { key: 'shakes', label: 'Shakes & Coffee' },
  { key: 'shareables', label: 'Shareables' },
  { key: 'latenight', label: 'Late-Night Bites' },
];

export const CAFE_MENU_ITEMS: CafeMenuItem[] = [
  {
    id: 'nexgen-double-smash',
    category: 'burgers',
    name: 'NexGen Double Smash',
    price: 13.5,
    description: 'Two seared beef patties, aged cheddar, charred onions, house arena sauce on brioche.',
    tag: 'Signature',
  },
  {
    id: 'crimson-hot-chicken',
    category: 'burgers',
    name: 'Crimson Crispy Chicken',
    price: 12.0,
    description: 'Buttermilk fried thigh, chili glaze, dill pickles, toasted potato bun.',
    tag: 'Spicy',
  },
  {
    id: 'arena-loaded-fries',
    category: 'burgers',
    name: 'Arena Loaded Fries',
    price: 8.5,
    description: 'Skin-on shoestring fries, molten cheese sauce, jalapeños & smoked paprika.',
    tag: 'Fan Favorite',
  },
  {
    id: 'oreo-velvet-shake',
    category: 'shakes',
    name: 'Oreo Velvet Thick Shake',
    price: 7.5,
    description: 'Hand-spun vanilla bean gelato blended with crushed dark chocolate cookies.',
    tag: 'Cold Bar',
  },
  {
    id: 'salted-caramel-shake',
    category: 'shakes',
    name: 'Salted Caramel Pretzel Shake',
    price: 8.0,
    description: 'Burnt caramel swirl, sea salt crunch & whipped cream cap.',
    tag: 'Sweet',
  },
  {
    id: 'nitro-cold-brew',
    category: 'shakes',
    name: 'Midnight Nitro Cold Brew',
    price: 5.5,
    description: '18-hour steep infused with nitrogen for crisp, zero-crash late-night focus.',
    tag: 'High Caffeine',
  },
  {
    id: 'squad-nacho-tray',
    category: 'shareables',
    name: 'Squad Nacho Tray',
    price: 14.0,
    description: 'Tortilla chips stacked with spiced beef or black beans, queso, salsa & crema.',
    tag: 'Serves 3-4',
  },
  {
    id: 'crispy-tenders-box',
    category: 'shareables',
    name: 'Crispy Tender Basket',
    price: 12.5,
    description: 'Six golden buttermilk tenders with honey mustard and smoky BBQ dips.',
    tag: 'Pod Friendly',
  },
  {
    id: 'truffle-cheese-fries',
    category: 'shareables',
    name: 'Parmesan Truffle Fries',
    price: 9.0,
    description: 'Crisp fries tossed in roasted garlic oil, parmesan snow & parsley.',
    tag: 'Shareable',
  },
  {
    id: 'midnight-wrap',
    category: 'latenight',
    name: '3 AM Peri-Peri Wrap',
    price: 11.0,
    description: 'Chargrilled chicken strips, crisp slaw, garlic aioli in a toasted flatbread.',
    tag: 'Till 5 AM',
  },
  {
    id: 'spicy-slider-trio',
    category: 'latenight',
    name: 'Spicy Smash Slider Trio',
    price: 13.0,
    description: 'Three mini smash burgers with pepper jack and crispy shallots.',
    tag: 'Till 5 AM',
  },
  {
    id: 'snack-attack-combo',
    category: 'latenight',
    name: 'Final Round Snack Box',
    price: 15.5,
    description: 'Mozzarella sticks, onion rings, loaded fries & two dipping sauces.',
    tag: 'Best Value',
  },
];

export const DELIVERY_LOCATIONS = [
  'PS5 Pod #1–6',
  'Counter-Strike PC Bay',
  'Padel Court Bench',
  'Cricket Nets Lounge',
  'Snooker / Table Tennis Area',
  'Cafe Lounge Booth',
];

export interface BookingRecord {
  id: string;
  zoneId: ZoneId;
  zoneName: string;
  date: string;
  scheduleType: 'Family Only' | 'Mixed Get-Together';
  timeSlot: string;
  durationHours: number;
  players: number;
  guestName: string;
  guestContact: string;
  totalEstimate: number;
  createdAt: string;
}

export interface CafeOrderRecord {
  id: string;
  items: { name: string; quantity: number; price: number }[];
  deliveryLocation: string;
  guestName: string;
  total: number;
  createdAt: string;
}

export function getScheduleTypeForDate(dateStr: string): 'Family Only' | 'Mixed Get-Together' {
  if (!dateStr) return 'Mixed Get-Together';
  const [y, m, d] = dateStr.split('-').map(Number);
  const dt = new Date(y, (m || 1) - 1, d || 1);
  const day = dt.getDay(); // 0 = Sun, 1 = Mon ... 4 = Thu, 5 = Fri, 6 = Sat
  if (day >= 1 && day <= 4) {
    return 'Family Only';
  }
  return 'Mixed Get-Together';
}
