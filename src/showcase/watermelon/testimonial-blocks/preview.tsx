import Component from "./testimonials-1";

export default function Preview() {
  return (
    <div className="w-full min-w-0 break-words [&>section]:h-auto [&>section]:py-6 max-sm:[&_h2]:text-2xl max-sm:[&_h3]:text-lg max-sm:[&_.mb-16]:mb-6 max-sm:[&_.p-6]:p-3 max-sm:[&_.gap-4]:flex-wrap">
      <p className="text-center text-xs text-muted-fg">
        Sample testimonials for layout testing. These quotes are fictional.
      </p>
      <Component />
    </div>
  );
}
