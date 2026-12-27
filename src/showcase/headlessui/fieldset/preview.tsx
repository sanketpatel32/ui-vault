// UI Vault example · Headless UI 2.2.10 (MIT) · 2026-12-28
// https://headlessui.com/react/fieldset
"use client";
import { useState } from "react";
import { Fieldset, Legend, Input, Field, Label, Checkbox } from "@headlessui/react";
const shipping = ["18 Bay Street", "Portland"];
export default function Preview() {
  const [same, setSame] = useState(false);
  const [address, setAddress] = useState(["21 Garden Lane", "Seattle"]);
  return (
    <div className="w-full max-w-sm rounded-2xl border border-zinc-200 bg-white p-5 text-sm text-zinc-950 shadow-sm dark:border-white/10 dark:bg-zinc-900 dark:text-zinc-100">
      <Field className="mb-5 flex items-center gap-2.5">
        <Checkbox
          checked={same}
          onChange={setSame}
          className="grid size-5 shrink-0 cursor-pointer place-items-center rounded-md border border-zinc-400 font-semibold text-white data-checked:border-teal-700 data-checked:bg-teal-700"
        >
          {same ? "✓" : ""}
        </Checkbox>
        <Label className="cursor-pointer font-medium">Use shipping address</Label>
      </Field>
      <Fieldset disabled={same} className="space-y-3 data-disabled:opacity-60">
        <Legend className="font-semibold">Billing address</Legend>
        {address.map((value, i) => (
          <Field key={i}>
            <Label className="mb-1 block text-xs leading-5 text-zinc-600 dark:text-zinc-400">
              {i === 0 ? "Street" : "City"}
            </Label>
            <Input
              className="w-full min-w-0 rounded-lg border border-zinc-300 bg-transparent px-3 py-2 text-base focus:outline-2 focus:outline-teal-600 sm:text-sm dark:border-zinc-600"
              value={same ? shipping[i] : value}
              onChange={(e) => setAddress(address.map((v, j) => (i === j ? e.target.value : v)))}
            />
          </Field>
        ))}
      </Fieldset>
    </div>
  );
}
