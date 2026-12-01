import { Link } from "@tanstack/react-router";
import { legalPages } from "./legal-copy";

export function when(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(d);
}

export function errText(err: unknown) {
  if (err instanceof Error && err.message) {
    if (err.message === "Unauthorized") return "That return code is not valid.";
    return err.message;
  }
  return "Something went wrong. Try again.";
}

export const fieldClass =
  "w-full rounded-xl border border-line bg-ink px-3 py-3 text-base text-paper outline-none placeholder:text-mist";

export const primaryClass =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-seal bg-main px-4 py-2 font-medium text-paper disabled:cursor-wait disabled:opacity-60";

export const ghostClass =
  "inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-panel px-4 py-2 text-paper disabled:cursor-wait disabled:opacity-60";

export function Header({ alertCount = 0 }: { alertCount?: number }) {
  return (
    <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-4">
      <Link to="/" className="text-xl font-semibold tracking-tight text-paper">
        The Lo
      </Link>
      {alertCount > 0 ? (
        <span className="rounded-full bg-leak px-2.5 py-1 text-xs font-medium text-paper tabular-nums">
          {alertCount} new
        </span>
      ) : null}
    </header>
  );
}

const KIND: Record<string, string> = {
  forwarded: "Forwarded",
  known_identity: "Known address",
  untracked: "No address",
  revoked_attempt: "Revoked link",
  capture: "Capture",
};

export function kindLabel(kind: string) {
  return KIND[kind] ?? kind;
}

export function SiteFooter({ tone = "dark" }: { tone?: "dark" | "light" }) {
  const color = tone === "light" ? "text-quiet" : "text-mist";
  return (
    <footer className={`mx-auto w-full max-w-5xl px-5 pt-2 pb-8 ${color}`}>
      <nav className="flex flex-wrap gap-x-4 gap-y-2 text-xs">
        {legalPages.map((page) => (
          <Link key={page.slug} to="/legal/$page" params={{ page: page.slug }} className="underline-offset-2 hover:underline">
            {page.title}
          </Link>
        ))}
      </nav>
    </footer>
  );
}

export function Toggle({
  on,
  label,
  hint,
  onChange,
}: {
  on: boolean;
  label: string;
  hint: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => onChange(!on)}
      className="flex w-full items-start gap-4 rounded-2xl border border-line bg-panel px-4 py-3 text-left"
    >
      <span
        className={`relative mt-0.5 h-7 w-12 shrink-0 rounded-full ${on ? "bg-main" : "bg-line"}`}
      >
        <span
          className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-paper motion-safe:transition-transform ${on ? "translate-x-5" : "translate-x-0"}`}
        />
      </span>
      <span>
        <span className="block font-medium text-paper">{label}</span>
        <span className="mt-1 block text-sm text-mist">{hint}</span>
      </span>
    </button>
  );
}
