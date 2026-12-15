export interface HeroCardItem {
  src: string;
  alt: string;
  cardClass: string;
}

export interface CreatorAudienceItem {
  badge: string;
  title: string;
  role: string;
  image: string;
  avatarBg: string;
  cardTilt: string;
}

export interface PricingPlanItem {
  name: string;
  subtitle: string;
  price: string;
  period: string;
  cta: string;
  href: string;
  featured: boolean;
  perks: string[];
}

export const heroCards: HeroCardItem[] = [
  {
    src: "https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=600&q=80",
    alt: "Video editing timeline",
    cardClass: "lg:h-[320px] lg:[transform:rotateY(18deg)]",
  },
  {
    src: "https://images.unsplash.com/photo-1773332611612-ffdaa753afb1?q=80&w=387&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
    alt: "Creator editing on laptop",
    cardClass: "lg:h-[285px] lg:[transform:rotateY(10deg)]",
  },
  {
    src: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=600&q=80",
    alt: "Podcaster smiling",
    cardClass: "lg:h-[260px]",
  },
  {
    src: "https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=600&q=80",
    alt: "Workspace setup",
    cardClass: "lg:h-[260px]",
  },
  {
    src: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&w=600&q=80",
    alt: "Color grading screen",
    cardClass: "lg:h-[285px] lg:[transform:rotateY(-10deg)]",
  },
  {
    src: "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&w=600&q=80",
    alt: "Studio monitor editing",
    cardClass: "lg:h-[320px] lg:[transform:rotateY(-18deg)]",
  },
];

export const creatorAudiences: CreatorAudienceItem[] = [
  {
    badge: "Streamers",
    title: "Live Streamers",
    role: "Gaming & IRL",
    image:
      "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&w=400&q=80",
    avatarBg: "bg-violet-100",
    cardTilt: "lg:-rotate-3 lg:translate-y-1",
  },
  {
    badge: "Podcasters",
    title: "Podcast Hosts",
    role: "Talk Shows & Interviews",
    image:
      "https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=400&q=80",
    avatarBg: "bg-pink-100",
    cardTilt: "lg:rotate-2 lg:-translate-y-2",
  },
  {
    badge: "YouTubers",
    title: "Long Form Creators",
    role: "Vlogs & Essays",
    image:
      "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=400&q=80",
    avatarBg: "bg-sky-100",
    cardTilt: "lg:-rotate-2 lg:translate-y-2",
  },
  {
    badge: "Agencies",
    title: "Clipping Teams",
    role: "Multi Channel Growth",
    image:
      "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=400&q=80",
    avatarBg: "bg-amber-100",
    cardTilt: "lg:rotate-3 lg:-translate-y-1",
  },
];

export const pricingPlans: PricingPlanItem[] = [
  {
    name: "Starter",
    subtitle: "Perfect for testing how AI clips your streams.",
    price: "FREE",
    period: "/day",
    cta: "Get Started",
    href: "/clip",
    featured: false,
    perks: [
      "20 minutes of video processing / day",
      "Up to 5 AI clips per stream",
      "720p export quality",
      "Standard auto captions",
    ],
  },
  {
    name: "Creator Pro",
    subtitle: "Built for daily streamers who want consistent growth & quality.",
    price: "$15",
    period: "/month",
    cta: "Get Started",
    href: "/clip",
    featured: true,
    perks: [
      "1200 minutes of processing / month",
      "Unlimited AI clips & virality score",
      "1080p Full HD export",
      "Custom subtitle templates & fonts",
    ],
  },
  {
    name: "Pro Max",
    subtitle: "For full time streamers, agencies, and channel editors.",
    price: "$39",
    period: "/month",
    cta: "Get Started",
    href: "/clip",
    featured: false,
    perks: [
      "2,400 minutes of processing / month",
      "Priority fast AI rendering",
      "Custom brand kit logo & colors",
      "Direct auto post to TikTok & Shorts",
      "Priority support",
    ],
  },
];

export type NavActionKind = "scroll" | "route";

export interface NavActionItem {
  id: string;
  label: string;
  href: string;
  kind: NavActionKind;
  targetId?: string;
}

export const BRAND_INFO = {
  name: "Creator Studio",
  tagline: "Focus on Streaming. Let AI Handle Your Clips.",
  homeHref: "/",
  homeTargetId: "top",
} as const;

export const NAVBAR_ITEMS: NavActionItem[] = [
  {
    id: "home",
    label: "Home",
    href: "/#top",
    kind: "scroll",
    targetId: "top",
  },
  {
    id: "how-it-works",
    label: "How it Works",
    href: "/#how-it-works",
    kind: "scroll",
    targetId: "how-it-works",
  },
  {
    id: "features",
    label: "Features",
    href: "/#features",
    kind: "scroll",
    targetId: "features",
  },
  {
    id: "pricing",
    label: "Pricing",
    href: "/#pricing",
    kind: "scroll",
    targetId: "pricing",
  },
];

