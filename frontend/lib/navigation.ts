export function getSafeRedirectTo(value: string | string[] | null | undefined) {
  const candidate = Array.isArray(value) ? value[0] : value;
  if (!candidate?.startsWith("/") || candidate.startsWith("//")) return "/";

  try {
    const target = new URL(candidate, "http://intellicart.local");
    if (target.origin !== "http://intellicart.local") return "/";
    return `${target.pathname}${target.search}${target.hash}`;
  } catch {
    return "/";
  }
}
