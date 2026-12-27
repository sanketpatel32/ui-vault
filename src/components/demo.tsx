import { Component, lazy, Suspense, type ReactNode } from "react";
import "@/showcase.css";
import { sampleFor } from "@/lib/demo-media";
import { showcaseLoaders } from "@/showcase";
import { RouteFallback } from "./route-fallback";

class DemoBoundary extends Component<{ children: ReactNode }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <p data-preview-error="" role="alert" className="max-w-sm text-center text-sm text-muted-fg">
        This demo couldn’t render. Try replaying it or open the example at the source.
      </p>
    ) : (
      this.props.children
    );
  }
}

const params = new URLSearchParams(window.location.search);
const key = params.get("preview") ?? "";
const Preview = Object.hasOwn(showcaseLoaders, key)
  ? lazy(async () => {
      const [demo, { withReducedMotion }] = await Promise.all([
        showcaseLoaders[key](),
        import("@/showcase/reduced-motion"),
      ]);
      return { default: withReducedMotion(demo.default, key) };
    })
  : null;

export default function Demo() {
  return (
    <div
      className="preview-dots flex min-h-dvh items-center justify-center-safe p-5"
      onErrorCapture={(event) => {
        const target = event.target;
        if (!(target instanceof HTMLImageElement)) return;
        const sample = sampleFor(key, target.getAttribute("src") ?? "", import.meta.env.BASE_URL);
        if (!sample) return;
        target.alt = sample.alt;
        target.title = "UI Vault sample image";
        target.removeAttribute("srcset");
        target.src = sample.src;
      }}
    >
      <DemoBoundary>
        <Suspense fallback={<RouteFallback />}>
          {Preview ? <Preview /> : <p>Preview unavailable</p>}
        </Suspense>
      </DemoBoundary>
    </div>
  );
}
