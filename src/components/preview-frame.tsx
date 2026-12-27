import { lazy, Suspense, useState } from "react";
import { Code2, Eye, Monitor, Moon, RotateCcw, Smartphone, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { RouteFallback } from "./route-fallback";

const DemoSource = lazy(() => import("./demo-source"));

export function PreviewFrame({ name, previewKey }: { name: string; previewKey: string }) {
  const theme = useTheme();
  const [code, setCode] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [forced, setForced] = useState<"light" | "dark">();
  const [restart, setRestart] = useState(0);
  const canvas = forced ?? theme;
  const nextTheme = canvas === "dark" ? "light" : "dark";
  const toggleSize = mobile ? "Full width" : "Phone width";
  const url =
    import.meta.env.BASE_URL +
    "?" +
    new URLSearchParams({ preview: previewKey, theme: canvas }).toString();
  return (
    <section
      aria-label="Component example"
      className="@container min-w-0 overflow-clip rounded-2xl border border-border bg-panel"
    >
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-1 border-b border-border px-1.5 py-2 @sm:px-3">
        <div className="flex items-center gap-1 text-[.8125rem] font-medium text-muted-fg">
          <button
            type="button"
            aria-pressed={!code}
            onClick={() => setCode(false)}
            className="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-1.5 @xs:px-2.5 aria-pressed:bg-muted aria-pressed:text-fg"
          >
            <Eye size={15} className="hidden @min-[340px]:block" />
            Preview
          </button>
          <button
            type="button"
            aria-pressed={code}
            onClick={() => setCode(true)}
            className="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-1.5 @xs:px-2.5 aria-pressed:bg-muted aria-pressed:text-fg"
          >
            <Code2 size={15} className="hidden @min-[340px]:block" />
            Demo code
          </button>
        </div>
        {!code && (
          <div className="flex items-center">
            <button
              type="button"
              className="vault-icon hidden @min-[400px]:inline-flex"
              aria-label={toggleSize}
              title={toggleSize}
              aria-pressed={mobile}
              onClick={() => setMobile((v) => !v)}
            >
              {mobile ? <Monitor size={16} /> : <Smartphone size={16} />}
            </button>
            <button
              type="button"
              className="vault-icon"
              aria-label={"Preview in " + nextTheme + " mode"}
              title={"Preview in " + nextTheme + " mode"}
              onClick={() => setForced(nextTheme)}
            >
              {canvas === "dark" ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <button
              type="button"
              className="vault-icon"
              aria-label="Replay preview"
              title="Replay preview"
              onClick={() => setRestart((v) => v + 1)}
            >
              <RotateCcw size={15} />
            </button>
          </div>
        )}
      </div>
      {code ? (
        <Suspense fallback={<RouteFallback />}>
          <DemoSource previewKey={previewKey} />
        </Suspense>
      ) : (
        <iframe
          title={name + " interactive preview"}
          key={url + restart}
          src={url}
          className={
            "mx-auto block h-[clamp(345px,50dvh,560px)] w-full " +
            (mobile ? "max-w-[390px] border-x border-border" : "")
          }
        />
      )}
    </section>
  );
}
