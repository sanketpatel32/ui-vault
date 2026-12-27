// Original demo assets or local screenshots for known missing upstream URLs.
// Leave working images and the standalone registry sources untouched.
const landscape = ["demo-samples/ridgeline.svg", "Mountain lake at sunset"] as const;
export const demoSamples: Record<string, Record<string, readonly [string, string]>> = {
  "cultui-minimal-card": { "/basic-img.png": landscape },
  "cultui-shift-card": { "/basic-img.png": landscape },
  "cultui-cutout-card": { "/placeholders/apple-wallpaper.jpg": landscape },
  "cultui-feature-carousel": {
    "/feature-1.png": ["covers/recharts-area-chart.webp", "Area chart"],
    "/feature-2.png": ["covers/tanstack-data-table.webp", "Project activity table"],
    "/feature-3.png": ["covers/recharts-donut-chart.webp", "Donut chart"],
    "/feature-4.png": ["covers/recharts-bar-chart.webp", "Bar chart"],
    "/feature-5.png": ["covers/tanstack-column-chooser.webp", "Team directory"],
    "/cults.png": ["covers/magicui-globe.webp", "Globe"],
  },
  "cultui-loading-carousel": {
    "/placeholders/cult-snips.png": ["covers/magicui-animated-list.webp", "Notification list"],
    "/placeholders/cult-dir.png": ["covers/tanstack-column-chooser.webp", "Team directory"],
    "/placeholders/cult-rune.png": ["covers/launchui-hero.webp", "Landing page"],
    "/placeholders/cult-manifest.png": ["covers/magicui-globe.webp", "Globe"],
    "/placeholders/cult-seo.png": ["covers/recharts-line-chart.webp", "Line chart"],
  },
  "animata-clock-with-photo": {
    "https://animata.design/jumping-man.png": ["demo-samples/balloon.svg", "Hot air balloon"],
  },
  "animata-flight-widget": {
    "https://seeklogo.com/images/A/air-canada-logo-A0180CCDB8-seeklogo.com.png": [
      "demo-samples/flight.svg",
      "Flight",
    ],
  },
};

export function sampleFor(key: string, src: string, base: string) {
  const samples = Object.hasOwn(demoSamples, key) ? demoSamples[key] : undefined;
  if (!samples || !Object.hasOwn(samples, src)) return;
  const [file, alt] = samples[src];
  return { src: base + file, alt };
}
