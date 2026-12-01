import { createServerFn } from "@tanstack/react-start";
import { getSql } from "@/lib/db";
import {
  CAPTURE_KINDS,
  type CaptureKind,
  normalizeIp,
  parseNames,
  planOpen,
  type IdentityMatch,
} from "./logic";
import { embedInk, inkLabel } from "./ink";

const OWNER = "holdfast";
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export type BriefCard = {
  id: string;
  title: string;
  excerpt: string;
  lockFirstIp: boolean;
  shield: boolean;
  createdAt: string;
  updatedAt: string;
  recipientCount: number;
  openCount: number;
  flagCount: number;
};

export type FlagRow = {
  id: string;
  briefId: string;
  briefTitle: string;
  recipientId: string | null;
  kind: string;
  summary: string;
  ip: string | null;
  boundIp: string | null;
  actorName: string | null;
  identifiedName: string | null;
  seen: boolean;
  createdAt: string;
};

export type KnownHolder = { name: string; briefTitle: string; briefId: string };
export type KnownAddress = { ip: string; holders: KnownHolder[] };

export type DeskData = {
  briefs: BriefCard[];
  flags: FlagRow[];
  known: KnownAddress[];
  unread: number;
};

export type RecipientRow = {
  id: string;
  name: string;
  note: string;
  token: string;
  boundIp: string | null;
  boundAt: string | null;
  revoked: boolean;
  createdAt: string;
  openCount: number;
};

export type OpenRow = {
  id: string;
  recipientId: string;
  recipientName: string;
  ip: string;
  userAgent: string;
  outcome: string;
  identifiedName: string | null;
  clientInfo: string;
  createdAt: string;
};

export type PhotoMeta = { id: string; name: string };

export type BriefDetail = {
  brief: {
    id: string;
    title: string;
    body: string;
    lockFirstIp: boolean;
    shield: boolean;
    createdAt: string;
    updatedAt: string;
  };
  recipients: RecipientRow[];
  photos: PhotoMeta[];
  opens: OpenRow[];
  flags: FlagRow[];
};

export type OpenResult =
  | { status: "missing" }
  | { status: "revoked"; name: string; shield: boolean }
  | { status: "blocked"; title: string; name: string; ip: string; shield: boolean }
  | {
      status: "ok";
      title: string;
      body: string;
      name: string;
      ip: string;
      shield: boolean;
      lock: boolean;
      photos: PhotoMeta[];
    };

function stamp(v: unknown): string {
  if (v instanceof Date) return v.toISOString();
  if (typeof v === "string") return v;
  return "";
}

function str(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const t = v.trim();
  return t ? t : null;
}

function num(v: unknown): number {
  const n = typeof v === "number" ? v : Number(v);
  return Number.isFinite(n) ? n : 0;
}

function bool(v: unknown): boolean {
  return v === true || v === "t" || v === "true" || v === 1;
}

function ids() {
  return crypto.randomUUID();
}

