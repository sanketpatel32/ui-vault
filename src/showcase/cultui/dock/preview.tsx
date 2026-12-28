import { Camera, Compass, FileText, Headphones, Image, Mail, Sun } from "lucide-react";
import { Dock, DockCard } from "./dock";

const apps = [
  ["Photos", Image, "bg-sky-500"],
  ["Explore", Compass, "bg-emerald-600"],
  ["Audio", Headphones, "bg-violet-600"],
  ["Camera", Camera, "bg-orange-500"],
  ["Notes", FileText, "bg-blue-600"],
  ["Weather", Sun, "bg-rose-500"],
  ["Mail", Mail, "bg-cyan-600"],
] as const;

export default function Preview() {
  return (
    <div className="relative h-64 w-full max-w-2xl overflow-hidden rounded-2xl bg-slate-900">
      <img
        alt=""
        src={import.meta.env.BASE_URL + "demo-samples/ridgeline.svg"}
        className="absolute inset-0 size-full object-cover"
      />
      <Dock className="left-1/2 translate-x-0 max-[530px]:[&>div:nth-child(n+5)]:hidden max-[340px]:[&>div:nth-child(n+4)]:hidden max-[280px]:gap-1">
        {apps.map(([name, Icon, color], i) => (
          <DockCard id={String(i)} key={name}>
            <span
              className={"grid size-full place-items-center rounded-lg text-white " + color}
              title={name}
            >
              <Icon aria-hidden="true" className="size-3/5" />
              <span className="sr-only">{name}</span>
            </span>
          </DockCard>
        ))}
      </Dock>
    </div>
  );
}
