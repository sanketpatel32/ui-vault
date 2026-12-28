export type AmicroSettings = { loaderScale: number; label: string };

const amicroLoaders = import.meta.glob<string>("../showcase/amicro/*/loader.tsx", {
  query: "?raw",
  import: "default",
});

export async function amicroProject(id: string, settings?: AmicroSettings | "lab") {
  const load = amicroLoaders["../showcase/amicro/" + id.slice("amicro-".length) + "/loader.tsx"];
  if (!load) throw Error("Missing loader");
  const [source, { default: status }] = await Promise.all([
    load(),
    import("@/components/amicro-status.tsx?raw"),
  ]);
  const lab = settings === "lab";
  const scale = lab ? 100 : (settings?.loaderScale ?? 100);
  const label = lab ? "" : (settings?.label ?? "");
  if (
    !Number.isInteger(scale) ||
    scale < 50 ||
    scale > 150 ||
    typeof label !== "string" ||
    label.length > 60
  )
    throw Error("Invalid loader settings");
  const name = source.match(/^export (?:function|const) (\w+)/m)?.[1];
  if (!name) throw Error("Missing loader");
  const safeLabel = JSON.stringify(label).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e");
  const pragma = "/** @jsxRuntime classic */";
  const header = source.startsWith(pragma) ? pragma + "\n" : "";
  return (
    header +
    '"use client";\n' +
    source.replace(pragma, "").trim() +
    "\n\n" +
    status.trim() +
    "\n\n" +
    (lab ? "" : "export default ") +
    "function LoadingIndicator({ label = " +
    safeLabel +
    ", scale = " +
    scale +
    " } = {}) {\n" +
    "  return <AmicroStatus indicator={" +
    name +
    "} label={label} scale={scale}" +
    (name === "Skeleton" ? " skeleton" : name === "WavePhysicsLoader" ? " wide" : "") +
    " />;\n}\n"
  );
}