function newToken(): string {
  const bytes = new Uint8Array(24);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function clip(v: unknown, max: number, label: string, required: boolean): string {
  if (typeof v !== "string") throw new Error(`${label} is required`);
  const t = v.trim();
  if (!t && required) throw new Error(`${label} is required`);
  return t.slice(0, max);
}

async function readerVisit(): Promise<{ ip: string | null; ua: string; info: string }> {
  const { getRequest, getRequestIP } = await import("@tanstack/react-start/server");
  const req = getRequest();
  const h = req?.headers;
  const fromEdge =
    normalizeIp(h?.get("x-real-ip")) ??
    normalizeIp(h?.get("cf-connecting-ip")) ??
    normalizeIp(h?.get("x-vercel-forwarded-for"));
  let observed: string | null = null;
  try {
    observed = normalizeIp(getRequestIP({ xForwardedFor: true }) ?? null) ?? normalizeIp(getRequestIP() ?? null);
  } catch {
    observed = null;
  }
  const ip = fromEdge ?? observed;
  const ua = (h?.get("user-agent") ?? "").replace(/[\r\n\t]/g, " ").slice(0, 240);
  const lang = (h?.get("accept-language") ?? "").split(",")[0]?.trim().slice(0, 40) ?? "";
  const platform = (h?.get("sec-ch-ua-platform") ?? "").replace(/"/g, "").slice(0, 40);
  const mobile = h?.get("sec-ch-ua-mobile") ?? "";
  let came = "";
  try {
    const ref = h?.get("referer");
    if (ref) came = new URL(ref).hostname.slice(0, 80);
  } catch {
    came = "";
  }
  const browser = /Edg\//.test(ua)
    ? "Edge"
    : /OPR\/|Opera/.test(ua)
      ? "Opera"
      : /Firefox\//.test(ua)
        ? "Firefox"
        : /Chrome\//.test(ua)
          ? "Chrome"
          : /Safari\//.test(ua)
            ? "Safari"
            : "Browser";
  const os = /Android/.test(ua)
    ? "Android"
    : /iPhone|iPad/.test(ua)
      ? "iOS"
      : /Mac OS X/.test(ua)
        ? "Mac"
        : /Windows/.test(ua)
          ? "Windows"
          : /Linux/.test(ua)
            ? "Linux"
            : "";
  const lines = [
    [browser, os].filter(Boolean).join(" on "),
    lang ? `Language: ${lang}` : "",
    platform ? `Platform: ${platform}` : "",
    mobile === "?1" ? "Phone" : mobile === "?0" ? "Computer" : "",
    came ? `Came from: ${came}` : "",
  ].filter(Boolean);
  return { ip, ua, info: lines.join("\n").slice(0, 500) };
}

function mapFlag(row: Record<string, unknown>): FlagRow {
  return {
    id: String(row.id),
    briefId: String(row.brief_id),
    briefTitle: String(row.brief_title ?? ""),
    recipientId: str(row.recipient_id),
    kind: String(row.kind),
    summary: String(row.summary),
    ip: str(row.ip),
    boundIp: str(row.bound_ip),
    actorName: str(row.actor_name),
    identifiedName: str(row.identified_name),
    seen: bool(row.seen),
    createdAt: stamp(row.created_at),
  };
}

type CreateInput = {
  title: string;
  body: string;
  lockFirstIp: boolean;
  shield: boolean;
  names: string;
};

export const createBrief = createServerFn({ method: "POST" })
  .validator((input: CreateInput) => {
    const title = clip(input?.title, 160, "Title", true);
    const body = clip(input?.body, 80000, "Page", true);
    return {
      title,
      body,
      lockFirstIp: input?.lockFirstIp !== false,
      shield: input?.shield !== false,
      names: typeof input?.names === "string" ? input.names.slice(0, 20000) : "",
    };
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const id = ids();
    await sql`
      insert into briefs (id, user_id, title, body, lock_first_ip, shield, owner_ip, bundle_key)
      values (${id}, ${OWNER}, ${data.title}, ${data.body}, ${data.lockFirstIp}, ${data.shield}, ${null}, ${id})
    `;
    const people = parseNames(data.names);
    for (const person of people) {
      await sql`
        insert into recipients (id, brief_id, user_id, name, note, token)
        values (${ids()}, ${id}, ${OWNER}, ${person.name}, ${person.note}, ${newToken()})
      `;
    }
    return { id, imported: people.length };
  });

export const getBrief = createServerFn({ method: "POST" })
  .validator((id: string) => {
    if (typeof id !== "string" || !UUID.test(id)) throw new Error("Not found");
    return id;
  })
  .handler(async ({ data: id }): Promise<BriefDetail> => {
    const sql = await getSql();
    const rows = await sql<Record<string, unknown>>`
      select id, title, body, lock_first_ip, shield, created_at, updated_at
      from briefs where id = ${id}
    `;
    const brief = rows[0];
    if (!brief) throw new Error("Not found");
    const recipients = await sql<Record<string, unknown>>`
      select r.id, r.name, r.note, r.token, r.bound_ip, r.bound_at, r.revoked, r.created_at,
             (select count(*) from opens o where o.recipient_id = r.id)::int as open_count
      from recipients r
      where r.brief_id = ${id}
      order by r.created_at asc
    `;
    const opens = await sql<Record<string, unknown>>`
      select o.id, o.recipient_id, r.name as recipient_name, o.ip, o.user_agent, o.outcome,
             o.identified_name, o.client_info, o.created_at
      from opens o
      join recipients r on r.id = o.recipient_id
      where o.brief_id = ${id}
      order by o.created_at desc
      limit 80
    `;
    const flags = await sql<Record<string, unknown>>`
      select f.id, f.brief_id, b.title as brief_title, f.recipient_id, f.kind, f.summary,
             f.ip, f.bound_ip, f.actor_name, f.identified_name, f.seen, f.created_at
      from flags f
      join briefs b on b.id = f.brief_id
      where f.brief_id = ${id}
      order by f.created_at desc
      limit 40
    `;
    const photos = await sql<Record<string, unknown>>`
      select id, name from brief_photos
      where brief_id = ${id}
      order by created_at asc
    `;
    return {
      brief: {
        id: String(brief.id),
        title: String(brief.title),
        body: String(brief.body),
        lockFirstIp: bool(brief.lock_first_ip),
        shield: bool(brief.shield),
        createdAt: stamp(brief.created_at),
        updatedAt: stamp(brief.updated_at),
      },
      recipients: recipients.map((r) => ({
        id: String(r.id),
        name: String(r.name),
        note: String(r.note ?? ""),
        token: String(r.token),
        boundIp: str(r.bound_ip),
        boundAt: r.bound_at ? stamp(r.bound_at) : null,
        revoked: bool(r.revoked),
        createdAt: stamp(r.created_at),
        openCount: num(r.open_count),
      })),
      photos: photos.map((p) => ({ id: String(p.id), name: String(p.name) })),
      opens: opens.map((o) => ({
        id: String(o.id),
        recipientId: String(o.recipient_id),
        recipientName: String(o.recipient_name),
        ip: String(o.ip),
        userAgent: String(o.user_agent ?? ""),
        outcome: String(o.outcome),
        identifiedName: str(o.identified_name),
        clientInfo: String(o.client_info ?? ""),
        createdAt: stamp(o.created_at),
      })),
      flags: flags.map(mapFlag),
    };
  });

type UpdateInput = {
  id: string;
  title: string;
  body: string;
  lockFirstIp: boolean;
  shield: boolean;
};

export const updateBrief = createServerFn({ method: "POST" })
  .validator((input: UpdateInput) => {
    const id = clip(input?.id, 64, "Brief", true);
    if (!UUID.test(id)) throw new Error("Not found");
    return {
      id,
      title: clip(input?.title, 160, "Title", true),
      body: clip(input?.body, 80000, "Page", true),
      lockFirstIp: input?.lockFirstIp === true,
      shield: input?.shield === true,
    };
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const rows = await sql<{ id: string }>`
      update briefs
      set title = ${data.title}, body = ${data.body}, lock_first_ip = ${data.lockFirstIp},
          shield = ${data.shield}, updated_at = now()
      where id = ${data.id}
      returning id
    `;
    if (!rows[0]) throw new Error("Not found");
    return { ok: true as const };
  });

export const deleteBrief = createServerFn({ method: "POST" })
  .validator((id: string) => {
    const clean = clip(id, 64, "Brief", true);
    if (!UUID.test(clean)) throw new Error("Not found");
    return clean;
  })
  .handler(async ({ data: id }) => {
    const sql = await getSql();
    await sql`delete from flags where brief_id = ${id}`;
    await sql`delete from opens where brief_id = ${id}`;
    await sql`delete from brief_photos where brief_id = ${id}`;
    await sql`delete from recipients where brief_id = ${id}`;
    const rows = await sql<{ id: string }>`
      delete from briefs where id = ${id} returning id
    `;
    if (!rows[0]) throw new Error("Not found");
    return { ok: true as const };
  });

export const importRecipients = createServerFn({ method: "POST" })
  .validator((input: { briefId: string; names: string }) => {
    const briefId = clip(input?.briefId, 64, "Brief", true);
    if (!UUID.test(briefId)) throw new Error("Not found");
    return {
      briefId,
      names: typeof input?.names === "string" ? input.names.slice(0, 20000) : "",
    };
  })
  .handler(async ({ data }) => {
    const people = parseNames(data.names);
    if (!people.length) throw new Error("Add at least one name, one per line.");
    const sql = await getSql();
    const owned = await sql<{ id: string }>`
      select id from briefs where id = ${data.briefId}
    `;
    if (!owned[0]) throw new Error("Not found");
    const existing = await sql<{ name: string }>`
      select name from recipients where brief_id = ${data.briefId}
    `;
    const have = new Set(existing.map((r) => r.name.toLowerCase()));
    let imported = 0;
    for (const person of people) {
      if (have.has(person.name.toLowerCase())) continue;
      have.add(person.name.toLowerCase());
      await sql`
        insert into recipients (id, brief_id, user_id, name, note, token)
        values (${ids()}, ${data.briefId}, ${OWNER}, ${person.name}, ${person.note}, ${newToken()})
      `;
      imported += 1;
    }
    await sql`update briefs set updated_at = now() where id = ${data.briefId}`;
    return { imported };
  });

export const setRecipient = createServerFn({ method: "POST" })
  .validator((input: { id: string; briefId: string; action: "revoke" | "restore" | "release" }) => {
    const id = clip(input?.id, 64, "Reader", true);
    const briefId = clip(input?.briefId, 64, "Brief", true);
    if (!UUID.test(id) || !UUID.test(briefId)) throw new Error("Not found");
    const action = input?.action;
    if (action !== "revoke" && action !== "restore" && action !== "release") {
      throw new Error("Unknown action");
    }
    return { id, briefId, action };
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    if (data.action === "revoke" || data.action === "restore") {
      const revoked = data.action === "revoke";
      const rows = await sql<{ id: string }>`
        update recipients set revoked = ${revoked}
        where id = ${data.id} and brief_id = ${data.briefId}
        returning id
      `;
      if (!rows[0]) throw new Error("Not found");
      return { ok: true as const };
    }
    const rows = await sql<{ id: string }>`
      update recipients set bound_ip = null, bound_at = null
      where id = ${data.id} and brief_id = ${data.briefId}
      returning id
    `;
    if (!rows[0]) throw new Error("Not found");
    return { ok: true as const };
  });

export const markFlagsSeen = createServerFn({ method: "POST" })
  .validator((briefId: string) => {
    if (typeof briefId !== "string" || !UUID.test(briefId)) throw new Error("Not found");
    return briefId;
  })
  .handler(async ({ data: briefId }) => {
    const sql = await getSql();
    await sql`
      update flags set seen = true
      where brief_id = ${briefId} and seen = false
    `;
    return { ok: true as const };
  });

async function findMatch(bundleKey: string, ip: string, recipientId: string): Promise<IdentityMatch> {
  const sql = await getSql();
  const rows = await sql<Record<string, unknown>>`
    select r.name, b.title as brief_title
    from opens o
    join recipients r on r.id = o.recipient_id
    join briefs b on b.id = o.brief_id
    where b.bundle_key = ${bundleKey}
      and o.ip = ${ip}
      and o.outcome in ('allowed', 'first_bind')
      and o.recipient_id <> ${recipientId}
    order by o.created_at desc
    limit 1
  `;
  const row = rows[0];
  if (!row) return null;
  return { name: String(row.name), briefTitle: String(row.brief_title) };
}

export const openByToken = createServerFn({ method: "POST" })
  .validator((token: string) => {
    if (typeof token !== "string" || !/^[0-9a-f]{32,64}$/i.test(token)) return "";
    return token;
  })
  .handler(async ({ data: token }): Promise<OpenResult> => {
    if (!token) return { status: "missing" };
    const sql = await getSql();
    const found = await sql<Record<string, unknown>>`
      select r.id, r.brief_id, r.user_id, r.name, r.bound_ip, r.revoked,
             b.title, b.body, b.lock_first_ip, b.shield, b.bundle_key
      from recipients r
      join briefs b on b.id = r.brief_id
      where r.token = ${token}
    `;
    const row = found[0];
    if (!row) return { status: "missing" };

    const recipientId = String(row.id);
    const briefId = String(row.brief_id);
    const ownerId = String(row.user_id);
    const name = String(row.name);
    const title = String(row.title);
    const lock = bool(row.lock_first_ip);
    const shield = bool(row.shield);
    const revoked = bool(row.revoked);
    const { ip, ua, info } = await readerVisit();

    let boundIp = str(row.bound_ip);
    let justBound = false;
    if (!revoked && !boundIp && ip) {
      const updated = await sql<{ id: string }>`
        update recipients set bound_ip = ${ip}, bound_at = now()
        where id = ${recipientId} and bound_ip is null
        returning id
      `;
      if (updated[0]) {
        boundIp = ip;
        justBound = true;
      } else {
        const again = await sql<{ bound_ip: string | null }>`
          select bound_ip from recipients where id = ${recipientId}
        `;
        boundIp = str(again[0]?.bound_ip);
      }
    }

    const match = ip ? await findMatch(str(row.bundle_key) ?? briefId, ip, recipientId) : null;
    const plan = planOpen({
      revoked,
      lock,
      boundIp,
      ip,
      justBound,
      recipientName: name,
      briefTitle: title,
      match,
    });

    if (plan.flag?.kind === "untracked") {
      const prior = await sql<{ id: string }>`
        select id from flags
        where recipient_id = ${recipientId} and kind = 'untracked'
        limit 1
      `;
      if (prior[0]) plan.flag = null;
    }

    await sql`
      insert into opens (id, brief_id, recipient_id, user_id, ip, user_agent, outcome, identified_name, client_info)
      values (
        ${ids()}, ${briefId}, ${recipientId}, ${ownerId}, ${ip ?? ""}, ${ua},
        ${plan.outcome}, ${plan.flag?.identifiedName ?? match?.name ?? null}, ${info}
      )
    `;

    if (plan.flag) {
      await sql`
        insert into flags (
          id, user_id, brief_id, recipient_id, kind, summary, ip, bound_ip, actor_name, identified_name
        ) values (
          ${ids()}, ${ownerId}, ${briefId}, ${recipientId}, ${plan.flag.kind}, ${plan.flag.summary},
          ${ip}, ${boundIp}, ${name}, ${plan.flag.identifiedName}
        )
      `;
    }

    if (!plan.showBody) {
      if (plan.outcome === "revoked") return { status: "revoked", name, shield };
      return { status: "blocked", title, name, ip: ip ?? "unknown", shield };
    }
    const photoRows = await sql<Record<string, unknown>>`
      select id, name from brief_photos where brief_id = ${briefId} order by created_at asc
    `;
    return {
      status: "ok",
      title,
      body: String(row.body),
      name,
      ip: ip ?? "unknown",
      shield,
      lock,
      photos: photoRows.map((p) => ({ id: String(p.id), name: String(p.name) })),
    };
  });

export const noteReader = createServerFn({ method: "POST" })
  .validator((input: { token: string; screen: string; tz: string; lang: string; touch: boolean }) => {
    const token = typeof input?.token === "string" ? input.token : "";
    if (!/^[0-9a-f]{32,64}$/i.test(token)) return null;
    const line = (v: unknown, max: number) =>
      typeof v === "string" ? v.replace(/[\r\n\t]/g, " ").trim().slice(0, max) : "";
    return {
      token,
      screen: line(input?.screen, 24),
      tz: line(input?.tz, 64),
      lang: line(input?.lang, 40),
      touch: input?.touch === true,
    };
  })
  .handler(async ({ data }) => {
    if (!data) return { ok: false as const };
    const sql = await getSql();
    const found = await sql<{ id: string; client_info: string }>`
      select o.id, o.client_info
      from opens o
      join recipients r on r.id = o.recipient_id
      where r.token = ${data.token}
      order by o.created_at desc
      limit 1
    `;
    const open = found[0];
    if (!open || String(open.client_info ?? "").includes("Screen:")) return { ok: true as const };
    const extra = [
      data.screen ? `Screen: ${data.screen}` : "",
      data.tz ? `Timezone: ${data.tz}` : "",
      data.lang ? `Device language: ${data.lang}` : "",
      data.touch ? "Touch screen" : "No touch",
    ].filter(Boolean);
    const next = [open.client_info, ...extra].filter(Boolean).join("\n").slice(0, 700);
    await sql`update opens set client_info = ${next} where id = ${open.id}`;
    return { ok: true as const };
  });

export const reportCapture = createServerFn({ method: "POST" })
  .validator((input: { token: string; kind: CaptureKind }) => {
    const token = typeof input?.token === "string" ? input.token : "";
    const kind = input?.kind;
    if (!/^[0-9a-f]{32,64}$/i.test(token)) return null;
    if (kind !== "shortcut" && kind !== "background" && kind !== "gesture" && kind !== "print") {
      return null;
    }
    return { token, kind };
  })
  .handler(async ({ data }) => {
    if (!data) return { ok: false as const };
    const sql = await getSql();
    const found = await sql<Record<string, unknown>>`
      select r.id, r.brief_id, r.user_id, r.name, r.bound_ip, b.title, b.shield
      from recipients r
      join briefs b on b.id = r.brief_id
      where r.token = ${data.token} and r.revoked = false
    `;
    const row = found[0];
    if (!row || !bool(row.shield)) return { ok: false as const };
    const { ip } = await readerVisit();
    const recipientId = String(row.id);
    const recent = await sql<{ created_at: unknown }>`
      select created_at from flags
      where recipient_id = ${recipientId} and kind = 'capture' and ip is not distinct from ${ip}
      order by created_at desc
      limit 1
    `;
    const last = recent[0]?.created_at ? new Date(stamp(recent[0].created_at)).getTime() : 0;
    if (last && Date.now() - last < 60_000) return { ok: true as const };
    const phrase = CAPTURE_KINDS[data.kind];
    const name = String(row.name);
    const title = String(row.title);
    const summary = `${name} triggered ${phrase} on “${title}”${ip ? ` from ${ip}` : ""}.`;
    await sql`
      insert into flags (
        id, user_id, brief_id, recipient_id, kind, summary, ip, bound_ip, actor_name, identified_name
      ) values (
        ${ids()}, ${String(row.user_id)}, ${String(row.brief_id)}, ${recipientId}, 'capture',
        ${summary}, ${ip}, ${str(row.bound_ip)}, ${name}, ${null}
      )
    `;
    return { ok: true as const };
  });

const MAX_PHOTO_B64 = 900_000;
const stampCache = new Map<string, string>();

type JpegLib = {
  decode: (
    buf: Uint8Array,
    opts?: { useTArray?: boolean; formatAsRGBA?: boolean },
  ) => { data: Uint8Array; width: number; height: number };
  encode: (
    img: { data: Uint8Array; width: number; height: number },
    quality?: number,
  ) => { data: Uint8Array };
};

async function loadJpeg(): Promise<JpegLib> {
  const mod = (await import("jpeg-js")) as JpegLib & { default?: JpegLib };
  return typeof mod.decode === "function" ? mod : mod.default!;
}

function bytesToBase64(bytes: Uint8Array): string {
  let bin = "";
  const step = 8192;
  for (let i = 0; i < bytes.length; i += step) {
    bin += String.fromCharCode(...bytes.subarray(i, Math.min(i + step, bytes.length)));
  }
  return btoa(bin);
}

function base64ToBytes(b64: string): Uint8Array {
  const bin = atob(b64);
  const out = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
  return out;
}

function cleanBase64(raw: string): string {
  let b64 = raw.trim();
  const comma = b64.indexOf(",");
  if (b64.startsWith("data:") && comma > 0) b64 = b64.slice(comma + 1);
  return b64.replace(/\s/g, "");
}

function rememberStamp(key: string, value: string) {
  if (stampCache.size > 24) {
    const oldest = stampCache.keys().next().value;
    if (oldest) stampCache.delete(oldest);
  }
  stampCache.set(key, value);
}

export const addPhoto = createServerFn({ method: "POST" })
  .validator((input: { briefId: string; name: string; data: string }) => {
    const briefId = clip(input?.briefId, 64, "Brief", true);
    if (!UUID.test(briefId)) throw new Error("Not found");
    const name = clip(input?.name || "Picture", 80, "Picture", true);
    const data = cleanBase64(typeof input?.data === "string" ? input.data : "");
    if (data.length < 80 || data.length > MAX_PHOTO_B64) throw new Error("That picture is too heavy.");
    if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new Error("That picture could not be read.");
    return { briefId, name, data };
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const owned = await sql<{ id: string }>`
      select id from briefs where id = ${data.briefId}
    `;
    if (!owned[0]) throw new Error("Not found");
    const counts = await sql<{ n: number }>`
      select count(*)::int as n from brief_photos where brief_id = ${data.briefId}
    `;
    if (num(counts[0]?.n) >= 8) throw new Error("This page already has 8 pictures.");
    const jpeg = await loadJpeg();
    let decoded: { width: number; height: number };
    try {
      decoded = jpeg.decode(base64ToBytes(data.data), { useTArray: true, formatAsRGBA: true });
    } catch {
      throw new Error("Use a JPEG or PNG. It is stored as JPEG.");
    }
    if (decoded.width > 1800 || decoded.height > 1800 || decoded.width < 16 || decoded.height < 16) {
      throw new Error("That picture is an odd size. Try one under 1800 pixels.");
    }
    const id = ids();
    await sql`
      insert into brief_photos (id, brief_id, user_id, name, data)
      values (${id}, ${data.briefId}, ${OWNER}, ${data.name}, ${data.data})
    `;
    return { id };
  });

export const deletePhoto = createServerFn({ method: "POST" })
  .validator((input: { id: string; briefId: string }) => {
    const id = typeof input?.id === "string" ? input.id : "";
    const briefId = typeof input?.briefId === "string" ? input.briefId : "";
    if (!UUID.test(id) || !UUID.test(briefId)) throw new Error("Not found");
    return { id, briefId };
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const rows = await sql<{ id: string }>`
      delete from brief_photos where id = ${data.id} and brief_id = ${data.briefId} returning id
    `;
    if (!rows[0]) throw new Error("Not found");
    for (const key of stampCache.keys()) {
      if (key.startsWith(`${data.id}:`)) stampCache.delete(key);
    }
    return { ok: true as const };
  });

export const getPhoto = createServerFn({ method: "POST" })
  .validator((input: { id: string; briefId: string }) => {
    const id = typeof input?.id === "string" ? input.id : "";
    const briefId = typeof input?.briefId === "string" ? input.briefId : "";
    if (!UUID.test(id) || !UUID.test(briefId)) throw new Error("Not found");
    return { id, briefId };
  })
  .handler(async ({ data }) => {
    const sql = await getSql();
    const rows = await sql<{ data: string; name: string }>`
      select data, name from brief_photos where id = ${data.id} and brief_id = ${data.briefId}
    `;
    const row = rows[0];
    if (!row) throw new Error("Not found");
    return { name: row.name, data: row.data };
  });

export const photoForReader = createServerFn({ method: "POST" })
  .validator((input: { token: string; photoId: string }) => {
    const token = typeof input?.token === "string" ? input.token : "";
    const photoId = typeof input?.photoId === "string" ? input.photoId : "";
    if (!/^[0-9a-f]{32,64}$/i.test(token)) return null;
    if (!/^[0-9a-f-]{16,80}$/i.test(photoId)) return null;
    return { token, photoId };
  })
  .handler(async ({ data }) => {
    if (!data) return { status: "denied" as const };
    const sql = await getSql();
    const found = await sql<Record<string, unknown>>`
      select r.id, r.name, r.brief_id, r.bound_ip, r.revoked, b.lock_first_ip
      from recipients r
      join briefs b on b.id = r.brief_id
      where r.token = ${data.token}
    `;
    const row = found[0];
    if (!row || bool(row.revoked)) return { status: "denied" as const };

    const lock = bool(row.lock_first_ip);
    const recipientId = String(row.id);
    const { ip } = await readerVisit();
    let bound = str(row.bound_ip);
    if (lock && !bound && ip) {
      const updated = await sql<{ id: string }>`
        update recipients set bound_ip = ${ip}, bound_at = now()
        where id = ${recipientId} and bound_ip is null
        returning id
      `;
      if (updated[0]) bound = ip;
      else {
        const again = await sql<{ bound_ip: string | null }>`
          select bound_ip from recipients where id = ${recipientId}
        `;
        bound = str(again[0]?.bound_ip);
      }
    }
    if (lock && (!ip || (bound && bound !== ip))) return { status: "denied" as const };

    const cacheKey = `${data.photoId}:${data.token}`;
    const cached = stampCache.get(cacheKey);
    if (cached) return { status: "ok" as const, data: cached };

    const photos = await sql<{ data: string }>`
      select data from brief_photos where id = ${data.photoId} and brief_id = ${String(row.brief_id)}
    `;
    const photo = photos[0];
    if (!photo?.data) return { status: "denied" as const };

    try {
      const jpeg = await loadJpeg();
      const decoded = jpeg.decode(base64ToBytes(photo.data), { useTArray: true, formatAsRGBA: true });
      const pixels = new Uint8Array(decoded.data);
      embedInk(pixels, decoded.width, decoded.height, inkLabel(String(row.name), recipientId));
      const encoded = jpeg.encode({ data: pixels, width: decoded.width, height: decoded.height }, 90);
      const out = bytesToBase64(encoded.data);
      rememberStamp(cacheKey, out);
      return { status: "ok" as const, data: out };
    } catch {
      return { status: "denied" as const };
    }
  });


