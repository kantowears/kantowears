export interface CubanGuideCard {
  eyebrow: string;
  title: string;
  body: string;
}

export interface CubanStylingTip {
  label: string;
  detail: string;
}

export const CUBAN_WEAR_SILHOUETTES: CubanGuideCard[] = [
  {
    eyebrow: "01 // FORMAL & SEMI-FORMAL",
    title: "The Guayabera",
    body: "A classic tropical button-front shirt distinguished by vertical rows of fine pleats (alforzas) or embroidery, two or four patch pockets, side vents, and a straight hem worn untucked. Across Cuba, Mexico, Puerto Rico, and the Dominican Republic, it serves as a breathable alternative to a suit jacket for weddings, celebrations, and official occasions.",
  },
  {
    eyebrow: "02 // RESORT & EVERYDAY",
    title: "The Cuban / Camp Collar Shirt",
    body: "A relaxed, boxy-cut shirt defined by a flat, one-piece notched lapel collar that lies open without a top button. Popularized as a 1950s retro staple, it remains a modern warm-weather essential in combed cotton, linen, blends, and open-weave knits.",
  },
];

export const CUBAN_WEAR_HERITAGE: CubanGuideCard[] = [
  {
    eyebrow: "ORIGINS // TRADE ROUTES",
    title: "Roots & Heritage",
    body: "Historians trace the lineage of Cuban shirting through Cuba (notably the Sancti Spíritus region), Mexico, and the Philippines—shaped by the baróng Tagalog and historic Manila–Acapulco trade routes alongside 1800s Cuban rural traditions.",
  },
  {
    eyebrow: "LORE // MODERN SHIFT",
    title: "From Workwear to Resort Tailoring",
    body: "Popular lore ties the guayabera name and its front patch pockets to rural workers carrying guavas (guayabas) near the Yayabo River. Over time, it evolved from functional field dress into celebratory attire, while the shorter camp-collar cut surged in resort and street-editorial styling.",
  },
];

export const CUBAN_WEAR_FABRIC_DETAILS: string[] = [
  "Breathable lightweight linen, combed cotton, linen-cotton blends, seersucker, and open-weave knits keep airflow moving in hot, humid weather.",
  "Signature construction includes alforza pleats or vertical stitching, clean patch pockets, side vents, and a straight hem with an unrestrictive drape.",
];

export const CUBAN_WEAR_STYLING_TIPS: CubanStylingTip[] = [
  {
    label: "Keep It Untucked",
    detail:
      "Both guayaberas and camp-collar shirts feature a straight hem engineered to hang cleanly outside trousers or shorts.",
  },
  {
    label: "Balance Proportions",
    detail:
      "Pair a boxy Cuban collar cut with straight or relaxed trousers, tailored shorts, or chinos so the fuller drape and wider collar sit in proportion.",
  },
  {
    label: "Dress Up or Down",
    detail:
      "Wear crisp solid linen or cotton for warm-weather semi-formal events, or style printed and open-knit camp-collar shirts solo or unbuttoned over a plain tee or tank.",
  },
];
