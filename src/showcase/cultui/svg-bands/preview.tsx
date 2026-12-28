import Demo from "./demo";

export default function Preview() {
  return (
    <div className="w-full [&_section_svg_path]:[vector-effect:non-scaling-stroke] [&_section_svg_path]:stroke-[1.25]">
      <Demo />
    </div>
  );
}
