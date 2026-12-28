import Demo from "./demo";

export default function Preview() {
  return (
    <div className="w-full [&_textarea]:bg-bg! [&_textarea]:text-fg [&_textarea]:placeholder:text-muted-fg">
      <Demo />
    </div>
  );
}
