import { useLocation, useNavigate } from "react-router-dom";
import { useCallback, useEffect, useState } from "react";
import { Command, Menu, Moon, PanelLeftOpen, Search, Shuffle, Sun, X } from "lucide-react";
import { UpdateNotice } from "./update-notice";
import { entries } from "@/data";
import { toggleTheme, useTheme } from "@/lib/theme";

const demos = entries.filter((e) => e.previewKey);
function SearchBox() {
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const global =
    [
      "/colors",
      "/builder",
      "/gallery",
      "/charts",
      "/loaders",
      "/libraries/compare",
      "/libraries/match",
    ].includes(pathname.replace(/\/+$/, "")) ||
    pathname.startsWith("/component/") ||
    pathname.startsWith("/kits/");
  const current = new URLSearchParams(search).get("q") ?? "";
  const [value, setValue] = useState(current);
  const [old, setOld] = useState(current);
  if (old !== current) {
    setOld(current);
    setValue(current);
  }
  const submit = useCallback(
    (q: string) => {
      const p = new URLSearchParams(global ? "" : search);
      if (q) p.set("q", q);
      else p.delete("q");
      p.delete("page");
      void navigate(
        { pathname: global ? "/" : pathname, search: p.toString() },
        { replace: !global },
      );
    },
    [global, search, navigate, pathname],
  );
  useEffect(() => {
    if (current === value || global) return;
    const id = setTimeout(() => submit(value), 130);
    return () => clearTimeout(id);
  }, [value, current, submit, global]);
  const placeholder = global
    ? "Search all components and press Enter…"
    : pathname === "/kits"
      ? "Search starter kits…"
      : pathname === "/collections"
        ? "Search collections, notes, components…"
        : pathname.startsWith("/collections/")
          ? "Search components and notes…"
          : pathname === "/libraries"
            ? "Search libraries…"
            : pathname === "/shortlist"
              ? "Search shortlisted components…"
              : pathname === "/favorites"
                ? "Search saved components…"
                : pathname === "/recent"
                  ? "Search recently viewed…"
                  : "Search components, tags or @library…";
  return (
    <form
      role="search"
      className="relative flex h-10 min-w-0 max-w-[560px] flex-1 items-center gap-2.5 rounded-[10px] border border-border bg-panel pl-3.5 pr-2 focus-within:border-ring max-sm:[&:not(:focus-within)>button]:hidden max-sm:focus-within:absolute max-sm:focus-within:inset-x-3 max-sm:focus-within:z-10 max-sm:focus-within:max-w-none"
      onSubmit={(e) => {
        e.preventDefault();
        submit(value);
      }}
    >
      <Search
        size={17}
        className={value ? "shrink-0 text-muted-fg max-[420px]:hidden" : "shrink-0 text-muted-fg"}
      />
      <input
        id="catalog-search"
        type="search"
        autoComplete="off"
        aria-label={placeholder.slice(0, -1)}
        placeholder="Search…"
        className="peer h-full min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-faint-fg sm:text-sm sm:placeholder:text-transparent [&::-webkit-search-cancel-button]:hidden"
        value={value}
        onChange={(e) => setValue(e.target.value)}
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute left-10 right-10 hidden truncate text-sm text-faint-fg sm:peer-placeholder-shown:block"
      >
        {placeholder}
      </span>
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          className="vault-icon"
          onClick={() => {
            setValue("");
            document.getElementById("catalog-search")?.focus();
          }}
        >
          <X size={16} />
        </button>
      ) : (
        <kbd className="hidden h-5 min-w-5 place-items-center rounded border border-border px-1 font-sans text-xs text-faint-fg sm:grid">
          /
        </kbd>
      )}
    </form>
  );
}

export function Topbar({
  collapsed,
  onExpand,
  onOpenMenu,
  onOpenPalette,
}: {
  collapsed: boolean;
  onExpand: () => void;
  onOpenMenu: () => void;
  onOpenPalette: () => void;
}) {
  const theme = useTheme();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  function surprise() {
    const pool = demos.filter((e) => pathname !== "/component/" + e.id);
    void navigate("/component/" + pool[Math.floor(Math.random() * pool.length)].id);
  }
  return (
    <header className="sticky top-0 z-30 border-b border-border bg-bg">
      <div className="vault-width flex h-16 items-center gap-2 sm:h-[72px] sm:gap-4">
        <button
          type="button"
          aria-label="Open menu"
          className="vault-icon -ml-1 lg:hidden"
          onClick={onOpenMenu}
        >
          <Menu size={20} />
        </button>
        {collapsed && (
          <button
            type="button"
            aria-label="Expand sidebar"
            className="vault-icon hidden lg:inline-flex"
            onClick={onExpand}
          >
            <PanelLeftOpen size={18} />
          </button>
        )}
        <SearchBox key={pathname} />
        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <UpdateNotice />
          <button
            type="button"
            aria-label="Surprise me"
            title="Open a random live preview"
            onClick={surprise}
            className="vault-control max-sm:size-9 max-sm:border-none max-sm:bg-transparent max-sm:p-0"
          >
            <Shuffle size={15} />
            <span className="hidden sm:block">Surprise me</span>
          </button>
          <span aria-hidden className="mx-2 hidden h-5 w-px bg-border sm:block" />
          <button
            type="button"
            aria-label="Quick jump"
            title="Quick jump (Ctrl K)"
            onClick={onOpenPalette}
            className="vault-icon"
          >
            <Command size={17} />
          </button>
          <button
            type="button"
            aria-label="Toggle theme"
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            className="vault-icon"
            onClick={toggleTheme}
          >
            {theme === "dark" ? <Sun size={19} /> : <Moon size={18} />}
          </button>
        </div>
      </div>
    </header>
  );
}
