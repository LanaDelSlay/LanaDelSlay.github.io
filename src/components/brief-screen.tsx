import { useEffect, useState, type FormEvent } from "react";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import {
  deleteBrief,
  getBrief,
  importRecipients,
  markFlagsSeen,
  setRecipient,
  updateBrief,
  type BriefDetail,
} from "@/lib/holdfast/api";
import { Header, SiteFooter, Toggle, errText, fieldClass, ghostClass, kindLabel, primaryClass, when } from "./holdfast-ui";
import { LampPanel } from "./lamp-panel";

const OUTCOME: Record<string, string> = {
  first_bind: "Sealed",
  allowed: "Opened",
  blocked: "Refused",
  revoked: "Revoked",
};

export function BriefScreen({ briefId }: { briefId: string }) {
  const navigate = useNavigate();
  const router = useRouter();
  const [detail, setDetail] = useState<BriefDetail | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [lock, setLock] = useState(true);
  const [shield, setShield] = useState(true);
  const [names, setNames] = useState("");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [copied, setCopied] = useState("");
  const [here, setHere] = useState("");
  const [canShare, setCanShare] = useState(false);

  function apply(next: BriefDetail, overwrite: boolean) {
    setDetail(next);
    if (overwrite) {
      setTitle(next.brief.title);
      setBody(next.brief.body);
      setLock(next.brief.lockFirstIp);
      setShield(next.brief.shield);
    }
  }

  async function reload(overwrite: boolean) {
    const next = await getBrief({ data: briefId });
    apply(next, overwrite);
    setError("");
    return next;
  }

  useEffect(() => {
    let stop = false;
    const tick = (overwrite: boolean) => {
      getBrief({ data: briefId })
        .then((next) => {
          if (!stop) apply(next, overwrite);
        })
        .catch((err: unknown) => {
          if (!stop) setError(errText(err));
        });
    };
    tick(true);
    const timer = setInterval(() => tick(false), 15000);
    return () => {
      stop = true;
      clearInterval(timer);
    };
  }, [briefId]);

  useEffect(() => {
    setHere(window.location.href);
    setCanShare(typeof navigator.share === "function");
  }, []);

  function pageUrl() {
    const loc = router.buildLocation({ to: "/b/$briefId", params: { briefId } });
    if (!here) return loc.href;
    return new URL(loc.href, here).toString();
  }

  function linkFor(token: string) {
    const loc = router.buildLocation({ to: "/v/$token", params: { token } });
    if (!here) return loc.href;
    return new URL(loc.href, here).toString();
  }

  async function copyText(value: string, id: string) {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(id);
    } catch {
      setError("Couldn’t copy. The link is shown on the card.");
    }
  }

  async function shareLink(person: { id: string; token: string; name: string }) {
    const url = linkFor(person.token);
    if (canShare) {
      try {
        await navigator.share({
          title: title || "The Lo",
          text: `One-time page for ${person.name}. Only the first device that opens this can read it.`,
          url,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === "AbortError") return;
      }
    }
    await copyText(url, person.id);
  }

  async function save(next: { title: string; body: string; lock: boolean; shield: boolean }) {
    setSaving(true);
    setNotice("");
    try {
      await updateBrief({
        data: {
          id: briefId,
          title: next.title,
          body: next.body,
          lockFirstIp: next.lock,
          shield: next.shield,
        },
      });
      await reload(true);
      setNotice("Saved.");
    } catch (err) {
      setError(errText(err));
    } finally {
      setSaving(false);
    }
  }

  async function onImport(e: FormEvent) {
    e.preventDefault();
    setNotice("");
    try {
      const res = await importRecipients({ data: { briefId, names } });
      setNames("");
      await reload(false);
      setNotice(res.imported ? `Added ${res.imported}.` : "Those names are already on this page.");
    } catch (err) {
      setError(errText(err));
    }
  }

  if (error && !detail) {
    return (
      <div className="min-h-dvh">
        <Header />
        <main className="mx-auto max-w-3xl px-5 py-10">
          <p className="text-leak">{error}</p>
          <Link to="/" className="mt-4 inline-block text-sm text-seal">
            Back to the desk
          </Link>
        </main>
      </div>
    );
  }

  if (!detail) {
    return (
      <div className="min-h-dvh">
        <Header />
        <main className="mx-auto max-w-3xl px-5 py-10">
          <p className="text-mist">Opening this page…</p>
        </main>
      </div>
    );
  }

  const unread = detail.flags.filter((f) => !f.seen).length;

  return (
    <div className="min-h-dvh">
      <Header alertCount={unread} />
      <main className="mx-auto w-full max-w-3xl space-y-8 px-5 pb-16">
        <div>
          <Link to="/" className="text-sm text-mist">
            ← Desk
          </Link>
          <h1 className="mt-3 font-display text-4xl text-paper">{detail.brief.title}</h1>
          <section className="mt-4 rounded-2xl border border-seal bg-panel p-4">
            <p className="text-xs tracking-widest text-seal uppercase">Return code</p>
            <p className="mt-2 font-mono text-sm break-all text-paper">{briefId}</p>
            <p className="mt-2 text-sm text-mist">
              No account. This code is how you come back. Anyone with it can see who opened the page, so don’t
              send it with a reader link.
            </p>
            <button type="button" className={`${ghostClass} mt-3`} onClick={() => void copyText(pageUrl() || briefId, "return")}>
              {copied === "return" ? "Copied" : "Copy return link"}
            </button>
          </section>
          <p className="mt-2 text-sm text-mist tabular-nums">Updated {when(detail.brief.updatedAt)}</p>
        </div>

        <form
          className="space-y-3"
          onSubmit={(e) => {
            e.preventDefault();
            void save({ title, body, lock, shield });
          }}
        >
          <input className={fieldClass} value={title} onChange={(e) => setTitle(e.target.value)} required />
          <textarea
            className={`${fieldClass} min-h-48 resize-y`}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            required
          />
          <Toggle
            on={lock}
            label="Seal to the first IP"
            hint="On: each link is one-time. Only the first address that opens it can read it. A different address is refused, and this document is flagged with the name, the page, and both IPs."
            onChange={(v) => {
              setLock(v);
              void save({ title, body, lock: v, shield });
            }}
          />
          <Toggle
            on={shield}
            label="Capture shield"
            hint="Blanks on screenshot shortcuts, print, and when the phone or window is hidden. Stamps the reader’s name and IP across the page. A camera pointed at the screen cannot be blocked."
            onChange={(v) => {
              setShield(v);
              void save({ title, body, lock, shield: v });
            }}
          />
          <div className="flex flex-wrap gap-3">
            <button type="submit" className={primaryClass} disabled={saving}>
              {saving ? "Saving…" : "Save page"}
            </button>
            {confirmDelete ? (
              <button
                type="button"
                className="inline-flex min-h-11 items-center rounded-xl bg-leak px-4 text-paper"
                onClick={() => {
                  void deleteBrief({ data: briefId })
                    .then(() => navigate({ to: "/" }))
                    .catch((err: unknown) => setError(errText(err)));
                }}
              >
                Delete this page for good
              </button>
            ) : (
              <button type="button" className={ghostClass} onClick={() => setConfirmDelete(true)}>
                Delete
              </button>
            )}
          </div>
          {confirmDelete ? (
            <p className="text-sm text-mist">
              This removes the note, the reader links, the photos, and the open log from the server. Nothing is kept.
            </p>
          ) : null}
          {notice ? <p className="text-sm text-mist">{notice}</p> : null}
          {error ? <p className="text-sm text-leak">{error}</p> : null}
        </form>

        <section>
          <h2 className="font-display text-2xl">Named readers</h2>
          <p className="mt-1 text-sm text-mist">
            One link each. It seals to the first device that opens it. Name people here before you share — a phone
            share sheet can include Instagram, but Instagram does not send the chosen name back.
          </p>
          <form onSubmit={(e) => void onImport(e)} className="mt-4 space-y-3">
            <textarea
              className={`${fieldClass} min-h-24 resize-y`}
              placeholder={"One name per line\nPriya Shah, finance"}
              value={names}
              onChange={(e) => setNames(e.target.value)}
            />
            <button type="submit" className={primaryClass}>
              Import names
            </button>
          </form>
          <ul className="mt-4 space-y-3">
            {detail.recipients.map((person) => (
              <li key={person.id} className="rounded-2xl border border-line bg-panel p-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <h3 className="text-lg text-paper">{person.name}</h3>
                  <span className="text-xs text-mist tabular-nums">{person.openCount} opens</span>
                </div>
                {person.note ? <p className="text-sm text-mist">{person.note}</p> : null}
                <p className="mt-2 text-sm text-paper tabular-nums break-all">
                  {person.revoked
                    ? "Link revoked"
                    : person.boundIp
                      ? `Sealed to ${person.boundIp}${person.boundAt ? ` · ${when(person.boundAt)}` : ""}`
                      : "Not opened yet"}
                </p>
                <p className="mt-1 text-xs text-mist break-all">{linkFor(person.token)}</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {canShare ? (
                    <button type="button" className={primaryClass} onClick={() => void shareLink(person)}>
                      Share
                    </button>
                  ) : null}
                  <button type="button" className={ghostClass} onClick={() => void copyText(linkFor(person.token), person.id)}>
                    {copied === person.id ? "Copied" : "Copy link"}
                  </button>
                  {person.boundIp ? (
                    <button
                      type="button"
                      className={ghostClass}
                      onClick={() => {
                        void setRecipient({ data: { id: person.id, briefId, action: "release" } }).then(() => reload(false));
                      }}
                    >
                      Release seal
                    </button>
                  ) : null}
                  <button
                    type="button"
                    className={ghostClass}
                    onClick={() => {
                      void setRecipient({
                        data: { id: person.id, briefId, action: person.revoked ? "restore" : "revoke" },
                      }).then(() => reload(false));
                    }}
                  >
                    {person.revoked ? "Restore link" : "Revoke"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
          {!detail.recipients.length ? (
            <p className="mt-3 text-sm text-mist">No one is named yet. Paste a list above.</p>
          ) : null}
        </section>

        <LampPanel
          briefId={briefId}
          photos={detail.photos}
          recipients={detail.recipients}
          onChanged={() => reload(false)}
        />

        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-2xl">What this document recorded</h2>
            {unread > 0 ? (
              <button
                type="button"
                className="text-sm text-seal"
                onClick={() => {
                  void markFlagsSeen({ data: briefId }).then(() => reload(false));
                }}
              >
                Mark read
              </button>
            ) : null}
          </div>
          {!detail.flags.length ? (
            <p className="mt-2 text-sm text-mist">No flags on this page.</p>
          ) : (
            <ul className="mt-3 space-y-3">
              {detail.flags.map((flag) => (
                <li key={flag.id} className={`rounded-2xl border p-3 ${flag.seen ? "border-line" : "border-leak"}`}>
                  <p className="text-xs tracking-wide text-seal uppercase">{kindLabel(flag.kind)}</p>
                  <p className="mt-1 text-sm">{flag.summary}</p>
                  <p className="mt-2 text-xs text-mist tabular-nums">{when(flag.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section>
          <h2 className="font-display text-2xl">Open log</h2>
          <p className="mt-2 text-sm text-mist">
            Every open is kept: the first one and any later try that was refused. The address, the browser, the
            language, and the screen. A page cannot read an email cookie from Gmail or any other site.
          </p>
          {!detail.opens.length ? (
            <p className="mt-2 text-sm text-mist">No one has opened a link yet.</p>
          ) : (
            <ul className="mt-3 space-y-2">
              {detail.opens.map((open) => (
                <li key={open.id} className="rounded-xl border border-line px-3 py-3 text-sm">
                  <p className="text-paper">
                    {OUTCOME[open.outcome] ?? open.outcome} · {open.recipientName}
                  </p>
                  <p className="mt-1 text-mist tabular-nums break-all">
                    {open.ip || "no address"} · {when(open.createdAt)}
                    {open.identifiedName ? ` · matches ${open.identifiedName}` : ""}
                  </p>
                  {open.clientInfo ? (
                    <p className="mt-1 whitespace-pre-line text-mist">{open.clientInfo}</p>
                  ) : open.userAgent ? (
                    <p className="mt-1 text-mist break-all">{open.userAgent}</p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
