import { MusicPlayerExample } from "./demo";
import FamilyButton from "./family-button";

// The snapshot renders its plus/close control as a div. Keep keyboard focus on
// the same control while the panel grows and its icon changes.
function labelToggle(panel: HTMLDivElement | null) {
  const toggle = panel?.querySelector<HTMLElement>(".group");
  if (!toggle) return;
  toggle.tabIndex = 0;
  toggle.setAttribute("role", "button");
  toggle.setAttribute("aria-label", "Music services");
  toggle.setAttribute("aria-expanded", "false");
  const activate = (event: KeyboardEvent) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      if (!event.repeat) toggle.click();
    }
  };
  const update = () =>
    toggle.setAttribute("aria-expanded", String(toggle.getAttribute("aria-expanded") !== "true"));
  toggle.addEventListener("keydown", activate);
  toggle.addEventListener("click", update);
  return () => {
    toggle.removeEventListener("keydown", activate);
    toggle.removeEventListener("click", update);
  };
}

export default function Preview() {
  return (
    <div
      ref={labelToggle}
      className="flex min-h-64 items-center justify-center [&_.group:focus-visible]:outline-2 [&_.group:focus-visible]:outline-sky-400"
    >
      <FamilyButton>
        <MusicPlayerExample />
      </FamilyButton>
    </div>
  );
}
