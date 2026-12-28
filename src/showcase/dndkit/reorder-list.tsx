import { useId, useRef as useListRef, useState as useListState, type ReactNode } from "react";
import {
  closestCenter,
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

type ListItem = { id: string; label: string };

function SortableRow({
  item,
  index,
  count,
  move,
  children,
}: {
  item: ListItem;
  index: number;
  count: number;
  move: (from: number, to: number) => void;
  children: ReactNode;
}) {
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: item.id,
    transition: { duration: 165, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
  });
  return (
    <li
      ref={setNodeRef}
      data-dragging={isDragging}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className="relative flex min-w-0 scroll-my-3 items-center rounded-xl border border-zinc-200 bg-white text-zinc-900 has-focus-visible:ring-2 has-focus-visible:ring-teal-500 data-[dragging=true]:z-10 data-[dragging=true]:border-teal-500 data-[dragging=true]:shadow-lg motion-reduce:transition-none! dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={"Reorder " + item.label}
        onPointerDownCapture={(event) => {
          if (event.isPrimary && event.button === 0)
            event.currentTarget.setPointerCapture(event.pointerId);
        }}
        className="grid size-11 shrink-0 cursor-grab touch-none place-items-center rounded-lg text-zinc-500 select-none aria-pressed:cursor-grabbing aria-pressed:text-teal-600 dark:text-zinc-400 dark:aria-pressed:text-teal-300"
      >
        <svg aria-hidden="true" width="18" height="20" viewBox="0 0 18 20" fill="currentColor">
          {[4, 10, 16].map((y) => (
            <g key={y}>
              <circle cx="6" cy={y} r="1.65" />
              <circle cx="12" cy={y} r="1.65" />
            </g>
          ))}
        </svg>
      </button>
      <div className="min-w-0 flex-1 py-1.5 [overflow-wrap:anywhere]">{children}</div>
      <div className="flex shrink-0 @max-[17rem]:flex-col">
        {([-1, 1] as const).map((delta) => (
          <button
            key={delta}
            type="button"
            aria-disabled={index + delta < 0 || index + delta >= count}
            className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-lg aria-disabled:cursor-default aria-disabled:opacity-30"
            aria-label={"Move " + item.label + (delta === 1 ? " down" : " up")}
            onClick={() => move(index, index + delta)}
          >
            <svg
              aria-hidden="true"
              width="17"
              height="17"
              viewBox="0 0 16 16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d={delta === 1 ? "m4 6 4 4 4-4" : "m4 10 4-4 4 4"} />
            </svg>
          </button>
        ))}
      </div>
    </li>
  );
}

export function ReorderList<T extends ListItem>({
  items,
  onOrder,
  children,
}: {
  items: T[];
  onOrder: (next: T[]) => void;
  children: (item: T, index: number) => ReactNode;
}) {
  const id = useId();
  const list = useListRef<HTMLOListElement>(null);
  const [notice, setNotice] = useListState("");
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
      scrollBehavior: "auto",
    }),
  );
  function move(from: number, to: number) {
    if (!items[from] || !items[to] || from === to) return;
    const focus = document.activeElement;
    const row = list.current?.children[from];
    onOrder(arrayMove(items, from, to));
    setNotice(items[from].label + " moved to position " + (to + 1) + " of " + items.length + ".");
    requestAnimationFrame(() => {
      if (
        row?.contains(focus) &&
        focus instanceof HTMLElement &&
        document.activeElement === document.body
      )
        focus.focus({ preventScroll: true });
      row?.scrollIntoView({ block: "nearest" });
    });
  }
  return (
    <DndContext
      id={id}
      sensors={sensors}
      collisionDetection={closestCenter}
      accessibility={{
        announcements: {
          onDragStart: ({ active }) =>
            "Picked up " + items.find((item) => item.id === active.id)?.label + ".",
          onDragOver: ({ over }) =>
            over
              ? "Position " +
                (items.findIndex((item) => item.id === over.id) + 1) +
                " of " +
                items.length
              : undefined,
          onDragCancel: () => "Move cancelled.",
          onDragEnd: ({ active, over }) =>
            !over || active.id === over.id ? "Position unchanged." : undefined,
        },
      }}
      onDragEnd={({ active, over }) => {
        if (over)
          move(
            items.findIndex((item) => item.id === active.id),
            items.findIndex((item) => item.id === over.id),
          );
      }}
    >
      <SortableContext items={items} strategy={verticalListSortingStrategy}>
        <ol className="@container grid min-w-0 grid-cols-1 gap-2" ref={list}>
          {items.map((item, index) => (
            <SortableRow key={item.id} item={item} index={index} count={items.length} move={move}>
              {children(item, index)}
            </SortableRow>
          ))}
        </ol>
      </SortableContext>
      <p role="status" className="sr-only">
        {notice}
      </p>
      <p className="text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
        Drag a handle or use the arrows. With a handle focused, press Space to pick up or drop and
        Esc to cancel.
      </p>
    </DndContext>
  );
}
