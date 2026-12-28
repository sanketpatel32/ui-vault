import { expect, test } from "vite-plus/test";
import { readStudioFile, studioFile, type StudioDraft } from "./studio-file";

const state: StudioDraft = {
  text: "Region,Revenue,Target,Private\nWest,5200,7000,secret",
  title: "Pipeline",
  tableTitle: "By region",
  chart: "recharts-line-chart",
  table: false,
  accent: "#77aacc",
  pageSize: 10,
  fields: { label: 0, primary: 1, comparison: 2 },
  included: ["Region", "Revenue"],
};
const target = {
  ...state,
  text: "target,Private,revenue,Region\n1800,hidden,500,East",
  title: "New",
  tableTitle: "New",
  included: undefined,
};

test("drafts preserve unfinished inputs, both views and explicitly empty selections", () => {
  for (const draft of [
    state,
    { ...state, table: true, included: [], text: 'Year,Quarter\n"incomplete' },
  ]) {
    expect(readStudioFile(studioFile(draft, false), target)).toEqual({ draft, template: false });
  }
});
test("a template carries only settings and selected column names, applied by name without copying rows", () => {
  const chart = studioFile(state, true);
  expect(chart).not.toMatch(/Private|secret|5200|West|7000/);
  const { draft, template } = readStudioFile(chart, target);
  expect(template).toBe(true);
  expect(draft.fields).toEqual({ label: 3, primary: 2, comparison: 0 });
  expect(draft.text).toBe(target.text);
  expect(draft.tableTitle).toBe("New");
  const table = studioFile({ ...state, table: true }, true);
  expect(table).not.toMatch(/secret|Private|Target|5200|West|7000/);
  const applied = readStudioFile(table, target).draft;
  expect(applied.included).toEqual(["Region", "revenue"]);
  expect(applied.tableTitle).toBe("By region");
  expect(applied.title).toBe("New");
  expect(applied.text).toBe(target.text);
  const donut = studioFile({ ...state, chart: "recharts-donut-chart" }, true);
  expect(donut).not.toMatch(/Target/);
  expect(readStudioFile(donut, target).draft.fields.comparison).toBe(-1);
});
test("missing columns, bad input and unsupported files never overwrite a sheet", () => {
  const file = JSON.parse(studioFile(state, false));
  for (const values of [
    { format: "ui-vault" },
    { version: 2 },
    { chart: "shadcn-button" },
    { pageSize: 0 },
    { accent: "var(--fg)" },
    { text: "0".repeat(65537) },
    { fields: { ...state.fields, label: 22 } },
    { included: [3] },
  ])
    expect(() => readStudioFile(JSON.stringify({ ...file, ...values }), state)).toThrow();
  const incompatible = { ...target, text: "Region,Sales\nEast,100" };
  for (const table of [true, false])
    expect(() => readStudioFile(studioFile({ ...state, table }, true), incompatible)).toThrow(
      /Revenue/,
    );
  expect(() => studioFile({ ...state, table: true, included: [] }, true)).toThrow();
  expect(() =>
    readStudioFile(studioFile(state, true), {
      ...target,
      text: "Region,Revenue,Target\nWest,invalid,1",
    }),
  ).toThrow(/number/);
});

test("grouping and ranking travel with a template applied to different rows, including counts", () => {
  const layout = { group: "count", sort: "desc", limit: 5 } as const;
  const template = studioFile({ ...state, layout }, true);
  expect(template).not.toMatch(/Sales|Revenue|Target|Private/);
  const next = readStudioFile(template, { ...target, text: "User,Region\nAmy,East\nRob,East" });
  expect(next.draft.layout).toEqual(layout);
  expect(next.draft.fields.label).toBe(1);
  expect(readStudioFile(studioFile({ ...state, layout }, false), state).draft.layout).toEqual(
    layout,
  );
  for (const patch of [{ sort: "bad" }, { group: "constructor" }, { limit: -1 }]) {
    expect(() =>
      readStudioFile(
        JSON.stringify({ ...JSON.parse(template), layout: { ...layout, ...patch } }),
        state,
      ),
    ).toThrow(/Invalid chart/);
  }
});

test("saved colors survive drafts and templates, while legacy files reset additional colors", () => {
  const colors = ["#112233", "#4567ab"];
  const custom = { ...state, additionalColors: colors };
  for (const template of [true, false]) {
    const file = studioFile(custom, template);
    expect(readStudioFile(file, target).draft.additionalColors).toEqual(colors);
    expect(
      readStudioFile(studioFile(state, template), custom).draft.additionalColors,
    ).toBeUndefined();
    for (const additionalColors of [
      null,
      "#000000",
      ["#123"],
      [42],
      Array(8).fill("#ffffff"),
      ["red"],
    ]) {
      expect(() =>
        readStudioFile(JSON.stringify({ ...JSON.parse(file), additionalColors }), state),
      ).toThrow(/chart colors/);
    }
  }
});
