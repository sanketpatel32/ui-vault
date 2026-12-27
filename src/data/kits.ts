// Kits reference existing registry entries. Keep installation and licensing data in the registry.
export interface Kit {
  slug: string;
  name: string;
  description: string;
  tint: string;
  picks: [id: string, usage: string][];
}

export const kits: Kit[] = [
  {
    slug: "product-launch",
    name: "Product launch",
    description: "Introduce a product, explain pricing and turn interest into signups.",
    tint: "#574ba8",
    picks: [
      ["aceternity-aurora-background", "Set the backdrop behind the opening section."],
      ["launchui-hero", "Lead with the problem you solve and a product image."],
      ["magicui-shimmer-button", "Give the primary signup action a single visual accent."],
      ["launchui-pricing", "Show plan differences beside the monthly and annual prices."],
      ["launchui-faq", "Answer common questions about billing and cancellation."],
      ["launchui-cta", "Repeat the signup action after the last question."],
    ],
  },
  {
    slug: "analytics",
    name: "Analytics dashboard",
    description: "Explore changes over time and drill into the records behind them.",
    tint: "#1d7767",
    picks: [
      ["shadcn-chart", "Plot the main metric over the selected date range."],
      ["numberflow-group", "Show the current total and the change from the previous period."],
      ["kiboui-contribution-graph", "Reveal seasonal patterns with one cell per day."],
      ["shadcn-date-picker", "Use a single date range to filter the charts and table."],
      ["shadcn-data-table", "Let people sort and inspect the records behind the totals."],
      ["shadcn-skeleton", "Reserve chart and row space while new results load."],
    ],
  },
  {
    slug: "checkout",
    name: "Checkout",
    description: "Guide a shopper from delivery choices to an order summary.",
    tint: "#914669",
    picks: [
      ["kiboui-credit-card", "Show a masked preview of the selected payment method."],
      ["originui-stepper", "Mark the current stage and show how many steps remain."],
      ["shadcn-calendar", "Offer a delivery date for scheduled orders."],
      ["shadcn-field", "Group address inputs and keep errors beside the relevant field."],
      ["shadcn-radio-group", "Present shipping speeds with a price for each option."],
      ["numberflow-numberflow", "Update the order total when the delivery option changes."],
    ],
  },
  {
    slug: "assistant",
    name: "AI chat",
    description: "Build a conversation with prompt suggestions, file uploads and code.",
    tint: "#36588d",
    picks: [
      ["shadcn-message", "Distinguish questions from replies with a consistent author label."],
      ["cultui-prompt-library", "Offer example prompts when a conversation is empty."],
      ["kiboui-code-block", "Show code in a dedicated block with its own copy action."],
      [
        "shadcn-message-scroller",
        "Follow new replies while preserving a reader’s position in older messages.",
      ],
      ["shadcn-attachment", "Show file names and upload progress before sending."],
      ["shadcn-textarea", "Give the composer room for multi-line prompts."],
    ],
  },
  {
    slug: "project-tracker",
    name: "Project tracker",
    description: "Switch between work in progress, deadlines and team assignments.",
    tint: "#82602d",
    picks: [
      ["kiboui-kanban", "Group tasks into columns by status and allow drag and drop."],
      ["kiboui-gantt", "Show dependencies and overlapping milestones on a timeline."],
      ["kiboui-avatar-stack", "Identify collaborators without expanding the task card."],
      ["kiboui-calendar", "Surface upcoming due dates in a monthly view."],
      ["kiboui-list", "Offer a compact alternative to the board for sorting by priority."],
      ["shadcn-command", "Jump to a task by name or create one from the keyboard."],
    ],
  },
  {
    slug: "developer-docs",
    name: "Developer docs",
    description: "Walk readers through setup, file structure and code changes.",
    tint: "#544783",
    picks: [
      ["magicui-terminal", "Show what a successful installation looks like."],
      ["magicui-file-tree", "Point out where the new files belong."],
      ["magicui-code-comparison", "Highlight the exact lines that change during setup."],
      ["cossui-tabs", "Group equivalent examples by language or package manager."],
      ["shadcn-command", "Make page titles and API references searchable."],
      ["shadcn-accordion", "Keep troubleshooting steps close to the code they address."],
    ],
  },
];
