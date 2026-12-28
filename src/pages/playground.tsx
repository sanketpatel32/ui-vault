import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  ChevronsUpDown,
  Columns2,
  ScanLine,
  Grid2X2,
  Laptop,
  Monitor,
  MonitorSmartphone,
  Maximize2,
  Moon,
  MousePointer2,
  Ratio,
  RotateCcw,
  Smartphone,
  Sun,
  Tablet,
  RectangleHorizontal,
  SquareDashed,
} from "lucide-react";
import { comparisonPartner, entryById, sourceById } from "@/lib/registry";
import type { EntrySummary } from "@/data";
import { recents } from "@/lib/store";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";
import {
  devices,
  defaultScreens,
  toggleScreen,
  dimension,
  fitScale,
  maxDimension,
  minDimension,
  viewportQuery,
  viewportSettings,
  type Viewport,
} from "@/lib/viewport";
import { accents, accentPair } from "@/lib/accent";
import { AccentButton, AccentEditor } from "@/components/accent-editor";
import { PlaygroundColors } from "@/components/playground-colors";
import { PlaygroundSetups } from "@/components/playground-setups";
import { LayoutTools } from "@/components/layout-tools";
import { StyleInspector } from "@/components/style-inspector";
import type { StyleSample } from "@/lib/inspect";
import { DemoFrame } from "@/components/demo-frame";
import { StarButton } from "@/components/star-button";
import { CollectionButton } from "@/components/collection-button";
import { PhoneLink } from "@/components/phone-link";
import { CopyButton } from "@/components/copy-button";
import { EmptyState } from "@/components/empty-state";

const icons = [Smartphone, Tablet, Laptop, Monitor];

function componentLabel(entry: EntrySummary) {
  return entry.name + " · " + sourceById.get(entry.source)?.name;
}

function SizeField({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (value: number) => void;
}) {
  return (
    <input
      type="number"
      min={minDimension}
      max={maxDimension}
      inputMode="numeric"
      defaultValue={value}
      aria-label={"Viewport " + label}
      title={label + " in pixels"}
      onFocus={(e) => e.target.select()}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          e.currentTarget.value = String(value);
          e.currentTarget.blur();
        }
        if (e.key === "Enter") e.currentTarget.blur();
      }}
      onBlur={(e) => {
        const next = dimension(e.currentTarget.value, value);
        e.currentTarget.value = String(next);
        if (next !== value) onChange(next);
      }}
      className="h-8 w-14 rounded-md border border-border bg-bg px-1 text-center text-base sm:text-[.8125rem] tabular-nums [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
    />
  );
}

