import { useEffect, useState, type FormEvent } from "react";
import { useNavigate } from "@tanstack/react-router";
import { createBrief } from "@/lib/holdfast/api";
import { dropBrowserRetention, returnCodeFrom } from "@/lib/holdfast/returns";
import { Header, SiteFooter, errText, fieldClass, primaryClass } from "./holdfast-ui";
import { Landing } from "./landing";

const SAMPLE = {
  title: "Counsel copy — retention figures",
  body: "These figures stay with the named reader.\n\nQ3 logo retention was 96%. The two names under review are Northwind and Halyard. Do not forward this page. The link works for the first device that opens it.",
  names: "Ada Lorentz, outside counsel\nMarcus Chen, board observer",
};

const BLANK = {
  title: "Untitled page",
  body: "Write what they are allowed to read.",
  names: "",
};

export function Desk() {
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [code, setCode] = useState("");
  const [codeError, setCodeError] = useState("");
  const [making, setMaking] = useState<"blank" | "sample" | null>(null);

  useEffect(() => {
    dropBrowserRetention();
  }, []);

  async function make(kind: "blank" | "sample") {
    setMaking(kind);
    setError("");
    const seed = kind === "sample" ? SAMPLE : BLANK;
    try {
      const created = await createBrief({
        data: { ...seed, lockFirstIp: true, shield: true },
      });
      await navigate({ to: "/b/$briefId", params: { briefId: created.id } });
    } catch (err) {
      setError(errText(err));
      setMaking(null);
    }
  }

  function onOpen(e: FormEvent) {
    e.preventDefault();
    const id = returnCodeFrom(code);
    if (!id) {
      setCodeError("Paste the return code, or the full return link.");
      return;
    }
    setCodeError("");
    void navigate({ to: "/b/$briefId", params: { briefId: id } });
  }

  return (
    <div className="min-h-dvh">
      <Header />
      <main className="mx-auto grid w-full max-w-5xl items-start gap-8 px-5 pb-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10">
        <Landing />
        <div className="space-y-4">
          <section className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="font-display text-2xl text-paper">Make a shared document</h2>
            <p className="mt-2 text-sm text-mist">
              You get a return code. That code is the only way back, and the only way to delete the page. This
              browser does not keep a copy.
            </p>
            <div className="mt-5 flex flex-col gap-3">
              <button type="button" className={primaryClass} disabled={making !== null} onClick={() => void make("blank")}>
                {making === "blank" ? "Making…" : "Make a shared document"}
              </button>
              <button
                type="button"
                className="min-h-11 text-sm text-seal"
                disabled={making !== null}
                onClick={() => void make("sample")}
              >
                {making === "sample" ? "Making…" : "Start from a sample"}
              </button>
            </div>
            {error ? <p className="mt-3 text-sm text-leak">{error}</p> : null}
          </section>

          <form onSubmit={onOpen} className="rounded-2xl border border-line bg-panel p-5">
            <h2 className="font-display text-xl text-paper">Open with a return code</h2>
            <p className="mt-2 text-sm text-mist">On another phone or browser, paste the code from the document.</p>
            <input
              className={`${fieldClass} mt-4`}
              placeholder="Return code"
              value={code}
              onChange={(e) => setCode(e.target.value)}
              autoCapitalize="none"
              autoCorrect="off"
              spellCheck={false}
            />
            {codeError ? <p className="mt-2 text-sm text-leak">{codeError}</p> : null}
            <button type="submit" className={`${primaryClass} mt-3 w-full`}>
              Open document
            </button>
          </form>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
