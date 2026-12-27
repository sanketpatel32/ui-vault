// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/combobox
"use client";
import { useState } from "react";
import {
  Combobox,
  ComboboxInput,
  ComboboxOption,
  ComboboxOptions,
  ComboboxButton,
} from "@headlessui/react";
const people = [
  { name: "Maya Lin", role: "Product design" },
  { name: "Nico Shah", role: "Engineering" },
  { name: "Jules Park", role: "Research" },
  { name: "Inez Ruiz", role: "Content" },
];
export default function Preview() {
  const [query, setQuery] = useState("");
  const [person, setPerson] = useState(people[0]);
  const results = people.filter((p) =>
    (p.name + " " + p.role).toLowerCase().includes(query.toLowerCase().trim()),
  );
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <p className="mb-2 font-semibold">Assign design review</p>
      <Combobox
        value={person}
        onChange={(value) => {
          if (value) setPerson(value);
        }}
        onClose={() => setQuery("")}
        immediate
      >
        <div className="relative">
          <ComboboxInput
            aria-label="Reviewer"
            placeholder="Find a teammate"
            autoComplete="off"
            displayValue={(p: (typeof people)[number]) => p?.name ?? ""}
            className="w-full min-w-0 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-base focus:outline-2 focus:outline-teal-600 sm:text-sm dark:border-zinc-600 pr-10"
            onChange={(e) => setQuery(e.target.value)}
          />
          <ComboboxButton
            className="absolute inset-y-0 right-0 w-10 cursor-pointer"
            aria-label="Show reviewers"
          >
            ⌄
          </ComboboxButton>
        </div>
        <ComboboxOptions
          anchor="bottom"
          className="z-50 rounded-xl border border-zinc-200 bg-white p-1.5 text-sm text-zinc-950 shadow-lg dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 [--anchor-gap:6px] max-h-56 w-[var(--input-width)]"
        >
          {!results.length && (
            <p className="p-3 text-xs leading-5 text-zinc-600 dark:text-zinc-400">
              No teammates found
            </p>
          )}
          {results.map((p) => (
            <ComboboxOption
              key={p.name}
              value={p}
              className="block w-full cursor-pointer rounded-lg px-3 py-2 text-left data-focus:bg-teal-50 data-focus:text-teal-900 dark:data-focus:bg-teal-400/15 dark:data-focus:text-teal-100"
            >
              <span className="block font-semibold">{p.name}</span>
              <span className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">{p.role}</span>
            </ComboboxOption>
          ))}
        </ComboboxOptions>
      </Combobox>
      <div className="mt-4 flex items-center gap-2.5">
        <span className="grid size-9 place-items-center rounded-full text-xs font-bold bg-teal-50 text-teal-800 dark:bg-teal-400/15 dark:text-teal-200">
          {person.name
            .split(" ")
            .map((s) => s[0])
            .join("")}
        </span>
        <div>
          <strong>{person.name}</strong>
          <p className="text-xs leading-5 text-zinc-600 dark:text-zinc-400">{person.role}</p>
        </div>
      </div>
    </div>
  );
}
