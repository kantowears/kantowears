import type { FaqItem } from "@/lib/seo";
import { BUSINESS_INFO } from "@/lib/business-info";

export const FAQ_ITEMS: FaqItem[] = [
  {
    category: "Brand & Drops",
    question: "What is KANTO LUXURY WEARS?",
    answer:
      "KANTO LUXURY WEARS (trading as KANTO WEARS) is an independent architectural menswear and urban vintage fashion studio based at 14 Admiralty Way, Lekki Phase 1, Lagos, Nigeria. We specialize in limited-run outerwear, Cuban wear, heavyweight vintage shirting, and precision-tailored trousers cut in our signature red, black, and white palette.",
  },
  {
    category: "Brand & Drops",
    question: "Are KANTO WEARS pieces produced in limited quantities?",
    answer:
      "Yes. Every KANTO WEARS release is produced in small, numbered drops with strict quality control over fabric weight, hardware finish, and silhouette structure. Once a size sells out, restocks are not guaranteed unless announced as an archive reissue.",
  },
  {
    category: "Sizing & Fit",
    question: "How do KANTO WEARS sizes run?",
    answer:
      "Our silhouettes are tailored with an architectural, slightly boxy street-editorial drape. Shirts and Cuban wear run true to size for a relaxed structured fit, while outerwear allows light layering underneath. Available sizes (Small, Medium, Large, Extra Large) and live stock counts are displayed on each product page.",
  },
  {
    category: "Sizing & Fit",
    question: "What is the difference between a Guayabera and a Cuban / Camp Collar shirt, and how should I wear it?",
    answer:
      "The traditional guayabera is a formal or semi-formal tropical button-front featuring vertical alforza pleats or embroidery, patch pockets, and side vents, while the Cuban (camp) collar shirt has a flat, one-piece open notched collar with no top button for a relaxed resort cut. Both feature a straight hem designed to be worn untucked—pair them with straight or relaxed trousers, tailored shorts, or chinos, or wear open-knit and printed camp-collar shirts layered unbuttoned over a plain tee.",
  },
  {
    category: "Orders & Checkout",
    question: "Do I need an account to place an order?",
    answer:
      "No. KANTO WEARS supports streamlined guest checkout. You only provide the contact and delivery details needed to fulfill your order, and you receive an order reference code immediately upon confirmation.",
  },
  {
    category: "Orders & Checkout",
    question: "How do I track my KANTO WEARS order?",
    answer:
      "Visit the Track Order page at /track-order and enter your order reference together with the email address or phone number used at checkout to view real-time fulfillment and courier status.",
  },
  {
    category: "Shipping & Delivery",
    question: "Where do you ship and how long does delivery take?",
    answer:
      "We dispatch orders from our Lagos studio across Nigeria and to international destinations. Express shipping is complimentary on qualifying orders over $120. Dispatch timelines and delivery windows are confirmed at checkout and via your order confirmation email.",
  },
  {
    category: "Returns & Care",
    question: "What is your return and refund policy?",
    answer:
      "Unworn, unwashed items with original tags intact may be eligible for return or exchange in accordance with our Refund Policy (/refund-policy). To initiate a return or report a fulfillment issue, contact client concierge with your order reference.",
  },
  {
    category: "Returns & Care",
    question: "How should I care for heavyweight cotton, embroidered, and open-knit garments?",
    answer:
      "We recommend gentle cold hand-washing or dry cleaning for structured outerwear, embroidered camp shirts, and open-knit Cuban wear. Lay knitwear flat to dry away from direct heat, and steam rather than high-heat iron to preserve fabric texture and hardware.",
  },
  {
    category: "Client Concierge",
    question: "How can I contact KANTO WEARS client concierge?",
    answer: `You can reach our studio concierge by email at ${BUSINESS_INFO.supportEmail} or by phone at ${BUSINESS_INFO.supportPhone} during studio hours (Monday to Friday 09:00–18:00 WAT, Saturday 10:00–16:00 WAT).`,
  },
];

