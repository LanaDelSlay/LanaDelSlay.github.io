import { useEffect, useRef, useState } from "react";
import { openByToken, noteReader, photoForReader, reportCapture, type OpenResult } from "@/lib/holdfast/api";
import type { CaptureKind } from "@/lib/holdfast/logic";
import { SiteFooter } from "./holdfast-ui";

const recentOpens = new Map<string, { at: number; pending: Promise<OpenResult> }>();

function loadOpen(token: string) {
  const hit = recentOpens.get(token);
  if (hit && Date.now() - hit.at < 1500) return hit.pending;
  const pending = openByToken({ data: token });
  recentOpens.set(token, { at: Date.now(), pending });
  return pending;
}

function setBlank(on: boolean) {
  document.documentElement.classList.toggle("holdfast-blank", on);
}

function escapeXml(value: string) {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&":
        return String.fromCharCode(38, 97, 109, 112, 59);
      case "<":
        return String.fromCharCode(38, 108, 116, 59);
      case ">":
        return String.fromCharCode(38, 103, 116, 59);
      case '"':
        return String.fromCharCode(38, 113, 117, 111, 116, 59);
      default:
        return String.fromCharCode(38, 97, 112, 111, 115, 59);
    }
  });
}

function ReaderPhoto({ token, photo }: { token: string; photo: { id: string; name: string } }) {
  const [src, setSrc] = useState<string | null>(null);
  useEffect(() => {
    let stop = false;
    photoForReader({ data: { token, photoId: photo.id } })
      .then((res) => {
        if (!stop && res.status === "ok") setSrc(`data:image/jpeg;base64,${res.data}`);
      })
      .catch(() => undefined);
    return () => {
      stop = true;
    };
  }, [token, photo.id]);
  if (!src) return <p className="text-sm text-quiet">Loading picture…</p>;
  return (
    <figure>
      <img src={src} alt="" draggable={false} className="h-auto w-full rounded-md" />
      {photo.name ? <figcaption className="mt-1 text-xs text-quiet">{photo.name}</figcaption> : null}
    </figure>
  );
}

