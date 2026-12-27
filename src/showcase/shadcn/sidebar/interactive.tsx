// Original UI Vault example · 2026-12-28 · shadcn/ui (MIT)
// https://ui.shadcn.com/docs/components/sidebar
"use client";
import { useEffect, useRef, useState } from "react";
import { CalendarDays, Inbox, PanelLeft, Star, X } from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
  useSidebar,
} from "./sidebar";

const tasks = [
  { title: "Review new icons", today: true, important: true },
  { title: "Write release notes", today: true, important: false },
  { title: "Test mobile layout", today: false, important: true },
  { title: "Share the prototype", today: false, important: false },
];
const views = [
  { name: "Inbox", icon: Inbox, items: tasks },
  { name: "Today", icon: CalendarDays, items: tasks.filter((task) => task.today) },
  { name: "Starred", icon: Star, items: tasks.filter((task) => task.important) },
];

function Workspace() {
  const { isMobile, openMobile, open, toggleSidebar, setOpenMobile } = useSidebar();
  const trigger = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const [view, setView] = useState(views[0]);
  const [done, setDone] = useState<string[]>(["Review new icons"]);
  useEffect(() => {
    if (isMobile && wasOpen.current && !openMobile) trigger.current?.focus();
    wasOpen.current = openMobile;
  }, [isMobile, openMobile]);

  return (
    <>
      <Sidebar collapsible="icon">
        <SidebarContent>
          <SidebarGroup>
            <div className="flex items-center justify-between gap-2">
              <SidebarGroupLabel>Workspace</SidebarGroupLabel>
              {isMobile && (
                <button
                  type="button"
                  className="vault-icon"
                  aria-label="Close sidebar"
                  onClick={() => setOpenMobile(false)}
                >
                  <X size={16} />
                </button>
              )}
            </div>
            <SidebarMenu>
              {views.map(({ name, icon: Icon }, index) => (
                <SidebarMenuItem key={name}>
                  <SidebarMenuButton
                    type="button"
                    className="min-h-10 cursor-pointer bg-transparent data-[active=true]:bg-accent-soft data-[active=true]:text-accent-text"
                    isActive={view.name === name}
                    aria-current={view.name === name ? "page" : undefined}
                    aria-label={name}
                    title={name}
                    onClick={() => {
                      setView(views[index]);
                      if (isMobile) setOpenMobile(false);
                    }}
                  >
                    <Icon aria-hidden="true" />
                    <span>{name}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroup>
        </SidebarContent>
      </Sidebar>
      <div className="mx-auto w-full min-w-0 max-w-md rounded-2xl border border-border bg-panel p-4 text-sm shadow-sm">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          {isMobile ? (
            <button
              ref={trigger}
              type="button"
              aria-expanded={openMobile}
              aria-haspopup="dialog"
              onClick={toggleSidebar}
              className="vault-control"
            >
              <PanelLeft size={16} />
              Open sidebar
            </button>
          ) : (
            <SidebarTrigger aria-expanded={open} type="button" className="size-9" />
          )}
          <span className="text-xs tabular-nums text-muted-fg" role="status">
            {view.items.filter((item) => !done.includes(item.title)).length} remaining
          </span>
        </div>
        <h2 className="text-lg font-semibold tracking-tight">{view.name}</h2>
        <ul className="mt-2 divide-y divide-border">
          {view.items.map(({ title, important }) => (
            <li key={title}>
              <label className="flex min-h-11 cursor-pointer items-center gap-3 py-1.5">
                <input
                  type="checkbox"
                  checked={done.includes(title)}
                  onChange={(e) =>
                    setDone(e.target.checked ? [...done, title] : done.filter((t) => t !== title))
                  }
                  className="peer size-4 shrink-0 accent-accent-solid"
                />
                <span className="min-w-0 flex-1 peer-checked:text-muted-fg peer-checked:line-through">
                  {title}
                </span>
                {important && (
                  <Star
                    size={15}
                    className="shrink-0 fill-amber-400 text-amber-500"
                    aria-label="Starred"
                  />
                )}
              </label>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}

export default function Preview() {
  return (
    <SidebarProvider className="min-h-0 items-center">
      <Workspace />
    </SidebarProvider>
  );
}
