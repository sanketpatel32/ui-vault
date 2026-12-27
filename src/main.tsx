import { StrictMode, lazy, Suspense } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { RouteFallback } from "@/components/route-fallback";
import { RootErrorBoundary } from "@/components/root-error-boundary";
import "@/index.css";

// Keep the preview viewport separate so media queries, portals, and theme classes
// belong to the demo. Only a registry loader can supply an executable component.
const params = new URLSearchParams(window.location.search);
const embedded = window.self !== window.top && params.has("preview");
if (embedded) document.documentElement.classList.toggle("dark", params.get("theme") !== "light");
// Keep each dynamic import in its own lazy boundary. Combining these imports in
// one callback can attach the catalog preload list to both branches in production.
export const Content = embedded
  ? lazy(() => import("@/components/demo"))
  : lazy(() => import("@/App"));

// Static hosts serve directory indexes with a trailing slash. Keep router paths
// consistent with in-app navigation, including on reloads of shared links.
const url = new URL(window.location.href);
if (url.pathname !== import.meta.env.BASE_URL && url.pathname.endsWith("/")) {
  url.pathname = url.pathname.replace(/\/+$/, "");
  history.replaceState(history.state, "", url);
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <RootErrorBoundary>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <Suspense fallback={<RouteFallback />}>
          <Content />
        </Suspense>
      </BrowserRouter>
    </RootErrorBoundary>
  </StrictMode>,
);