function Canvas({
  settings,
  name,
  previewKey,
  revision,
  label,
  onExpand,
}: {
  settings: Viewport;
  name: string;
  previewKey: string;
  revision: number;
  label?: string;
  onExpand?: () => void;
}) {
  const area = useRef<HTMLDivElement>(null);
  const [available, setAvailable] = useState({ width: 0, height: 0 });
  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) =>
      setAvailable({ width: entry.contentRect.width, height: entry.contentRect.height }),
    );
    observer.observe(area.current!);
    return () => observer.disconnect();
  }, []);
  const { width, height } = settings;
  const scale = fitScale(settings, available);
  return (
    <section
      aria-label={(label ?? settings.theme) + " preview"}
      className="relative flex min-h-0 min-w-0 flex-1 flex-col"
    >
      {label && (
        <h2 className="flex min-w-0 items-center justify-center pt-1 text-xs font-medium">
          <button
            type="button"
            className="inline-flex h-9 min-w-0 cursor-pointer items-center gap-2 rounded-md px-3 hover:bg-muted"
            onClick={onExpand}
            title={"Open " + label + (settings.screens.length ? " size" : " alone")}
            aria-label={"Open " + label + (settings.screens.length ? " size" : " alone")}
          >
            <span className="truncate">{label}</span>
            <Maximize2 size={14} className="shrink-0" />
          </button>
        </h2>
      )}
      {settings.split && (
        <h2 className="flex items-center justify-center gap-1.5 pt-2 text-xs font-medium text-fg sm:pt-3">
          {settings.theme === "light" ? <Sun size={14} /> : <Moon size={14} />}
          {settings.theme === "light" ? "Light" : "Dark"}
        </h2>
      )}
      <div
        className={
          settings.split || label ? "min-h-0 flex-1 p-2 sm:p-4" : "min-h-0 flex-1 p-3 sm:p-6"
        }
      >
        <div ref={area} className="flex h-full w-full overflow-auto overscroll-contain">
          <div
            className="relative m-auto shrink-0 overflow-clip rounded-md shadow-xl ring-1 ring-border"
            style={{ width: width * scale, height: height * scale }}
          >
            <DemoFrame
              key={previewKey + ":" + revision}
              name={
                settings.screens.length || settings.split
                  ? name + " — " + (label ?? settings.theme)
                  : (label ?? name)
              }
              previewKey={previewKey}
              theme={settings.theme}
              rtl={settings.rtl}
              text={settings.text}
              dots={settings.dots}
              backdrop={settings.backdrop}
              accent={settings.accent}
              accentInk={settings.ink}
              className="absolute left-0 top-0 origin-top-left bg-bg"
              style={{ width, height, transform: "scale(" + scale + ")" }}
            />
          </div>
        </div>
      </div>
      <p className="pb-3 text-center text-xs tabular-nums text-muted-fg" role="status">
        {width} × {height} px · {Math.round(100 * scale)}%
        {!settings.fit && (width > available.width || height > available.height)
          ? " · Scroll to inspect"
          : ""}
      </p>
    </section>
  );
}

