import type { UIEntry } from "../types";

const demos: [
  slug: string,
  name: string,
  category: string,
  description: string,
  tags: string[],
  section: string,
][] = [
  [
    "carousel",
    "Carousel",
    "cards",
    "Loop through illustrated travel guides with arrow keys, swipe gestures and slide markers.",
    ["drag", "travel", "slider", "loop"],
    "loop",
  ],
  [
    "thumbnail-gallery",
    "Thumbnail Gallery",
    "cards",
    "Browse a portfolio with synchronized thumbnails and captions. Jump to any image or swipe the main viewer.",
    ["gallery", "image", "portfolio", "thumbnail"],
    "thumbnails",
  ],
  [
    "feature-carousel",
    "Feature Carousel",
    "features",
    "Explore a release checklist with a vertical slide viewer and a step selector. Each step explains a different part of the workflow.",
    ["steps", "product", "onboarding", "vertical"],
    "y-axis",
  ],
  [
    "testimonial-carousel",
    "Testimonial Carousel",
    "testimonials",
    "Read one customer quote at a time with author shortcuts. The carousel stays put until you navigate.",
    ["review", "social-proof", "quote"],
    "default",
  ],
];

export const embla: UIEntry[] = demos.map(([slug, name, category, description, tags, section]) => ({
  id: "embla-" + slug,
  previewKey: "embla-" + slug,
  name,
  category,
  description,
  source: "embla",
  sourceCategory: "Examples",
  sourceUrl: "https://www.embla-carousel.com/docs/v8/examples/predefined#" + section,
  tags: ["carousel", "embla", "swipe", "project-zip", ...tags],
  license: "mit",
  previewMode: "live",
  install: "npm install embla-carousel-react@8",
}));
