export const STORE_INFO = {
  name: 'Smoke Plus',
  subtitle: 'Brampton Corner General & Specialty Store',
  addressLine1: '1 Bartley Bull Pkwy',
  addressLine2: 'Brampton, ON L6W 3T7',
  country: 'Canada',
  phone: '(905) 874-8511',
  phoneHref: 'tel:+19058748511',
  mapsUrl:
    'https://www.google.com/maps/search/?api=1&query=1+Bartley+Bull+Pkwy+Brampton+ON+L6W+3T7',
  coordinates: {
    lat: 43.6677,
    lng: -79.7338,
    label: '43.6677° N, 79.7338° W',
    intersection: 'Bartley Bull Pkwy & Hurontario St',
  },
  hours: [
    { days: 'Monday – Saturday', time: '9:00 AM – 8:00 PM' },
    { days: 'Sunday', time: '9:30 AM – 8:00 PM' },
  ],
  policies: [
    {
      title: '19+ Ontario Age Policy',
      detail:
        'Valid government photo ID is required for tobacco, vapour products, and beer. Anyone appearing under 25 will be carded.',
    },
    {
      title: 'In-Store Purchases Only',
      detail:
        'All items are sold at the counter in-store—no online checkout or delivery. Call ahead to confirm stock on specific items.',
    },
    {
      title: 'Specialty General Store (No Cannabis)',
      detail:
        'We carry cold beer, snacks, lottery, tobacco, vapour, and glass accessories. Please note we do not sell cannabis products.',
    },
  ],
  aboutHighlights: [
    {
      metric: '20+',
      label: 'Years on Bartley Bull',
      description:
        'A trusted Brampton neighbourhood staple serving the community from the exact same corner for two decades.',
    },
    {
      metric: 'New',
      label: 'Refreshed Glass Interior',
      description:
        'Under new ownership with a brighter modern layout, illuminated glass vitrines, and curated cold beer coolers.',
    },
    {
      metric: '19+',
      label: 'Counter & Cold Vault',
      description:
        'Friendly in-person service behind the red "Smoke +" sign—step inside or call ahead to ask what is on the shelf.',
    },
  ],
};

export const JOURNEY_STAGES = [
  {
    id: 'home',
    index: '01',
    label: 'Home',
    shortLabel: 'Geo',
    altitude: '420m Aerial',
    description: 'Brampton Geo-Beacon',
    scrollTarget: 0,
  },
  {
    id: 'approach',
    index: '02',
    label: 'Approach',
    shortLabel: 'Entry',
    altitude: 'Street Level',
    description: 'Glass Facade & Doors',
    scrollTarget: 0.25,
  },
  {
    id: 'about',
    index: '03',
    label: 'About',
    shortLabel: 'Inside',
    altitude: 'Inside Counter',
    description: '20 Years in Brampton',
    scrollTarget: 0.48,
  },
  {
    id: 'catalog',
    index: '04',
    label: 'What We Sell',
    shortLabel: 'Shelves',
    altitude: 'Display Aisles',
    description: 'Curated Departments',
    scrollTarget: 0.72,
  },
  {
    id: 'visit',
    index: '05',
    label: 'Visit',
    shortLabel: 'Hours',
    altitude: 'Front Desk',
    description: 'Hours, Map & Call',
    scrollTarget: 0.96,
  },
];

