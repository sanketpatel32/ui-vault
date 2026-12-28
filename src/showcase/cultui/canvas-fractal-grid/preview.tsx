import Demo from "./demo";

export default function Preview() {
  return (
    <div className="w-full [&_canvas]:bg-slate-950! [&_canvas]:mix-blend-normal! [&_h1]:break-words">
      <Demo />
    </div>
  );
}
