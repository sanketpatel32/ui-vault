import Component from "./hero-1";

export default function Preview() {
  return (
    <div
      className="w-full min-w-0"
      onClick={(event) => {
        // Placeholder links in the upstream hero must stay inside the demo.
        if (event.target instanceof Element && event.target.closest("a")) event.preventDefault();
      }}
    >
      <Component className="min-h-[calc(100dvh-2.5rem)] max-[420px]:[&_h1]:text-3xl max-[420px]:[&_.order-1]:flex-wrap [&_.fixed]:overflow-y-auto" />
    </div>
  );
}
