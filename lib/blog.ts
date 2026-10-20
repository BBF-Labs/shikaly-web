export interface IBlogSection {
  heading?: string;
  paragraphs: string[];
}

export interface IBlogPost {
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  author: string;
  authorRole: string;
  /** ISO date. */
  publishedAt: string;
  readMinutes: number;
  /** A file under public/. */
  image: string;
  sections: IBlogSection[];
}

/** Placeholder posts until the blog has a real source. */
export const BLOG_POSTS: IBlogPost[] = [
  {
    slug: "count-your-stock-without-closing-the-shop",
    title: "Count your stock without closing the shop",
    excerpt:
      "A rolling count takes ten minutes a day and finds the missing items before month-end does.",
    category: "Inventory",
    author: "Ama Boateng",
    authorRole: "Retail operations",
    publishedAt: "2026-10-14",
    readMinutes: 5,
    image: "images/supermarket-counter.jpg",
    sections: [
      {
        paragraphs: [
          "Most shops count everything once a year, close for a weekend and still end up arguing about the numbers. A rolling count spreads the work across the month so the shelves stay open and the totals stay honest.",
        ],
      },
      {
        heading: "Start with what moves fastest",
        paragraphs: [
          "Pick the twenty items that sell most. Count those every week, count the middle of the range every month, and leave slow movers for a quarterly pass. The fast movers are where a missing carton costs you the most.",
          "Count at the same time each day, ideally before the first customer. Write the number you see before you look at what the system says. That one habit removes most of the arguments.",
        ],
      },
      {
        heading: "Let the till do the arithmetic",
        paragraphs: [
          "When a count differs from the system, record an adjustment with a reason: damaged, expired, miscounted. Over a few weeks the reasons tell you whether you have a theft problem, a receiving problem or just a habit problem.",
        ],
      },
    ],
  },
  {
    slug: "getting-paid-by-mobile-money-without-the-chasing",
    title: "Getting paid by mobile money without the chasing",
    excerpt:
      "Send a payment link, let the customer approve on their phone and see the money land the same day.",
    category: "Payments",
    author: "Kojo Mensah",
    authorRole: "Payments",
    publishedAt: "2026-10-08",
    readMinutes: 4,
    image: "images/boutique-retail.jpg",
    sections: [
      {
        paragraphs: [
          "Asking customers to send money and then screenshot the confirmation works until it does not. A payment link puts the amount, the order and the confirmation in one place.",
        ],
      },
      {
        heading: "One link per sale",
        paragraphs: [
          "Create the sale at the till, send the link by text or email and the customer approves on their own phone. The sale closes by itself when the payment is confirmed, so nobody has to check a wallet balance.",
        ],
      },
      {
        heading: "Know what you will receive",
        paragraphs: [
          "Fees are shown before you send the link and again on the receipt, so the figure in your records matches the figure in your account.",
        ],
      },
    ],
  },
  {
    slug: "pricing-loose-goods-by-the-kilo-yard-or-olonka",
    title: "Pricing loose goods by the kilo, yard or olonka",
    excerpt:
      "Sell what customers actually ask for, in the unit they ask for it, and keep the stock count right.",
    category: "Selling",
    author: "Efua Quaye",
    authorRole: "Product",
    publishedAt: "2026-09-30",
    readMinutes: 6,
    image: "images/student-seller.jpg",
    sections: [
      {
        paragraphs: [
          "Rice by the olonka, fabric by the yard, tomatoes by the pile. Real shops sell in units that never fit a standard price list, and a till has to cope with that without slowing the queue.",
        ],
      },
      {
        heading: "Set the unit once",
        paragraphs: [
          "Give each product the unit it sells in and a price per unit. The cashier enters a quantity, the till does the multiplication, and the receipt shows the unit so the customer sees how it was priced.",
        ],
      },
      {
        heading: "Keep stock in the same unit",
        paragraphs: [
          "Receive stock in the unit you sell, or in a bulk unit you convert once. Either way the count on the shelf and the count on screen speak the same language.",
        ],
      },
    ],
  },
  {
    slug: "what-to-do-when-the-internet-goes-down-mid-sale",
    title: "What to do when the internet goes down mid-sale",
    excerpt:
      "Keep selling, keep the receipts numbered and let everything sync when the connection returns.",
    category: "Offline",
    author: "Yaw Owusu",
    authorRole: "Engineering",
    publishedAt: "2026-09-22",
    readMinutes: 4,
    image: "images/heroic-cta-banner.jpg",
    sections: [
      {
        paragraphs: [
          "Connections drop at the worst moment: a full queue and a customer holding cash. The till keeps working, and the work gets sent when the signal returns.",
        ],
      },
      {
        heading: "Sell as normal",
        paragraphs: [
          "Cash and recorded mobile money sales are saved on the till with a temporary receipt number. Card and provider payments wait until you are back online, because they need the provider to confirm them.",
        ],
      },
      {
        heading: "Nothing is counted twice",
        paragraphs: [
          "Every sale carries its own identifier, so a retry never creates a second sale. When the till reconnects, queued sales are numbered and your stock updates in the order they happened.",
        ],
      },
    ],
  },
];

export function getBlogPost(slug: string): IBlogPost | undefined {
  return BLOG_POSTS.find((post) => post.slug === slug);
}

export function formatBlogDate(isoDate: string): string {
  return new Date(isoDate).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
