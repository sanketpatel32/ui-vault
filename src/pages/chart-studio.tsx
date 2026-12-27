import { useEffect, useMemo, useState, type ComponentType } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowUpRight,
  Check,
  Code2,
  Download,
  Eye,
  FolderOpen,
  RotateCcw,
  Upload,
} from "lucide-react";
import {
  chartSpec,
  suggestFields,
  tableSpec,
  exportTable,
  tableSizes,
  type TableSpec,
  exportChart,
  maxSheetSize,
  readSheet,
  sampleSheet,
  singleSeries,
  type ChartSpec,
  groupModes,
  sortModes,
  rowLimits,
  originalLayout,
  type ChartLayout,
  type Fields,
} from "@/lib/chart-studio";
import type { EntrySummary } from "@/data";
import { entriesBySource, entryById, sourceById } from "@/lib/registry";
import { downloadText } from "@/lib/download";
import { CopyButton } from "@/components/copy-button";
import { StudioFiles } from "@/components/studio-files";
import { ProjectButton } from "@/components/project-button";
import { CodeBlock } from "@/components/code-block";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/input";

const charts = entriesBySource("recharts");
const table = entryById.get("tanstack-data-table")!;
type Template = { Chart: ComponentType<ChartSpec> } | { DataTable: ComponentType<TableSpec> };
const examples = import.meta.glob<Template>([
  "../showcase/recharts/*/preview.tsx",
  "../showcase/tanstack/data-table/preview.tsx",
]);
const templates = import.meta.glob<string>(
  ["../showcase/recharts/*/preview.tsx", "../showcase/tanstack/data-table/preview.tsx"],
  {
    query: "?raw",
    import: "default",
  },
);
const palette = ["#38bdf8", "#14b8a6", "#8b5cf6", "#f43f5e", "#ea580c"];
const defaults = { label: 0, primary: 1, comparison: -1 };
const initialTitle = "Weekly traffic";

function result<T>(action: () => T) {
  try {
    return { value: action() };
  } catch (err) {
    return { error: (err as Error).message };
  }
}

function jumpTo(id: string) {
  const panel = document.getElementById(id);
  panel?.focus({ preventScroll: true });
  panel?.scrollIntoView({ block: "start" });
}

function StudioOutput({
  item,
  spec,
  sourceRows,
}: {
  item: EntrySummary;
  spec: ChartSpec | TableSpec;
  sourceRows: number;
}) {
  const id = item.id;
  const path = "../showcase/" + id.replace("-", "/") + "/preview.tsx";
  const [code, setCode] = useState(false);
  const [example, setExample] = useState<Template & { source: string }>();
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    Promise.all([examples[path](), templates[path]()])
      .then(([module, source]) => {
        if (active) setExample({ ...module, source });
      })
      .catch(() => {
        if (active) setError(true);
      });
    return () => {
      active = false;
    };
  }, [path, attempt]);
  if (error)
    return (
      <div role="alert" className="space-y-3 p-5">
        <p>Couldn’t load this example.</p>
        <button
          type="button"
          className="vault-control"
          onClick={() => {
            setError(false);
            setAttempt((v) => v + 1);
          }}
        >
          Retry
        </button>
      </div>
    );
  if (!example)
    return (
      <p className="p-6 text-sm text-muted-fg" role="status">
        Loading example…
      </p>
    );
  const rows = "rows" in spec ? spec.rows.length : spec.data.length;
  const file =
    "rows" in spec ? exportTable(example.source, spec) : exportChart(example.source, spec);
  const filename = "rows" in spec ? "MyTable.tsx" : "MyChart.tsx";
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border p-3">
        <div className="flex gap-1 text-[.8125rem]">
          <button
            type="button"
            aria-pressed={!code}
            className="flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-muted-fg aria-pressed:bg-muted aria-pressed:text-fg"
            onClick={() => setCode(false)}
          >
            <Eye size={15} />
            Preview
          </button>
          <button
            type="button"
            aria-pressed={code}
            className="flex h-9 cursor-pointer items-center gap-2 rounded-lg px-3 text-muted-fg aria-pressed:bg-muted aria-pressed:text-fg"
            onClick={() => setCode(true)}
          >
            <Code2 size={15} />
            React code
          </button>
        </div>
        <span className="px-2 text-xs text-muted-fg tabular-nums">
          {rows === sourceRows
            ? rows + (rows === 1 ? " row" : " rows")
            : rows + (rows === 1 ? " point" : " points") + " from " + sourceRows + " rows"}
        </span>
      </div>
      {code ? (
        <pre
          aria-label="Generated React code"
          tabIndex={0}
          className="h-[365px] overflow-auto overscroll-contain bg-[#0d1117] p-4 text-xs leading-relaxed text-zinc-100"
        >
          <code>{file}</code>
        </pre>
      ) : (
        <div className="preview-dots grid min-h-[300px] sm:min-h-[365px] min-w-0 place-items-center bg-bg p-3 sm:p-6">
          {"rows" in spec && "DataTable" in example ? (
            <example.DataTable key={JSON.stringify([spec.headers, spec.pageSize])} {...spec} />
          ) : "data" in spec && "Chart" in example ? (
            <example.Chart {...spec} />
          ) : null}
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-2 border-t border-border p-3">
        <CopyButton key={file} text={file} label="Copy TSX" showLabel />
        <ProjectButton items={[item]} settings={spec} />
        <Button type="button" onClick={() => downloadText(file, filename, "text/plain")}>
          <Download />
          Download .tsx
        </Button>
      </div>
    </>
  );
}