export const PRODUCT_CATEGORIES = [
  {
    id: 'beer',
    name: 'Cold Beer & Beverages',
    aisle: 'Aisle 01 · Chilled Vault',
    badge: '19+ ID Required',
    accent: '#f59e0b',
    summary:
      'Newly added under new management: crisp domestic lagers, local Ontario craft cans, ready-to-drink coolers, energy drinks, and chilled sodas.',
    items: [
      'Chilled Domestic & Craft Beer',
      'Ontario Ready-to-Drink Coolers',
      'Sparkling & Energy Beverages',
      'Grab-and-Go Cold Soft Drinks',
    ],
    note: 'Available in-store only with valid 19+ government photo ID.',
  },
  {
    id: 'snacks',
    name: 'Snacks & Lottery',
    aisle: 'Aisle 02 · Front Counter',
    badge: 'Daily Essentials',
    accent: '#38bdf8',
    summary:
      'Everyday corner-store convenience: savoury chips, chocolates, mints, chewing gum, quick pantry staples, and official Ontario lottery tickets.',
    items: [
      'Chips, Candy & Chocolate Bars',
      'Gums, Mints & Refreshers',
      'Official Ontario Lottery Tickets',
      'Quick Neighbourhood Convenience',
    ],
    note: 'Ask at the counter for current lottery draws and snack promos.',
  },
  {
    id: 'glassware',
    name: 'Glassware & Hookahs',
    aisle: 'Aisle 03 · Illuminated Vitrine',
    badge: 'Curated Display',
    accent: '#a78bfa',
    summary:
      'Thick borosilicate water pipes and bongs in multiple sizes, sculpted glass and classic wooden pipes, plus full hookahs and shisha accessories.',
    items: [
      'Water Pipes & Glass Bongs',
      'Hand-Blown Glass & Wooden Pipes',
      'Hookahs & Shisha Accessories',
      'Downstems, Bowls & Glass Screens',
    ],
    note: 'Inspect wall thickness, percolators, and sizing directly in-store.',
  },
  {
    id: 'prep',
    name: 'Mill, Prep & Storage',
    aisle: 'Aisle 04 · Precision Shelf',
    badge: 'Tools & Cases',
    accent: '#34d399',
    summary:
      'Everything for clean prep and discreet storage: multi-chamber grinders, digital pocket scales, rolling papers, filter tips, machines, and smell-proof cases.',
    items: [
      'Anodized Metal Grinders',
      'Digital Precision Scales',
      'Rolling Papers, Cones & Filters',
      'Rolling Machines & Smell-Proof Bags',
    ],
    note: 'Airtight stash containers and carbon-lined travel pouches stocked daily.',
  },
  {
    id: 'vape',
    name: 'Vaporizers & Pods',
    aisle: 'Aisle 05 · Regulated Counter',
    badge: '19+ Regulated',
    accent: '#60a5fa',
    summary:
      'Closed-system vaporizers and pod refills—including VEEV and VUSE hardware—kept cleanly behind the counter in compliance with Ontario regulations.',
    items: [
      'VEEV Devices & Pod Packs',
      'VUSE Vaporizer Systems',
      'Replacement Pods & Chargers',
      'Portable Hardware Accessories',
    ],
    note: 'Per Ontario law, brand displays and pricing are provided in-store only.',
  },
  {
    id: 'tobacco',
    name: 'Tobacco & Humidors',
    aisle: 'Aisle 06 · Cedar & Glass',
    badge: '19+ Regulated',
    accent: '#fb7185',
    summary:
      'Long-standing Brampton tobacco selection featuring cigarettes, cigars, pipe blends, cedar-lined humidors, precision cutters, and cigar care tools.',
    items: [
      'Cigars & Specialty Tobacco',
      'Cigarettes & Rolling Blends',
      'Cedar Humidors & Hygrometers',
      'Cigar Cutters & Travel Cases',
    ],
    note: 'In-store counter consultation only. Call (905) 874-8511 to check stock.',
  },
  {
    id: 'lighters',
    name: 'Lighters & Torches',
    aisle: 'Aisle 07 · Ignition Bar',
    badge: 'Collectible & Pro',
    accent: '#f97316',
    summary:
      'Collectible windproof Zippo lighters, high-output culinary & utility butane torches, flints, wicks, and clean refined butane refills.',
    items: [
      'Collectible Zippo Lighters',
      'Refillable Windproof Torches',
      'Refined Butane & Lighter Fluid',
      'Replacement Flints & Wicks',
    ],
    note: 'Limited metallic finishes and classic brass models rotating in-store.',
  },
];
