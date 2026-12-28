export type NavItem = {
  label: string;
  href: string;
};

export const PUBLIC_NAV_ITEMS: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Catering Services", href: "/#catering-services" },
  { label: "About Us", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export type DemoPackage = {
  id: string;
  name: string;
  shortDescription: string;
  description: string;
  category: string;
  pricePerPerson: number;
  minimumGuestCount: number;
  image: {
    src: string;
    alt: string;
  };
  menuHighlights: string[];
  includes: string[];
  note: string;
};

export const DEMO_FEATURED_PACKAGES: DemoPackage[] = [
  {
    id: "demo-wedding",
    name: "Wedding Signature Feast",
    shortDescription:
      "A celebratory spread designed for large gatherings, with balanced courses and polished presentation.",
    description:
      "This sample package layout shows how a full catering package can present its menu, pricing, and event details. It is demo content for preview only and is not a live CaterPro listing.",
    category: "Wedding",
    pricePerPerson: 850,
    minimumGuestCount: 100,
    image: {
      src: "/images/bangladeshi-wedding-feast.webp",
      alt: "Traditional Bangladeshi wedding feast with Kacchi Biryani, Chicken Roast, Borhani and desserts",
    },
    menuHighlights: [
      "Kacchi Biryani",
      "Chicken Roast & Mutton Rezala",
      "Polao & Borhani",
      "Jorda, Firni & Shahi Tukra",
    ],
    includes: ["Buffet setup preview", "Service staff planning placeholder", "Menu cards placeholder"],
    note: "Demo listing for layout preview only.",
  },
  {
    id: "demo-corporate",
    name: "Corporate Lunch Collection",
    shortDescription:
      "A practical, refined menu for meetings and office events where timing and consistency matter.",
    description:
      "This sample package layout demonstrates a corporate catering offer with clear per-person pricing. It is demo content for preview only and is not a live CaterPro listing.",
    category: "Corporate",
    pricePerPerson: 480,
    minimumGuestCount: 25,
    image: {
      src: "/images/bangladeshi-wedding-buffet.webp",
      alt: "Bangladeshi event buffet with Polao, roast and traditional curries",
    },
    menuHighlights: ["Polao & Chicken Roast", "Beef Bhuna", "Borhani", "Firni"],
    includes: ["Delivery timing placeholder", "Setup support placeholder", "Dietary label placeholder"],
    note: "Demo listing for layout preview only.",
  },
  {
    id: "demo-family",
    name: "Family Celebration Table",
    shortDescription:
      "Comfort-forward favorites for birthdays and family milestones, planned around a clear per-person price.",
    description:
      "This sample package layout shows how family-event catering can be presented with menu highlights and guest minimums. It is demo content for preview only and is not a live CaterPro listing.",
    category: "Family Event",
    pricePerPerson: 620,
    minimumGuestCount: 40,
    image: {
      src: "/images/bangladeshi-wedding-feast.webp",
      alt: "Traditional Bangladeshi family celebration spread with Kacchi Biryani and desserts",
    },
    menuHighlights: ["Kacchi Biryani", "Chicken Jhal Fry", "Borhani", "Jorda & Shahi Tukra"],
    includes: ["Table setup placeholder", "Serving flow placeholder", "Family-style presentation placeholder"],
    note: "Demo listing for layout preview only.",
  },
  {
    id: "demo-community",
    name: "Community Gathering Menu",
    shortDescription:
      "A generous, easy-to-serve package format for community programs and larger casual events.",
    description:
      "This sample package layout illustrates a larger gathering package. It is demo content for preview only and is not a live CaterPro listing.",
    category: "Community",
    pricePerPerson: 390,
    minimumGuestCount: 60,
    image: {
      src: "/images/bangladeshi-wedding-buffet.webp",
      alt: "Bangladeshi gathering buffet with Polao, Chicken Roast and Beef Bhuna",
    },
    menuHighlights: ["Polao", "Chicken Roast", "Beef Bhuna", "Firni"],
    includes: ["Bulk serving placeholder", "Event-day coordination placeholder", "Cleanup planning placeholder"],
    note: "Demo listing for layout preview only.",
  },
];

export function getDemoPackageById(id: string): DemoPackage | undefined {
  return DEMO_FEATURED_PACKAGES.find((pkg) => pkg.id === id);
}

export const DEMO_PACKAGE_CATEGORIES = Array.from(
  new Set(DEMO_FEATURED_PACKAGES.map((pkg) => pkg.category)),
);
