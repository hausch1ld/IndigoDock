export function storageOriginAllowed(configured: string, requested: string) {
  try {
    const site = new URL(configured),
      request = new URL(requested);
    return site.protocol === "https:" && site.origin === request.origin;
  } catch {
    return false;
  }
}

export function discordPage(
  url: string,
): "workspace" | "login" | "other" | undefined {
  try {
    const u = new URL(url);
    if (u.origin !== "https://discord.com") return;
    if (/^\/(?:login|register)(?:\/|$)/.test(u.pathname)) return "login";
    return /^\/(?:app|channels)(?:\/|$)/.test(u.pathname)
      ? "workspace"
      : "other";
  } catch {
    return;
  }
}

// Restrict observations to account-specific endpoints. Other 403/401 responses
// may be ordinary channel permissions. Never return URLs, headers or bodies.
export function discordAuthResponse(url: string, status: number) {
  try {
    const u = new URL(url);
    if (
      u.origin !== "https://discord.com" ||
      !/^\/api\/(?:v\d+\/)?users\/@me(?:\/settings-proto\/\d+|\/settings|\/affinities\/users|\/relationships)?$/.test(
        u.pathname,
      )
    )
      return;
    return status === 401
      ? "rejected"
      : status === 200
        ? "accepted"
        : undefined;
  } catch {
    return;
  }
}
