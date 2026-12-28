// Task labels point to live registry entries. They also make catalog searches
// like "pixel diff" useful without requiring a component or library name.
export const toolGroups = ["Images", "Mockups", "Code", "Effects"] as const;

type Tool = {
  id: string;
  title: string;
  group: (typeof toolGroups)[number];
  detail: string;
  keywords?: string;
};

export const tools: Tool[] = [
  {
    id: "kiboui-comparison",
    group: "Images",
    title: "Compare screenshots",
    detail: "Slide between two images or export a PNG of changed pixels.",
    keywords: "before after pixel diff difference visual regression",
  },
  {
    id: "originui-image-cropper",
    group: "Images",
    title: "Crop an image",
    detail: "Save a circular avatar, social card or banner as a PNG.",
    keywords: "resize profile picture crop photo",
  },
  {
    id: "kiboui-qr-code",
    group: "Code",
    title: "Generate a QR code",
    detail: "Turn a link or text into a PNG, SVG or React snippet.",
    keywords: "qr generator qrcode",
  },
  {
    id: "magicui-iphone",
    group: "Mockups",
    title: "iPhone mockup",
    detail: "Frame a screenshot and export a transparent PNG.",
    keywords: "phone frame ios device",
  },
  {
    id: "magicui-android",
    group: "Mockups",
    title: "Android mockup",
    detail: "Fit or crop a screenshot inside a phone frame.",
    keywords: "device png",
  },
  {
    id: "magicui-safari",
    group: "Mockups",
    title: "Browser mockup",
    detail: "Place a screenshot inside a Safari window and save a PNG.",
    keywords: "desktop device frame mac",
  },
  {
    id: "originui-avatar",
    group: "Code",
    title: "Test a profile photo",
    detail: "Check three avatar sizes, initials and shapes. Copy JSX.",
    keywords: "fallback user picture",
  },
  {
    id: "kiboui-marquee",
    group: "Code",
    title: "Build a scrolling strip",
    detail: "Set the labels and speed, then copy the marquee TSX.",
    keywords: "ticker banner scrolling text",
  },
  {
    id: "kiboui-image-zoom",
    group: "Images",
    title: "Inspect an image",
    detail: "Zoom into a local screenshot to check the details.",
    keywords: "enlarge photo",
  },
  {
    id: "cultui-dither-image",
    group: "Effects",
    title: "Dither a photo",
    detail: "Change cell size, contrast and fade direction. Copy JSX.",
    keywords: "image pixel art",
  },
  {
    id: "magicui-noise-texture",
    group: "Effects",
    title: "Add film grain",
    detail: "Tune the noise over a gradient and copy the JSX.",
    keywords: "texture overlay",
  },
  {
    id: "magicui-shine-border",
    group: "Effects",
    title: "Style a glowing border",
    detail: "Choose the width and color of an animated edge.",
    keywords: "jsx shine",
  },
  {
    id: "magicui-light-rays",
    group: "Effects",
    title: "Shape light rays",
    detail: "Adjust the number, blur and color of the beams.",
    keywords: "jsx background",
  },
  {
    id: "magicui-glyph-matrix",
    group: "Effects",
    title: "Make a glyph grid",
    detail: "Change the character size, timing and color. Copy JSX.",
    keywords: "matrix animation background",
  },
  {
    id: "cultui-hero-liquid-metal",
    group: "Effects",
    title: "Metallic logo",
    detail: "Try a transparent logo in a liquid metal shader.",
    keywords: "brand mark chrome",
  },
  {
    id: "cultui-hero-heatmap",
    group: "Effects",
    title: "Heatmap logo",
    detail: "Preview a logo with a heat effect and control its speed.",
    keywords: "brand mark shader",
  },
];

export const toolById = new Map(tools.map((tool) => [tool.id, tool]));