export default function ChartStudio() {
  const [params, setParams] = useSearchParams();
  const isTable = params.get("type") === table.id;
  const chart =
    charts.find((entry) => entry.id === params.get(isTable ? "previous" : "type")) ?? charts[0];
  const item = isTable ? table : chart;
  const [included, setIncluded] = useState<string[]>();
  const [pageSize, setPageSize] = useState(tableSizes[0]);
  const [tableTitle, setTableTitle] = useState("Data table");
  const [text, setText] = useState(sampleSheet);
  const [manualFields, setFields] = useState<Fields>();
  const [title, setTitle] = useState(initialTitle);
  const [accent, setAccent] = useState(palette[0]);
  const [layout, setLayout] = useState<ChartLayout>(originalLayout);
  const [filesOpen, setFilesOpen] = useState(false);
  const [fileError, setFileError] = useState("");
  const sheet = useMemo(() => result(() => readSheet(text)), [text]);
  const single = singleSeries(chart.id);
  const columns = sheet.value?.headers ?? [];
  const fields = manualFields ?? (sheet.value ? suggestFields(sheet.value) : defaults);
  const mapped = {
    label: fields.label < columns.length ? fields.label : 0,
    primary: fields.primary < columns.length ? fields.primary : 1,
    comparison: fields.comparison < columns.length ? fields.comparison : -1,
  };
  const chosen = included ?? columns;
  const view = sheet.value
    ? result(() =>
        isTable
          ? tableSpec(sheet.value!, included, tableTitle, pageSize)
          : chartSpec(chart.id, sheet.value!, mapped, title, accent, layout),
      )
    : { error: sheet.error };
  function load(value: string) {
    setFileError("");
    setText(value);
    setLayout(originalLayout);
    setIncluded(undefined);
    setTableTitle("Data table");
    setFields(undefined);
    setTitle("");
  }
  async function importFile(file: File) {
    if (file.size > maxSheetSize) {
      setFileError("Choose a CSV or TSV file up to 64 KB.");
      return;
    }
    try {
      load(await file.text());
    } catch {
      setFileError("Couldn’t read this file. Try pasting the rows instead.");
    }
  }
  return (
    <div className="@container space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Chart Studio</h1>
          <p className="mt-1.5 text-sm text-muted-fg">
            Build a chart or searchable table. Save a draft before leaving to keep your edits.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="vault-control"
            aria-haspopup="dialog"
            onClick={() => setFilesOpen(true)}
          >
            <FolderOpen size={16} /> Drafts &amp; templates
          </button>
          <button
            type="button"
            className="vault-control @min-[760px]:hidden"
            onClick={() => jumpTo("chart-data")}
          >
            Edit data
          </button>
          <Link
            className="vault-control hidden @min-[760px]:inline-flex"
            to={"/source/" + item.source}
          >
            Browse {sourceById.get(item.source)!.name}
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </header>
      {filesOpen && (
        <StudioFiles
          current={{
            text,
            chart: chart.id,
            table: isTable,
            title,
            tableTitle,
            accent,
            pageSize,
            fields: sheet.value ? mapped : fields,
            layout,
            included:
              included && sheet.value ? columns.filter((h) => included.includes(h)) : included,
          }}
          onClose={() => setFilesOpen(false)}
          onRestore={(next) => {
            setText(next.text);
            setTableTitle(next.tableTitle);
            setTitle(next.title);
            setAccent(next.accent);
            setIncluded(next.included);
            setPageSize(next.pageSize);
            setFields(next.fields);
            setLayout(next.layout ?? originalLayout);
            setFileError("");
            setFilesOpen(false);
            setParams(
              next.table ? { type: table.id, previous: next.chart } : { type: next.chart },
              { replace: true, state: { keepScroll: true } },
            );
          }}
        />
      )}

      <div className="grid items-start gap-5 @min-[760px]:grid-cols-[minmax(19rem,2fr)_minmax(0,3fr)]">
        <section
          id="chart-data"
          aria-label="Spreadsheet data"
          tabIndex={-1}
          className="min-w-0 scroll-mt-24 space-y-4 rounded-2xl border border-border bg-panel p-4 sm:p-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-base font-semibold">Data</h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                className="vault-control"
                onClick={() => {
                  load(sampleSheet);
                  setTitle(initialTitle);
                  setAccent(palette[0]);
                }}
              >
                <RotateCcw size={14} />
                Sample
              </button>
              <label className="vault-control relative overflow-hidden focus-within:ring-2 focus-within:ring-ring">
                <Upload size={14} />
                Open file
                <input
                  type="file"
                  aria-label="Open CSV or TSV"
                  accept=".csv,.tsv,text/csv,text/tab-separated-values"
                  className="absolute inset-0 w-full cursor-pointer opacity-0"
                  onChange={(e) => {
                    const file = e.currentTarget.files?.[0];
                    e.currentTarget.value = "";
                    if (file) void importFile(file);
                  }}
                />
              </label>
            </div>
          </div>
          <div>
            <label className="grid gap-2 text-sm font-medium">
              CSV or spreadsheet data
              <textarea
                rows={8}
                spellCheck={false}
                autoComplete="off"
                value={text}
                wrap="off"
                onChange={(e) => {
                  if (text.split("\n", 1)[0] !== e.target.value.split("\n", 1)[0]) {
                    setFields(undefined);
                    if (title === initialTitle) setTitle("");
                  }
                  setText(e.target.value);
                  setFileError("");
                }}
                onPaste={(e) => {
                  if (
                    e.currentTarget.selectionStart === 0 &&
                    e.currentTarget.selectionEnd === text.length
                  ) {
                    e.preventDefault();
                    load(e.clipboardData.getData("text/plain"));
                  }
                }}
                className="min-h-32 w-full min-w-0 resize-y rounded-xl border border-border bg-bg p-3 font-mono text-[.8125rem] font-normal leading-relaxed outline-none focus:ring-2 focus:ring-ring"
                aria-invalid={!!sheet.error}
              />
            </label>
            <p className="mt-2 text-xs leading-relaxed text-muted-fg">
              Include a header row. Paste up to 100 rows or open a file up to 64 KB.
            </p>
            {fileError && (
              <p role="alert" className="mt-2 text-sm text-warning-text">
                {fileError}
              </p>
            )}
          </div>
          <label className="grid gap-2 text-sm font-medium">
            {isTable ? "Table title" : "Chart title"}
            <Input
              className="bg-bg"
              maxLength={100}
              value={isTable ? tableTitle : title}
              onChange={(e) => (isTable ? setTableTitle : setTitle)(e.target.value)}
              placeholder={
                isTable ? "Data table" : view.value?.title || columns[mapped.primary] || "Title"
              }
            />
          </label>
          {isTable && sheet.value && (
            <fieldset className="min-w-0 space-y-2">
              <legend className="text-sm font-medium">Include in table and export</legend>
              <div className="flex flex-wrap justify-between items-center gap-2 text-xs">
                <span className="text-muted-fg">
                  {columns.filter((h) => chosen.includes(h)).length} of {columns.length} columns
                </span>
                <button
                  type="button"
                  className="vault-control"
                  onClick={() => setIncluded(undefined)}
                >
                  Select all
                </button>
              </div>
              <div className="max-h-56 divide-y divide-border overflow-auto rounded-xl border border-border bg-bg">
                {columns.map((header) => (
                  <label
                    key={header}
                    className="flex min-h-10 cursor-pointer items-center gap-2 px-3 py-1.5 text-sm"
                  >
                    <input
                      className="size-4 shrink-0 accent-accent-solid"
                      type="checkbox"
                      checked={chosen.includes(header)}
                      onChange={(e) =>
                        setIncluded(
                          e.target.checked
                            ? [...chosen, header]
                            : chosen.filter((h) => h !== header),
                        )
                      }
                    />
                    <span className="[overflow-wrap:anywhere]">{header}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          {!isTable && sheet.value && (
            <div className="grid gap-3 min-[415px]:grid-cols-2 @min-[500px]:grid-cols-3 @min-[760px]:grid-cols-2">
              {(["label", "primary", "comparison"] as const).map((field) =>
                (single && field === "comparison") ||
                (layout.group === "count" && field !== "label") ? null : (
                  <label key={field} className="grid min-w-0 gap-2 text-sm font-medium">
                    {{ label: "Labels", primary: "Value", comparison: "Compare with" }[field]}
                    <Select
                      className="min-w-0 bg-bg"
                      value={mapped[field]}
                      onChange={(e) => setFields({ ...mapped, [field]: Number(e.target.value) })}
                    >
                      {field === "comparison" && <option value={-1}>None</option>}
                      {columns.map((name, i) => (
                        <option key={i} value={i}>
                          {name}
                        </option>
                      ))}
                    </Select>
                  </label>
                ),
              )}
            </div>
          )}
          {!isTable && sheet.value && (
            <fieldset className="space-y-2 border-t border-border pt-2">
              <legend className="pr-2 text-sm font-semibold">Group and rank</legend>
              <label className="grid gap-1.5 text-sm font-medium">
                Repeated labels
                <Select
                  className="min-w-0 bg-bg"
                  value={layout.group}
                  onChange={(e) =>
                    setLayout({ ...layout, group: e.target.value as ChartLayout["group"] })
                  }
                >
                  {Object.entries(groupModes).map(([id, name]) => (
                    <option key={id} value={id}>
                      {name}
                    </option>
                  ))}
                </Select>
              </label>
              <div className="grid grid-cols-[minmax(0,1fr)_5rem] gap-2">
                <label className="grid min-w-0 gap-1.5 text-sm font-medium">
                  Order
                  <Select
                    className="min-w-0 bg-bg"
                    value={layout.sort}
                    onChange={(e) =>
                      setLayout({ ...layout, sort: e.target.value as ChartLayout["sort"] })
                    }
                  >
                    {Object.entries(sortModes).map(([id, name]) => (
                      <option key={id} value={id}>
                        {name}
                      </option>
                    ))}
                  </Select>
                </label>
                <label className="grid min-w-0 gap-1.5 text-sm font-medium">
                  Limit
                  <Select
                    className="min-w-0 bg-bg"
                    value={layout.limit}
                    onChange={(e) => setLayout({ ...layout, limit: Number(e.target.value) })}
                  >
                    {rowLimits.map((n) => (
                      <option key={n} value={n}>
                        {n || "All"}
                      </option>
                    ))}
                  </Select>
                </label>
              </div>
              {(layout.group !== "none" || layout.sort !== "sheet" || layout.limit !== 0) && (
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs leading-relaxed text-muted-fg">
                    {chart.id === "recharts-donut-chart" && layout.limit
                      ? "Extra slices combine into Other to keep the full total."
                      : layout.group === "count"
                        ? "Each row counts once, even without numeric values."
                        : "Grouping uses exact labels. Ranking uses the first value."}
                  </p>
                  <button
                    type="button"
                    className="vault-control"
                    onClick={() => setLayout(originalLayout)}
                  >
                    Reset
                  </button>
                </div>
              )}
            </fieldset>
          )}
          <div className="space-y-3 @min-[760px]:hidden">
            {view.error && (
              <p className="text-sm text-warning-text [overflow-wrap:anywhere]">{view.error}</p>
            )}
            <Button type="button" className="w-full" onClick={() => jumpTo("chart-preview")}>
              <Eye />
              {isTable ? "View table" : "View chart"}
            </Button>
          </div>
        </section>
        <section
          id="chart-preview"
          aria-label={isTable ? "Table preview" : "Chart preview"}
          tabIndex={-1}
          className="order-first min-w-0 scroll-mt-24 space-y-4 @min-[760px]:order-last"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Output format"
              className="inline-flex gap-1 rounded-xl border border-border bg-panel p-1"
            >
              {["Chart", "Table"].map((mode) => (
                <button
                  key={mode}
                  type="button"
                  aria-pressed={isTable === (mode === "Table")}
                  className="h-8 cursor-pointer rounded-lg px-3 text-[.8125rem] font-medium text-muted-fg aria-pressed:bg-accent-soft aria-pressed:text-accent-text"
                  onClick={() =>
                    setParams(
                      mode === "Table"
                        ? { type: table.id, previous: chart.id }
                        : { type: chart.id },
                      { replace: true, state: { keepScroll: true } },
                    )
                  }
                >
                  {mode}
                </button>
              ))}
            </div>
            {isTable ? (
              <label className="flex items-center gap-2 text-sm font-medium">
                Rows per page
                <Select value={pageSize} onChange={(e) => setPageSize(Number(e.target.value))}>
                  {tableSizes.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </Select>
              </label>
            ) : (
              <>
                <Select
                  aria-label="Chart type"
                  value={chart.id}
                  className="h-10 min-w-0 max-w-full font-semibold"
                  onChange={(e) =>
                    setParams(
                      { type: e.target.value },
                      { replace: true, state: { keepScroll: true } },
                    )
                  }
                >
                  {charts.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </Select>
                <div role="group" aria-label="Chart color" className="flex items-center gap-1">
                  {palette.map((color) => (
                    <button
                      key={color}
                      type="button"
                      aria-label={"Chart color " + color}
                      title={color}
                      aria-pressed={color === accent}
                      onClick={() => setAccent(color)}
                      className="grid size-9 cursor-pointer place-items-center rounded-full aria-pressed:ring-1 aria-pressed:ring-fg"
                    >
                      <span
                        className="grid size-7 place-items-center rounded-full"
                        style={{ background: color }}
                      >
                        {accent === color && (
                          <Check className="text-white drop-shadow-sm" size={17} />
                        )}
                      </span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </div>
          <div className="min-w-0 overflow-clip rounded-2xl border border-border bg-panel">
            {view.value ? (
              <StudioOutput
                key={item.id}
                item={item}
                spec={view.value}
                sourceRows={sheet.value!.rows.length}
              />
            ) : (
              <div
                className="grid min-h-48 place-content-center gap-2 p-6 text-center text-sm"
                role="alert"
              >
                <strong>Check your data</strong>
                <p className="text-muted-fg [overflow-wrap:anywhere]">{view.error}</p>
              </div>
            )}
          </div>
          <p className="text-xs leading-relaxed text-muted-fg">
            {isTable
              ? "Exports include all rows of the checked columns. Search and sort only change the preview. Install TanStack Table and use MyTable.tsx with Tailwind CSS."
              : "The TSX file includes only the plotted columns and your chart settings. Install Recharts in your React project, then import MyChart."}
          </p>
          <CodeBlock code={sourceById.get(item.source)!.install!} />
        </section>
      </div>
    </div>
  );
}
