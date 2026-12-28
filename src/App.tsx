import { lazy, Suspense, useEffect, useLayoutEffect, useState } from "react";
import { Route, Routes, useLocation, useMatch, useNavigationType } from "react-router-dom";
import { useSelection, type Selection } from "@/lib/use-selection";
import { Sidebar } from "@/components/sidebar";
import { Topbar } from "@/components/topbar";
import { CommandPalette } from "@/components/command-palette";
import { OpenSelection } from "@/components/open-selection";
import { packedPicks, useIndexedPicks } from "@/lib/packed-picks";
import { RouteFallback } from "@/components/route-fallback";
import { pageTitle } from "@/lib/page-title";
import { Kits, KitDetail } from "@/pages/kits";
import { Collections } from "@/pages/collections";
import { Browse } from "@/pages/browse";
import { NotFound } from "@/pages/not-found";
import { Libraries } from "@/pages/source";

const Tools = lazy(() => import("@/pages/tools"));
const SavedColors = lazy(() => import("@/pages/saved-colors"));
const ColorLab = lazy(() => import("@/pages/color-lab"));
const ProjectBuilder = lazy(() => import("@/pages/project-builder"));
const GalleryStudio = lazy(() => import("@/pages/gallery-studio"));
const LoadingLab = lazy(() => import("@/pages/loading-lab"));
const ChartStudio = lazy(() => import("@/pages/chart-studio"));
const LibraryMatch = lazy(() => import("@/pages/library-match"));
const LibraryCompare = lazy(() => import("@/pages/library-compare"));
const Playground = lazy(() => import("@/pages/playground"));
const ComponentDetail = lazy(() =>
  import("@/pages/component-detail").then((m) => ({ default: m.ComponentDetail })),
);

const positions = new Map<string, number>();
function Page({ selection }: { selection: Selection }) {
  const location = useLocation();
  const navigation = useNavigationType();
  useLayoutEffect(() => {
    if (navigation === "POP") window.scrollTo(0, positions.get(location.key) ?? 0);
    else if (!location.state?.keepScroll) window.scrollTo(0, 0);
    // Record while the outgoing page is still tall enough. After React replaces
    // the grid, the browser may already have clamped scrollY to the detail page.
    function remember() {
      positions.set(location.key, window.scrollY);
      if (positions.size > 60) positions.delete(positions.keys().next().value!);
    }
    window.addEventListener("scroll", remember, { passive: true });
    return () => window.removeEventListener("scroll", remember);
  }, [location.key, location.state, navigation]);
  const code = ["/", "/browse", "/builder"].includes(location.pathname)
    ? packedPicks(new URLSearchParams(location.search))
    : null;
  const sharedPick = useIndexedPicks(code);
  if (code !== null && !sharedPick) return <OpenSelection key={code} code={code} />;
  const catalog = <Browse selection={selection} sharedPick={sharedPick} />;
  return (
    <Routes>
      <Route path="/" element={catalog} />
      <Route path="/browse" element={catalog} />
      <Route path="/c/:slug" element={catalog} />
      <Route path="/source/:sourceId" element={catalog} />
      <Route path="/tools/:id?" element={<Tools />} />
      <Route path="/kits" element={<Kits />} />
      <Route path="/kits/:slug" element={<KitDetail />} />
      <Route path="/colors" element={<ColorLab />} />
      <Route path="/colors/saved" element={<SavedColors />} />
      <Route path="/builder" element={<ProjectBuilder sharedPick={sharedPick} />} />
      <Route path="/loaders" element={<LoadingLab />} />
      <Route path="/gallery" element={<GalleryStudio />} />
      <Route path="/charts" element={<ChartStudio />} />
      <Route path="/shortlist" element={<Browse collection="shortlist" />} />
      <Route path="/favorites" element={<Browse collection="saved" />} />
      <Route path="/collections" element={<Collections />} />
      <Route path="/collections/:collectionId" element={<Browse collection="project" />} />
      <Route path="/recent" element={<Browse collection="recent" selection={selection} />} />
      <Route path="/libraries/match" element={<LibraryMatch />} />
      <Route path="/libraries/compare" element={<LibraryCompare />} />
      <Route path="/libraries" element={<Libraries />} />
      <Route path="/component/:id" element={<ComponentDetail key={location.pathname} />} />
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
export default function App() {
  const selection = useSelection();
  const [mobile, setMobile] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [palette, setPalette] = useState(false);
  const { pathname, search } = useLocation();
  const playground = useMatch("/playground/:id");
  const title =
    (pathname === "/" || pathname === "/browse") && new URLSearchParams(search).has("pick")
      ? "Shared shortlist · UI Vault"
      : pageTitle(pathname);
  useEffect(() => {
    document.title = title;
  }, [title]);
  useEffect(() => {
    const previous = history.scrollRestoration;
    history.scrollRestoration = "manual";
    const onKey = (e: KeyboardEvent) => {
      if (e.defaultPrevented || (!palette && document.querySelector("dialog[open]"))) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setPalette((v) => !v);
      } else if (
        !palette &&
        e.key === "/" &&
        !e.metaKey &&
        !e.ctrlKey &&
        !(
          e.target instanceof HTMLElement &&
          (e.target.matches("input,textarea,select") || e.target.isContentEditable)
        )
      ) {
        e.preventDefault();
        if (playground) setPalette(true);
        else document.querySelector<HTMLInputElement>("#catalog-search")?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      history.scrollRestoration = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [palette, playground]);
  if (playground)
    return (
      <main>
        <Suspense fallback={<RouteFallback />}>
          <Routes>
            <Route
              path="/playground/:id"
              element={<Playground changeDemo={() => setPalette(true)} />}
            />
          </Routes>
        </Suspense>
        <CommandPalette open={palette} onClose={() => setPalette(false)} playground />
      </main>
    );
  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-lg focus:bg-panel focus:px-3 focus:py-2"
      >
        Skip to content
      </a>
      <Sidebar
        mobile={mobile}
        collapsed={collapsed}
        onClose={() => setMobile(false)}
        onCollapse={() => setCollapsed(true)}
      />
      <div className={collapsed ? "" : "lg:pl-[246px]"}>
        <Topbar
          collapsed={collapsed}
          onExpand={() => setCollapsed(false)}
          onOpenMenu={() => setMobile(true)}
          onOpenPalette={() => setPalette(true)}
        />
        <main id="main" tabIndex={-1} className="vault-width pb-14 pt-6 sm:pt-8 focus:outline-none">
          <Suspense fallback={<RouteFallback />}>
            <Page selection={selection} />
          </Suspense>
        </main>
      </div>
      <CommandPalette open={palette} onClose={() => setPalette(false)} />
      <div aria-live="polite" aria-atomic="true" className="sr-only">
        {title}
      </div>
    </div>
  );
}
