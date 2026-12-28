// UI Vault example · Sonner 2.0.8 (MIT) · 2026-12-28
// https://sonner.emilkowal.ski/toast
"use client";
import { useId, useState } from "react";
import { toast, Toaster } from "sonner";

const messages = ["Design review", "Launch checklist", "Weekly summary"];

export default function Inbox({ toasterId }: { toasterId?: string } = {}) {
  const channel = useId();
  const [archived, setArchived] = useState<string[]>([]);

  function restore(subject: string) {
    setArchived((items) => items.filter((item) => item !== subject));
    toast.dismiss(channel + subject);
  }

  function archive(subject: string) {
    setArchived((items) => [...items, subject]);
    toast("Message archived", {
      id: channel + subject,
      toasterId: toasterId ?? channel,
      description: subject,
      action: { label: "Undo", onClick: () => restore(subject) },
      duration: 6000,
    });
  }

  return (
    <section className="w-full max-w-sm min-w-0 space-y-4 rounded-2xl border border-zinc-200 bg-white p-4 text-sm text-zinc-900 shadow-sm dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100">
      {!toasterId && (
        <Toaster id={channel} hotkey={["altKey", "KeyU"]} closeButton position="bottom-center" />
      )}
      <header className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">Inbox</h2>
        <span role="status" className="text-xs tabular-nums text-zinc-600 dark:text-zinc-300">
          {messages.length - archived.length} in inbox · {archived.length} archived
        </span>
      </header>
      <ul className="divide-y divide-zinc-200 dark:divide-zinc-700">
        {messages.map((subject) => {
          const hidden = archived.includes(subject);
          const action = hidden ? "Restore" : "Archive";
          return (
            <li key={subject} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span className={hidden ? "text-zinc-500 line-through dark:text-zinc-400" : ""}>
                {subject}
              </span>
              <button
                type="button"
                aria-label={action + " " + subject}
                className="min-h-9 cursor-pointer rounded-lg border border-zinc-200 px-3 text-xs font-medium text-teal-800 dark:border-zinc-700 dark:text-teal-300"
                onClick={() => (hidden ? restore(subject) : archive(subject))}
              >
                {action}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-300">
        Undo in the notification or restore a message here any time.
      </p>
    </section>
  );
}
