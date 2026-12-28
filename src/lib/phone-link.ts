// Keep a deployed site's own host. Only offer a published alternative on loopback.
export function phoneTargets(value: string, base: URL) {
  const link = new URL(value, base);
  if (
    link.origin !== base.origin ||
    !link.pathname.startsWith(base.pathname) ||
    link.username ||
    link.password
  )
    throw Error("Use a UI Vault link.");
  if (!["localhost", "127.0.0.1", "[::1]", "0.0.0.0"].includes(link.hostname))
    return { original: link.href };
  const published = new URL("https://sanketpatel32.github.io/ui-vault/");
  published.pathname += link.pathname.slice(base.pathname.length);
  published.search = link.search;
  published.hash = link.hash;
  return { original: link.href, published: published.href };
}