export const HEADER_CTA_BUTTONS: NavActionItem[] = [
  {
    id: "sign-in",
    label: "Sign In",
    href: "/dashboard",
    kind: "route",
  },
  {
    id: "try-free",
    label: "Try Free",
    href: "/clip",
    kind: "route",
  },
];

export const FOOTER_PRIMARY_CTA: NavActionItem = {
  id: "footer-get-started",
  label: "Get started It's free",
  href: "/clip",
  kind: "route",
};

export const FOOTER_NAV_LINKS: NavActionItem[] = [
  {
    id: "footer-about",
    label: "About us",
    href: "/#about",
    kind: "scroll",
    targetId: "about",
  },
  {
    id: "footer-features",
    label: "Features",
    href: "/#features",
    kind: "scroll",
    targetId: "features",
  },
  {
    id: "footer-contact",
    label: "Contact",
    href: "/#contact",
    kind: "scroll",
    targetId: "contact",
  },
  {
    id: "footer-pricing",
    label: "Pricing",
    href: "/#pricing",
    kind: "scroll",
    targetId: "pricing",
  },
  {
    id: "footer-how-it-works",
    label: "How it works",
    href: "/#how-it-works",
    kind: "scroll",
    targetId: "how-it-works",
  },
];

export const FOOTER_LEGAL_LINKS: NavActionItem[] = [
  {
    id: "footer-privacy",
    label: "Privacy Policy",
    href: "/#privacy",
    kind: "scroll",
    targetId: "privacy",
  },
  {
    id: "footer-terms",
    label: "Terms of Service",
    href: "/#terms",
    kind: "scroll",
    targetId: "terms",
  },
  {
    id: "footer-support",
    label: "Support",
    href: "/#support",
    kind: "scroll",
    targetId: "support",
  },
];

export interface FooterColumnGroup {
  id: string;
  title: string;
  items: NavActionItem[];
}

export const FOOTER_COLUMNS: FooterColumnGroup[] = [
  {
    id: "product",
    title: "Product",
    items: [
      {
        id: "footer-features",
        label: "Features",
        href: "/#features",
        kind: "scroll",
        targetId: "features",
      },
      {
        id: "footer-how-it-works",
        label: "How it works",
        href: "/#how-it-works",
        kind: "scroll",
        targetId: "how-it-works",
      },
      {
        id: "footer-pricing",
        label: "Pricing",
        href: "/#pricing",
        kind: "scroll",
        targetId: "pricing",
      },
      {
        id: "footer-who-is-creator",
        label: "Who is the creator?",
        href: "/#who-is-for",
        kind: "scroll",
        targetId: "who-is-for",
      },
    ],
  },
  {
    id: "company-support",
    title: "Company",
    items: [
      {
        id: "footer-about",
        label: "About",
        href: "/about",
        kind: "route",
      },
      {
        id: "footer-contact",
        label: "Contact",
        href: "/contact",
        kind: "route",
      },
    ],
  },
  {
    id: "legal",
    title: "Legal",
    items: [
      {
        id: "footer-privacy",
        label: "Privacy Policy",
        href: "/privacy",
        kind: "route",
      },
      {
        id: "footer-terms",
        label: "Terms of Service",
        href: "/terms",
        kind: "route",
      },
      {
        id: "footer-support",
        label: "Support",
        href: "/support",
        kind: "route",
      },
    ],
  },
];

export interface HeroCtaItem {
  id: string;
  label: string;
  href: string;
  targetId: string;
  variant: "default" | "outline";
}

export const HERO_CTA_BUTTONS: HeroCtaItem[] = [
  {
    id: "hero-try-free",
    label: "Try Free",
    href: "/#pricing",
    targetId: "pricing",
    variant: "default",
  },
  {
    id: "hero-how-it-works",
    label: "How It Works",
    href: "#how-it-works",
    targetId: "how-it-works",
    variant: "outline",
  },
];

export function scrollToSectionId(targetId: string, headerOffset = 88) {
  if (typeof window === "undefined") return;

  if (targetId === "top") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.history.replaceState(null, "", window.location.pathname);
    return;
  }

  const element = document.getElementById(targetId);
  if (!element) return;

  const elementTop = element.getBoundingClientRect().top + window.scrollY;
  const targetPosition = Math.max(0, elementTop - headerOffset);

  window.scrollTo({
    top: targetPosition,
    behavior: "smooth",
  });

  window.history.replaceState(null, "", `#${targetId}`);
}