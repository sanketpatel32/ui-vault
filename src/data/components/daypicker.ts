import type { UIEntry } from "../types";

const demos: [slug: string, name: string, description: string, tags: string[], path: string][] = [
  [
    "calendar",
    "Calendar",
    "Pick an upcoming weekday for an appointment. Skip past dates and weekends or jump to the next business day.",
    ["appointment", "weekday", "disabled"],
    "selections/single-mode",
  ],
  [
    "date-range-picker",
    "Date Range Picker",
    "Select check-in and check-out dates for a stay, see the night count and start another range in one click.",
    ["range", "booking", "hotel"],
    "selections/range-mode",
  ],
  [
    "multiple-dates",
    "Multiple Dates",
    "Plan up to five individual sessions. Review selected dates in order, jump to the earliest one or clear the list.",
    ["multiple", "schedule", "training"],
    "selections/multiple-mode",
  ],
  [
    "date-picker",
    "Date Picker",
    "Type a date or choose it on a calendar. Keep the month in sync and catch invalid dates, including leap days.",
    ["input", "validation", "form"],
    "guides/input-fields",
  ],
];

export const daypicker: UIEntry[] = demos.map(([slug, name, description, tags, path]) => ({
  id: "daypicker-" + slug,
  previewKey: "daypicker-" + slug,
  name,
  description,
  source: "daypicker",
  sourceCategory: "Selections",
  category: "forms",
  tags: ["date", "calendar", "daypicker", "project-zip", ...tags],
  sourceUrl: "https://daypicker.dev/" + path,
  license: "mit",
  previewMode: "live",
  install: "npm install @daypicker/react@10",
}));
