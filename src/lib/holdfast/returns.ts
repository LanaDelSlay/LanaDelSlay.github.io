const KEY = "holdfast.returns";

/** Drop the old on-this-browser document list. The account is the record now. */
export function dropBrowserRetention() {
  if (typeof localStorage === "undefined") return;
  try {
    localStorage.removeItem(KEY);
  } catch {
    /* private mode */
  }
}

export function returnCodeFrom(raw: string): string | null {
  const match = raw.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
  return match ? match[0] : null;
}
