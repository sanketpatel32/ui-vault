import { lazy, Suspense, useState } from "react";
import { Link } from "react-router-dom";
import { PhoneLink } from "./phone-link";
import type { CodeRequest } from "@/lib/code-link";
import { DemoFrame } from "./demo-frame";
import { Code2, Eye, Monitor, Moon, RotateCcw, Smartphone, Sun, Maximize2 } from "lucide-react";
import { useTheme } from "@/lib/theme";
import { RouteFallback } from "./route-fallback";

const DemoSource = lazy(() => import("./demo-source"));

export function PreviewFrame({
  name,
  previewKey,
  inline = false,
  expanded = false,
  request,
}: {
  name: string;
  previewKey: string;
  inline?: boolean;
  expanded?: boolean;
  request?: CodeRequest;
}) {
  const theme = useTheme();
  const [code, setCode] = useState(!!request);
  const [mobile, setMobile] = useState(false);
  const [forced, setForced] = useState<"light" | "dark">();
  const [restart, setRestart] = useState(0);
  const canvas = forced ?? theme;
  const nextTheme = canvas === "dark" ? "light" : "dark";
  const toggleSize = mobile ? "Full width" : "Phone width";
  return (
    <section
      aria-label={inline ? name + " example" : "Component example"}
      className={
        "@container relative min-w-0 overflow-clip border-border bg-panel " +
        (expanded
          ? code
            ? "shrink-0 border-t"
            : "flex min-h-[15rem] flex-1 flex-col border-t"
          : inline
            ? "mt-auto rounded-b-[13px] border-t"
            : "rounded-2xl border")
      }
    >
      <div className="flex min-h-14 flex-wrap items-center justify-between gap-1 border-b border-border px-1.5 py-2 @sm:px-3">
        <div className="flex items-center gap-1 text-[.8125rem] font-medium text-muted-fg">
          <button
            type="button"
            aria-pressed={!code}
            onClick={() => setCode(false)}
            className="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-1.5 @min-[340px]:px-2.5 aria-pressed:bg-muted aria-pressed:text-fg"
          >
            <Eye size={15} className="hidden @min-[340px]:block" />
            Preview
          </button>
          <button
            type="button"
            aria-pressed={code}
            onClick={() => setCode(true)}
            className="flex h-8 cursor-pointer items-center gap-2 rounded-lg px-1.5 @min-[340px]:px-2.5 aria-pressed:bg-muted aria-pressed:text-fg"
          >
            <Code2 size={15} className="hidden @min-[340px]:block" />
            Demo code
          </button>
        </div>
        {!code && (
          <div className="flex items-center">
            <Link
              to={"/playground/" + previewKey + "?theme=" + canvas + (mobile ? "&w=390&h=844" : "")}
              state={{ fromVault: true }}
              aria-label="Open playground"
              title="Open playground"
              className="vault-icon @min-[525px]:w-auto @min-[525px]:px-2 @min-[525px]:mr-1 text-xs font-medium"
            >
              <Maximize2 size={15} />
              <span className="hidden @min-[525px]:inline">Playground</span>
            </Link>
            <PhoneLink url={"component/" + previewKey} />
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
      {code && (
        <Suspense fallback={<RouteFallback />}>
          <DemoSource key={previewKey} previewKey={previewKey} request={request} />
        </Suspense>
      )}
      <div hidden={code} className={expanded ? "min-h-0 flex-1" : undefined}>
        <DemoFrame
          name={name}
          lazy={inline || !!request}
          previewKey={previewKey}
          theme={canvas}
          key={previewKey + ":" + restart}
          className={
            "mx-auto block w-full " +
            (expanded ? "h-full " : inline ? "h-[320px] " : "h-[clamp(345px,50dvh,560px)] ") +
            (mobile ? "max-w-[390px] border-x border-border" : "")
          }
        />
      </div>
    </section>
  );
}
