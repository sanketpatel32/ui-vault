const easeOut = "0.16, 1, 0.3, 1";
// Match the defaults in the seven frozen Amicro effects, including the direction of travel.
export const entrances = {
  "fade-in": { ms: 500, from: "", ease: "0.215, 0.61, 0.355, 1" },
  "fade-up": { ms: 600, from: "transform: translateY(20px);", ease: easeOut },
  "fade-down": { ms: 600, from: "transform: translateY(-20px);", ease: easeOut },
  "slide-left": { ms: 600, from: "transform: translateX(40px);", ease: easeOut },
  "slide-right": { ms: 600, from: "transform: translateX(-40px);", ease: easeOut },
  "scale-in": { ms: 500, from: "transform: scale(0.92);", ease: "0.34, 1.56, 0.64, 1" },
  "zoom-in": { ms: 700, from: "transform: scale(0.85); filter: blur(12px);", ease: easeOut },
};
export type Entrance = keyof typeof entrances;
export function entranceCode(slug: Entrance, ms: number, delay: number) {
  if (
    !Object.hasOwn(entrances, slug) ||
    !Number.isInteger(ms) ||
    ms < 100 ||
    ms > 2000 ||
    !Number.isInteger(delay) ||
    delay < 0 ||
    delay > 1000
  )
    throw Error("Invalid entrance settings");
  const { from, ease } = entrances[slug];
  const title = slug
    .split("-")
    .map((word) => word[0].toUpperCase() + word.slice(1))
    .join(" ");
  const component = title.replaceAll(" ", "");
  const css = `/* Amicro · ${title}. Apply class="enter-${slug}" to the entering element. */
@media (prefers-reduced-motion: no-preference) {
  @keyframes enter-${slug} {
    from { opacity: 0;${from ? " " + from : ""} }
    to { opacity: 1; }
  }

  .enter-${slug} {
    animation: enter-${slug} ${ms}ms cubic-bezier(${ease}) ${delay}ms backwards;
  }
}
`;
  const jsx = `"use client";

import { useReducedMotion } from "framer-motion";
import { ${component} } from "@/components/amicro/${slug}";

export default function Notice() {
  const reduced = useReducedMotion();
  const content = <p>Changes saved</p>;
  return reduced ? content : (
    <${component} duration={${ms / 1000}} delay={${delay / 1000}}>
      {content}
    </${component}>
  );
}
`;
  return { css, jsx, title };
}

export type EntranceSettings = { duration: number; delay: number };

export function entranceProject(slug: Entrance, source: string, settings?: EntranceSettings) {
  const duration = settings?.duration ?? entrances[slug].ms;
  const delay = settings?.delay ?? 0;
  const { css, title } = entranceCode(slug, duration, delay);
  const name = title.replaceAll(" ", "");
  const tsx = `"use client";
import { useReducedMotion } from "framer-motion";

${source.trim()}

export default function Demo() {
  const reduced = useReducedMotion();
  const [pass, setPass] = React.useState(0);
  const content = <p className="rounded-xl border border-zinc-400 px-8 py-6 font-medium">${title}</p>;
  return (
    <div className="grid justify-items-center gap-4">
      {reduced || !pass ? content : (
        <${name} key={pass} duration={${duration / 1000}} delay={${delay / 1000}}>
          {content}
        </${name}>
      )}
      {reduced ? <p>Reduced motion is on.</p> : (
        <button type="button" className="cursor-pointer rounded-lg border px-4 py-2" onClick={() => setPass(i => i + 1)}>
          Replay ${duration} ms entrance
        </button>
      )}
    </div>
  );
}
`;
  return { css, tsx };
}