export default function Playground({ changeDemo }: { changeDemo: () => void }) {
  const { id = "" } = useParams();
  const entry = entryById.get(id);
  const nav = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const params = new URLSearchParams(location.search);
  const state = viewportSettings(params, theme);
  const multiple = state.screens.length > 0;
  const partner = multiple || state.split ? undefined : comparisonPartner(id, params.get("with"));
  const [primary, setPrimary] = useState(
    () =>
      devices.find((d) => d.width === state.width && d.height === state.height)?.name ?? "Laptop",
  );
  const [revision, replay] = useState(0);
  const [tools, setTools] = useState(state.rtl || state.text !== 100);
  const workspace = useRef<HTMLDivElement>(null);
  const [editing, setEditing] = useState(false);
  const [inspecting, setInspecting] = useState(false);
  const [pinned, setPinned] = useState<StyleSample>();
  const inspectButton = useRef<HTMLButtonElement>(null);
  function stopInspecting() {
    setInspecting(false);
    inspectButton.current?.focus();
  }
  useEffect(() => {
    if (entry?.previewKey) recents.push(entry.id);
  }, [entry]);
  if (!entry?.previewKey)
    return (
      <div className="vault-width py-12">
        <EmptyState
          title="No playground for this component"
          description="Choose a component with a local live preview."
          action={
            <Link className="vault-control" to="/?live=1">
              Browse live components
            </Link>
          }
        />
      </div>
    );
  function update(patch: Partial<Viewport>) {
    void nav(
      { search: viewportQuery({ ...state, ...patch }, partner?.id) },
      { replace: true, state: location.state },
    );
  }
  const next = state.theme === "dark" ? "light" : "dark";
  // Keep one keyed list in every mode so expanding a device doesn't reload its iframe.
  const frames: { key: string; settings: Viewport; item: EntrySummary }[] = multiple
    ? devices
        .filter((d) => state.screens.includes(d.name))
        .map(({ name, width, height }) => ({
          key: name,
          item: entry,
          settings: { ...state, width, height },
        }))
    : [{ key: primary, item: entry, settings: state }];
  if (state.split) frames.push({ key: "second", item: entry, settings: { ...state, theme: next } });
  if (partner) frames.push({ key: primary, item: partner, settings: state });
  const query = viewportQuery(state, partner?.id);
  const link = new URL(
    import.meta.env.BASE_URL + "playground/" + entry.id + "?" + query,
    window.location.origin,
  ).href;
  return (
    <div
      className="flex h-dvh min-h-[32rem] flex-col"
      onKeyDown={(event) => {
        if (
          inspecting &&
          event.key === "Escape" &&
          !event.defaultPrevented &&
          !document.querySelector("dialog[open]")
        )
          stopInspecting();
      }}
    >
      <header className="flex min-h-16 shrink-0 items-center gap-2 border-b border-border bg-panel px-2 sm:gap-4 sm:px-5">
        <button
          type="button"
          aria-label="Exit playground"
          title="Exit playground"
          className="vault-icon"
          onClick={() => (location.state?.fromVault ? void nav(-1) : void nav("/"))}
        >
          <ArrowLeft size={18} />
        </button>
        <span className="hidden text-sm font-medium text-muted-fg md:block">Playground</span>
        <span aria-hidden className="hidden h-5 w-px bg-border md:block" />
        <h1 className="min-w-0">
          <button
            type="button"
            onClick={changeDemo}
            aria-label={"Switch component — " + entry.name}
            aria-haspopup="dialog"
            title="Switch component (Ctrl K)"
            className="flex max-w-full cursor-pointer items-center gap-2 rounded-lg px-2 py-1 text-left hover:bg-muted"
          >
            <span className="min-w-0">
              <span className="block truncate text-sm font-semibold">{entry.name}</span>
              <span className="block truncate text-xs text-muted-fg">
                {sourceById.get(entry.source)?.name}
              </span>
            </span>
            <ChevronsUpDown size={15} className="shrink-0 text-muted-fg" />
          </button>
        </h1>
        <div className="ml-auto flex shrink-0 items-center gap-0.5 sm:gap-2">
          <PlaygroundSetups
            settings={state}
            apply={(settings) => {
              setEditing(false);
              setInspecting(false);
              setTools(settings.rtl || settings.text !== 100);
              update(settings);
            }}
          />
          <StarButton id={id} className="hidden sm:inline-flex" />
          <CollectionButton entry={entry} />
          <Link
            to={"/component/" + id}
            title="Component details"
            aria-label="Component details"
            className="vault-icon"
          >
            <ArrowUpRight size={18} />
          </Link>
          <PhoneLink url={link} className="hidden sm:inline-flex" />
          <CopyButton
            text={link}
            label="Copy link"
            showLabel
            className="text-xs max-sm:px-2 max-[400px]:w-9 max-[400px]:[&>span]:sr-only"
          />
        </div>
      </header>
      <div className="grid shrink-0 grid-cols-[1fr_auto] items-center gap-x-1 gap-y-1 border-b border-border bg-panel px-2 py-2 sm:flex sm:flex-wrap sm:justify-between lg:px-5">
        <div
          className="flex items-center gap-0 sm:gap-1"
          role="group"
          aria-label="Viewport presets"
        >
          {devices.map(({ name, width, height }, i) => {
            const Icon = icons[i];
            const selected = multiple
              ? state.screens.includes(name)
              : state.width === width && state.height === height;
            const locked =
              multiple && (selected ? state.screens.length === 2 : state.screens.length === 3);
            return (
              <button
                key={name}
                type="button"
                aria-label={name}
                title={name + " · " + width + " × " + height}
                aria-pressed={selected}
                disabled={locked}
                onClick={() =>
                  multiple
                    ? update({ screens: toggleScreen(state.screens, name) })
                    : update({ width, height })
                }
                className="vault-icon w-auto gap-2 px-2 disabled:cursor-default disabled:opacity-50 sm:px-2.5 text-xs font-medium aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
              >
                <Icon size={16} />
                <span className="hidden xl:inline">{name}</span>
              </button>
            );
          })}
        </div>
        <div className="col-span-2 row-start-1 flex items-center justify-center gap-1.5 text-xs text-muted-fg">
          {multiple ? (
            <span className="px-1">Select 2 or 3 devices</span>
          ) : (
            <>
              <SizeField
                key={"w" + state.width}
                label="width"
                value={state.width}
                onChange={(width) => update({ width })}
              />
              ×
              <SizeField
                key={"h" + state.height}
                label="height"
                value={state.height}
                onChange={(height) => update({ height })}
              />
              <button
                type="button"
                className="vault-icon"
                aria-label="Rotate viewport"
                title="Rotate viewport"
                onClick={() => update({ width: state.height, height: state.width })}
              >
                <RectangleHorizontal
                  size={16}
                  className={state.width < state.height ? "rotate-90" : ""}
                />
              </button>
            </>
          )}
          <button
            type="button"
            className="vault-control h-8 min-h-8 px-2 text-xs"
            title={state.fit ? "Show actual size" : "Fit to window"}
            onClick={() => update({ fit: !state.fit })}
          >
            <Ratio size={15} />
            {state.fit ? "100%" : "Fit"}
          </button>
        </div>
        <div className="flex items-center gap-0 sm:gap-1 max-sm:[&>button]:w-[30px]">
          <button
            type="button"
            className="vault-icon lg:w-auto lg:px-2.5 text-xs font-medium aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
            aria-label="Compare devices"
            title={multiple ? "Return to one size" : "Compare devices"}
            aria-pressed={multiple}
            onClick={() => update({ screens: multiple ? [] : defaultScreens, split: false })}
          >
            <MonitorSmartphone size={17} />
            <span className="hidden lg:block">Devices</span>
          </button>
          <button
            type="button"
            className="vault-icon lg:w-auto lg:px-2.5 text-xs font-medium aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
            aria-label="Compare themes"
            title={state.split ? "Return to one theme" : "Compare light and dark themes"}
            aria-pressed={state.split}
            onClick={() => update({ split: !state.split, screens: [] })}
          >
            <Columns2 size={16} />
            <span className="hidden lg:block">Themes</span>
          </button>
          <button
            type="button"
            className="vault-icon"
            aria-label={state.dots ? "Plain background" : "Dotted background"}
            title={state.dots ? "Plain background" : "Dotted background"}
            onClick={() => update({ dots: !state.dots, backdrop: undefined })}
          >
            {state.dots ? <SquareDashed size={17} /> : <Grid2X2 size={16} />}
          </button>
          <button
            type="button"
            className="vault-icon"
            aria-label={state.split ? "Swap themes" : "Preview in " + next + " mode"}
            title={state.split ? "Swap themes" : "Preview in " + next + " mode"}
            onClick={() => update({ theme: next })}
          >
            {next === "light" ? <Sun size={17} /> : <Moon size={17} />}
          </button>
          <button
            type="button"
            className="vault-icon"
            aria-label="Replay preview"
            title="Replay preview"
            onClick={() => replay((v) => v + 1)}
          >
            <RotateCcw size={16} />
          </button>
        </div>
      </div>
      {tools && (
        <LayoutTools
          settings={state}
          name={partner ? componentLabel(entry) + " / " + componentLabel(partner) : entry.name}
          update={update}
          workspace={workspace}
          link={link}
          close={() => setTools(false)}
        />
      )}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        <div
          ref={workspace}
          className={cn(
            "lab-canvas grid min-h-0 min-w-0 flex-1 grid-cols-1",
            frames.length > 1
              ? "max-md:auto-rows-[max(20rem,76%)] max-md:overflow-y-auto max-md:divide-y md:grid-rows-1 md:divide-x divide-border"
              : "grid-rows-1",
            frames.length > 1 && (frames.length === 3 ? "md:grid-cols-3" : "md:grid-cols-2"),
          )}
        >
          {frames.map(({ key, settings, item }) => (
            <Canvas
              key={item.id + ":" + key}
              settings={settings}
              label={multiple ? key : partner ? componentLabel(item) : undefined}
              revision={revision}
              previewKey={item.previewKey!}
              name={item.name}
              onExpand={() => {
                if (partner) {
                  void nav(
                    { pathname: "/playground/" + item.id, search: viewportQuery(settings) },
                    { replace: true, state: location.state },
                  );
                } else {
                  setPrimary(key);
                  update({ screens: [], width: settings.width, height: settings.height });
                }
              }}
            />
          ))}
        </div>
        {inspecting && (
          <StyleInspector
            key={id + ":" + revision + ":" + query}
            name={partner ? "" : componentLabel(entry)}
            pinned={pinned}
            pin={setPinned}
            workspace={workspace}
            close={stopInspecting}
          />
        )}
      </div>
      {editing && (
        <AccentEditor
          accent={state.accent}
          ink={state.ink}
          changeInk={(ink) => update({ ink })}
          change={(accent) => update({ accent })}
          close={() => setEditing(false)}
        />
      )}
      <footer className="flex shrink-0 flex-wrap items-center justify-center gap-x-3 gap-y-1 border-t border-border bg-panel px-3 py-2 sm:justify-between sm:px-5">
        <div
          role="group"
          aria-label="Accent color"
          className="flex items-center max-sm:[&>button]:w-8"
        >
          <span
            className="mr-2 text-xs font-medium text-muted-fg max-[350px]:sr-only"
            title="Applies to components that use the shared accent token"
          >
            Accent
          </span>
          {(Object.keys(accents) as (keyof typeof accents)[]).map((key) => (
            <button
              type="button"
              key={key}
              title={key === "default" ? "Original accent" : "Use " + key + " accent"}
              aria-label={key + " accent"}
              aria-pressed={state.accent === key}
              onClick={() => update({ accent: key, ink: undefined })}
              className="vault-icon rounded-full"
            >
              <span
                style={{
                  backgroundColor: accents[key] || "var(--accent)",
                  color: accentPair(key)?.ink ?? "var(--accent-fg)",
                }}
                className={cn(
                  "grid size-5 place-items-center rounded-full",
                  state.accent === key && "ring-1 ring-fg ring-offset-2 ring-offset-panel",
                )}
              >
                {state.accent === key && <Check size={12} />}
              </span>
            </button>
          ))}
          <PlaygroundColors
            settings={state}
            apply={(patch) => {
              setEditing(false);
              setInspecting(false);
              update(patch);
            }}
          />
          <AccentButton
            accent={state.accent}
            open={editing}
            toggle={() => {
              setInspecting(false);
              setEditing((v) => !v);
            }}
          />
        </div>
        <div className="flex flex-wrap items-center justify-center gap-2">
          <button
            type="button"
            ref={inspectButton}
            className="vault-control aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
            aria-label="Inspect styles"
            title="Inspect styles"
            aria-pressed={inspecting}
            onClick={(event) => {
              setEditing(false);
              setTools(false);
              setInspecting(!inspecting);
              if (!inspecting && !event.detail) {
                requestAnimationFrame(() =>
                  workspace.current
                    ?.querySelector<HTMLButtonElement>('[aria-describedby="inspect-hint"]')
                    ?.focus(),
                );
              }
            }}
          >
            <MousePointer2 size={15} />
            <span className="max-[440px]:sr-only">Inspect</span>
          </button>
          <button
            type="button"
            className="vault-control aria-expanded:text-accent-text"
            aria-label="Layout tools"
            title="Layout tools"
            aria-expanded={tools}
            onClick={() => {
              setInspecting(false);
              setTools((v) => !v);
            }}
          >
            <ScanLine size={15} />
            <span className="max-[380px]:sr-only">Layout</span>
            {!tools && (state.rtl || state.text !== 100) && (
              <span
                className="size-1.5 rounded-full bg-accent-text"
                aria-label="Custom layout active"
              />
            )}
          </button>
          <button
            type="button"
            className="cursor-pointer rounded-md px-1.5 py-2 text-xs font-medium text-muted-fg hover:text-fg"
            onClick={() => {
              setEditing(false);
              setTools(false);
              setInspecting(false);
              setPinned(undefined);
              update(viewportSettings(new URLSearchParams(), theme));
            }}
          >
            Reset
          </button>
          <CopyButton
            entries={partner ? [entry, partner] : [entry]}
            label={partner ? "Copy both install commands" : "Copy install command"}
            showLabel
            className="text-xs max-[440px]:w-9 max-[440px]:px-0 max-[440px]:[&>span]:sr-only"
          />
        </div>
      </footer>
    </div>
  );
}