function watermarkUri(text: string) {
  const safe = escapeXml(text).slice(0, 96);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="200"><text x="16" y="120" fill="#3a0ca3" fill-opacity="0.18" font-family="Georgia, serif" font-size="15" transform="rotate(-28 180 100)">${safe}</text></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function ReaderScreen({ token }: { token: string }) {
  const [result, setResult] = useState<OpenResult | null>(null);
  const [failed, setFailed] = useState(false);
  const [latched, setLatched] = useState<string | null>(null);
  const [now, setNow] = useState(() => new Date());
  const latchedRef = useRef(false);

  useEffect(() => {
    let stop = false;
    loadOpen(token)
      .then((next) => {
        if (!stop) setResult(next);
      })
      .catch(() => {
        if (!stop) setFailed(true);
      });
    return () => {
      stop = true;
    };
  }, [token]);

  useEffect(() => {
    if (!result || result.status === "missing") return;
    const screen = `${window.screen.width}x${window.screen.height}`;
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
    void noteReader({
      data: { token, screen, tz, lang: navigator.language ?? "", touch: navigator.maxTouchPoints > 0 },
    });
  }, [token, result]);

  const shielding = result?.status === "ok" && result.shield;

  useEffect(() => {
    if (!shielding) return;
    const root = document.documentElement;
    root.classList.add("holdfast-shield");
    const report = (kind: CaptureKind) => {
      void reportCapture({ data: { token, kind } });
    };
    const latch = (reason: string, kind: CaptureKind) => {
      latchedRef.current = true;
      setBlank(true);
      setLatched(reason);
      report(kind);
    };
    const onKey = (e: KeyboardEvent) => {
      const key = e.key;
      const meta = e.metaKey || e.ctrlKey;
      const shot =
        key === "PrintScreen" ||
        (meta && e.shiftKey && ["3", "4", "5", "s", "S"].includes(key)) ||
        (meta && (key === "p" || key === "P"));
      if (!shot) return;
      e.preventDefault();
      e.stopPropagation();
      const printing = key === "p" || key === "P";
      latch(printing ? "Printing is blocked, and this attempt was logged." : "That capture shortcut was blocked and logged.", printing ? "print" : "shortcut");
    };
    const onVis = () => {
      if (document.visibilityState === "hidden") {
        setBlank(true);
        report("background");
      } else if (!latchedRef.current) {
        setBlank(false);
      }
    };
    const onTouch = (e: TouchEvent) => {
      if (e.touches.length >= 3) {
        latch("A multi-finger capture gesture was blocked and logged.", "gesture");
      }
    };
    const block = (e: Event) => e.preventDefault();
    const onPrint = () => latch("Printing is blocked, and this attempt was logged.", "print");
    document.addEventListener("keydown", onKey, true);
    document.addEventListener("keyup", onKey, true);
    document.addEventListener("visibilitychange", onVis);
    document.addEventListener("touchstart", onTouch, { capture: true });
    document.addEventListener("contextmenu", block);
    document.addEventListener("copy", block);
    document.addEventListener("cut", block);
    document.addEventListener("dragstart", block);
    window.addEventListener("beforeprint", onPrint);
    return () => {
      root.classList.remove("holdfast-shield", "holdfast-blank");
      document.removeEventListener("keydown", onKey, true);
      document.removeEventListener("keyup", onKey, true);
      document.removeEventListener("visibilitychange", onVis);
      document.removeEventListener("touchstart", onTouch, { capture: true });
      document.removeEventListener("contextmenu", block);
      document.removeEventListener("copy", block);
      document.removeEventListener("cut", block);
      document.removeEventListener("dragstart", block);
      window.removeEventListener("beforeprint", onPrint);
    };
  }, [shielding, token]);

  useEffect(() => {
    if (result?.status !== "ok") return;
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, [result]);

  function release() {
    latchedRef.current = false;
    setBlank(false);
    setLatched(null);
  }

  const clock = new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(now);

  return (
    <div className="reader-root">
      <main className="mx-auto w-full max-w-2xl px-5 py-12 sm:py-16">
        {!result && !failed ? <p className="text-quiet">Checking this seal…</p> : null}
        {failed || result?.status === "missing" ? (
          <div>
            <p className="text-sm font-semibold tracking-tight">The Lo</p>
            <h1 className="mt-4 font-display text-4xl">This link is not valid.</h1>
            <p className="mt-3 text-quiet">It may have been typed wrong, or the page was deleted.</p>
          </div>
        ) : null}
        {result?.status === "revoked" ? (
          <div>
            <p className="text-sm font-semibold tracking-tight">The Lo</p>
            <h1 className="mt-4 font-display text-4xl">This copy was withdrawn.</h1>
            <p className="mt-3 text-quiet">
              {result.name}, the sender has closed your link. They can see that it was tried.
            </p>
          </div>
        ) : null}
        {result?.status === "blocked" ? (
          <div>
            <p className="text-sm font-semibold tracking-tight">The Lo</p>
            <h1 className="mt-4 font-display text-4xl">Sealed to another address.</h1>
            <p className="mt-3 text-pretty text-quiet">
              {result.name}'s copy of “{result.title}” already opened somewhere else. Your address
              {result.ip !== "unknown" ? ` (${result.ip})` : ""} is not that one. The sender has been told
              which page, which name, and which IP this was.
            </p>
          </div>
        ) : null}
        {result?.status === "ok" ? (
          <article className="reader-secret relative">
            <div
              className="reader-watermark pointer-events-none absolute inset-0"
              style={{ ["--holdfast-wm" as string]: watermarkUri(`${result.name} · ${result.ip} · ${clock}`) }}
              aria-hidden="true"
            />
            <p className="relative text-xs tracking-widest text-quiet uppercase">Private · {result.name}</p>
            <h1 className="relative mt-4 font-display text-4xl sm:text-5xl">{result.title}</h1>
            <p className="relative mt-3 text-sm text-quiet tabular-nums">
              Opened as {result.name}
              {result.ip !== "unknown" ? ` from ${result.ip}` : ""}. This view is stamped with your name.
            </p>
            <div className="relative mt-8 space-y-4 text-lg leading-relaxed text-pretty whitespace-pre-wrap">
              {result.body}
            </div>
            {result.photos.length ? (
              <div className="relative mt-8 space-y-5">
                {result.photos.map((photo) => (
                  <ReaderPhoto key={photo.id} token={token} photo={photo} />
                ))}
              </div>
            ) : null}
          </article>
        ) : null}
      </main>
      <SiteFooter tone="light" />
      <div className="reader-cover">
        <div className="max-w-sm">
          <p className="text-sm font-semibold tracking-tight text-paper">The Lo</p>
          <h2 className="mt-3 font-display text-3xl">This page is covered.</h2>
          <p className="mt-3 text-mist">
            {latched ?? "It hides while the window is in the background, which is when most screenshots are taken. The attempt is logged on the sender’s document."}
          </p>
          {latched ? (
            <button
              type="button"
              className="mt-6 inline-flex min-h-11 items-center rounded-xl bg-main px-4 text-paper"
              onClick={release}
            >
              Show the page again
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
