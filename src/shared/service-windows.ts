import { validUrl } from "./security";

export type ChildKind = "stream" | "signin";
export function childAllowed(kind: ChildKind, url: string) {
  if (!validUrl(url)) return false;
  const u = new URL(url);
  if (kind === "stream")
    return u.origin === "https://discord.com" && /^\/popout\/?$/.test(u.pathname);
  return ["https://chatgpt.com", "https://auth.openai.com", "https://auth0.openai.com",
    "https://accounts.google.com", "https://login.microsoftonline.com", "https://login.live.com",
    "https://appleid.apple.com", "https://account.apple.com"].includes(u.origin);
}
export function childKind(configured: string, opener: string, target: string): ChildKind | undefined {
  if (![configured, opener, target].every(x => validUrl(x))) return;
  const base = new URL(configured).origin, from = new URL(opener).origin;
  if (base === "https://discord.com" && from === base && childAllowed("stream", target)) return "stream";
  if (base !== "https://chatgpt.com" || ![base, "https://auth.openai.com"].includes(from)) return;
  const u = new URL(target);
  if (childAllowed("signin", target) && (u.origin !== base || /^\/(?:api\/)?auth(?:\/|$)/.test(u.pathname))) return "signin";
}
