import { version } from "../../package.json";

export { version };

export function moduleLoadFailed(message: string) {
  return /failed to fetch dynamically imported module|error loading dynamically imported module|importing a module script failed|unable to preload css|loading chunk [\w.-]+ failed/i.test(
    message,
  );
}

export function newerRelease(value: string, current = version) {
  const next = value.trim();
  return /^\d{1,6}\.\d{1,6}\.\d{1,6}$/.test(next) &&
    next.localeCompare(current, "en", { numeric: true }) > 0
    ? next
    : null;
}

// Request fresh HTML for the same route. The app removes this private query key at startup.
export function reloadLatest() {
  const url = new URL(window.location.href);
  url.searchParams.set("__uv", Date.now().toString(36));
  window.location.replace(url);
}

export function appURL(href: string, base: string) {
  const url = new URL(href);
  if (url.searchParams.has("__uv")) url.searchParams.delete("__uv");
  if (url.pathname !== base && url.pathname.endsWith("/"))
    url.pathname = url.pathname.replace(/\/+$/, "");
  return url.href;
}
