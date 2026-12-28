import { PinnedSearches } from "./pinned-searches";
import { ManagerSelect } from "./manager-select";
import { useEffect, useRef } from "react";
import { Link, NavLink, useLocation } from "react-router-dom";
import {
  Box,
  Wrench,
  ChartNoAxesCombined,
  ChartSpline,
  Timer,
  Palette,
  ChevronDown,
  CircleHelp,
  ClipboardList,
  Clock3,
  Compass,
  FileText,
  FolderCode,
  Folders,
  Layers,
  FormInput,
  Grid2X2,
  Images,
  LayoutDashboard,
  LayoutPanelTop,
  Library,
  ListChecks,
  LogIn,
  MessageCircle,
  MousePointerClick,
  PanelLeftClose,
  PanelTop,
  PanelsTopLeft,
  PanelBottom,
  Pointer,
  Quote,
  Rows3,
  Shapes,
  Sparkles,
  Type,
  Video,
  WalletCards,
  X,
  Bookmark,
  Hash,
  Loader,
  type LucideIcon,
} from "lucide-react";
import { groupedCategories, entryById } from "@/lib/registry";
import { sources, entries } from "@/data";
import {
  collections,
  draftSelection,
  projectDraft,
  favorites,
  recents,
  pinnedSearches,
  searchKey,
  useStore,
} from "@/lib/store";
import { cn } from "@/lib/utils";

const icons: Record<string, LucideIcon> = {
  "text-animation": Type,
  backgrounds: Images,
  "3d-webgl": Box,
  buttons: MousePointerClick,
  cards: WalletCards,
  navigation: PanelTop,
  forms: FormInput,
  overlays: PanelsTopLeft,
  numbers: Hash,
  "micro-interactions": Sparkles,
  feedback: Loader,
  "data-display": ChartNoAxesCombined,
  chat: MessageCircle,
  pdf: FileText,
  video: Video,
  hero: LayoutPanelTop,
  features: Grid2X2,
  pricing: ClipboardList,
  testimonials: Quote,
  cta: Pointer,
  faq: CircleHelp,
  footers: PanelBottom,
  "sections-misc": Rows3,
  dashboards: LayoutDashboard,
  auth: LogIn,
};
const groups = groupedCategories();

function Navigation({ onClose, onCollapse }: { onClose: () => void; onCollapse?: () => void }) {
  const saved = useStore(favorites);
  const picks = useStore(draftSelection);
  const draft = useStore(projectDraft);
  const projects = useStore(collections);
  const lastDemo =
    useStore(recents).find((id) => entryById.get(id)?.previewKey) ??
    entries.find((e) => e.previewKey && e.featured && e.thumbnail)?.id;
  const { pathname, search } = useLocation();
  const pins = useStore(pinnedSearches);
  const pinned =
    pathname === "/browse" && pins.some((p) => p.query === searchKey(new URLSearchParams(search)));
  function link(to: string, Icon: LucideIcon, name: string, count?: number) {
    return (
      <NavLink
        key={to}
        to={to}
        title={name}
        onClick={onClose}
        className={({ isActive }) =>
          cn(
            "nav-item",
            (isActive || (to === "/" && pathname === "/browse" && !pinned)) && "nav-current",
          )
        }
      >
        <Icon size={17} strokeWidth={1.75} aria-hidden />
        <span className="min-w-0 leading-snug">{name}</span>
        {count !== undefined && (
          <span className="ml-auto text-xs tabular-nums text-faint-fg">{count}</span>
        )}
      </NavLink>
    );
  }
  return (
    <>
      <div className="flex h-[72px] shrink-0 items-center justify-between px-5">
        <Link
          to="/"
          className="flex items-center gap-2.5 text-xl font-bold tracking-[-.045em]"
          onClick={onClose}
        >
          <img
            src={import.meta.env.BASE_URL + "favicon.svg"}
            alt=""
            width="31"
            height="31"
            className="mt-1"
          />
          UI Vault
        </Link>
        <button
          type="button"
          className="vault-icon -mr-1"
          onClick={onCollapse ?? onClose}
          aria-label={onCollapse ? "Collapse sidebar" : "Close menu"}
        >
          {onCollapse ? <PanelLeftClose size={17} /> : <X size={19} />}
        </button>
      </div>
      <nav
        aria-label="Library"
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-3 pb-5 pt-3"
      >
        <div className="grid gap-1">
          {link("/", Compass, "Explore")}
          {link("/tools", Wrench, "Tools")}
          {lastDemo && link("/playground/" + lastDemo, PanelsTopLeft, "Playground")}
          {link("/builder", FolderCode, "Project builder", draft.length || undefined)}
          {link("/charts", ChartSpline, "Chart Studio")}
          {link("/gallery", Images, "Gallery Studio")}
          {link("/loaders", Timer, "Loading Lab")}
          {link("/colors", Palette, "Color Lab")}
          {link("/kits", Layers, "Starter kits")}
          {link("/libraries", Library, "Libraries", sources.length)}
          {(picks.length > 0 || pathname === "/shortlist") &&
            link("/shortlist", ListChecks, "Shortlist", picks.length)}
          {link("/favorites", Bookmark, "Saved", saved.length)}
          {link("/collections", Folders, "Collections", projects.length)}
          {link("/recent", Clock3, "Recently viewed")}
        </div>
        <hr className="mx-2.5 my-5" />
        <PinnedSearches onClose={onClose} />
        {groups.map((g) => (
          <details open key={g.group} className="nav-group mb-4">
            <summary className="mb-1 flex cursor-pointer list-none items-center justify-between rounded-md px-3 py-2 text-[.7rem] font-semibold uppercase tracking-[.105em] text-faint-fg hover:text-fg">
              {g.group === "components" ? "Categories" : g.label}
              <ChevronDown size={14} className="group-chevron" />
            </summary>
            {g.items.map((c) => link("/c/" + c.slug, icons[c.slug] ?? Shapes, c.name, c.count))}
          </details>
        ))}
        <a
          className="nav-item"
          href={import.meta.env.BASE_URL + "llms.txt"}
          target="_blank"
          rel="noreferrer"
        >
          <FileText size={16} />
          llms.txt
        </a>
      </nav>
      <div className="flex shrink-0 items-center justify-between gap-1 border-t border-border px-5 py-3 text-xs text-muted-fg">
        Package manager
        <ManagerSelect className="border border-border bg-panel text-fg" />
      </div>
    </>
  );
}

export function Sidebar({
  mobile,
  collapsed,
  onClose,
  onCollapse,
}: {
  mobile: boolean;
  collapsed: boolean;
  onClose: () => void;
  onCollapse: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (!mobile) {
      dialog.close();
      return;
    }
    dialog.showModal();
    const desktop = matchMedia("(min-width: 64rem)");
    function close() {
      if (desktop.matches) dialog.close();
    }
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [mobile]);
  return (
    <>
      {!collapsed && (
        <aside className="vault-sidebar fixed inset-y-0 left-0 z-40 hidden w-[246px] flex-col lg:flex">
          <Navigation onClose={onClose} onCollapse={onCollapse} />
        </aside>
      )}
      <dialog
        ref={ref}
        aria-label="Navigation menu"
        onClose={onClose}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
        className="vault-sidebar m-0 h-dvh max-h-dvh w-72 text-fg backdrop:bg-black/55"
      >
        <div className="flex h-full flex-col">{mobile && <Navigation onClose={onClose} />}</div>
      </dialog>
    </>
  );
}
