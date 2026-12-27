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
export const Content = lazy(() => (embedded ? import("@/components/demo") : import("@/App")));

// BASE_URL is "/" in dev and "/ui-vault/" in production (GitHub Pages subpath)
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
