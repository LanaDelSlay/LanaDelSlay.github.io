import { o as __toESM } from "../_runtime.mjs";
import { n as createServerFn, r as TSS_SERVER_FUNCTION } from "./ssr.mjs";
import { r as getSql } from "./db-Cfdq1Pht.mjs";
import { r as inkLabel, t as embedInk } from "./ink-CHhvdSc-.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-DIF0QxJQ.js
var createServerRpc = (serverFnMeta, splitImportFn) => {
	const url = "/_serverFn/" + serverFnMeta.id;
	return Object.assign(splitImportFn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var NAME_HEADER = /^(name|person|recipient|people)$/i;
var NOTE_HEADER = /note|email|role|title/i;
function parseNames(raw) {
	const out = [];
	const seen = /* @__PURE__ */ new Set();
	for (const line of raw.split(/\r?\n/)) {
		const trimmed = line.trim();
		if (!trimmed || trimmed.startsWith("#")) continue;
		let name = trimmed;
		let note = "";
		const comma = trimmed.indexOf(",");
		if (comma > 0) {
			name = trimmed.slice(0, comma).trim();
			note = trimmed.slice(comma + 1).trim();
		}
		const angle = name.match(/^(.*?)\s*<([^>]+)>\s*$/);
		if (angle) {
			name = angle[1].trim();
			note = note || angle[2].trim();
		}
		name = name.replace(/^["']|["']$/g, "").trim();
		if (!name) continue;
		if (out.length === 0 && NAME_HEADER.test(name) && NOTE_HEADER.test(note)) continue;
		const key = name.toLowerCase();
		if (seen.has(key)) continue;
		seen.add(key);
		out.push({
			name: name.slice(0, 120),
			note: note.slice(0, 200)
		});
		if (out.length >= 200) break;
	}
	return out;
}
/** Keep a single plausible IP. Returns null when the header is missing or junk. */
function normalizeIp(raw) {
	if (!raw) return null;
	let ip = raw.split(",")[0]?.trim() ?? "";
	if (ip.startsWith("::ffff:")) ip = ip.slice(7);
	ip = ip.replace(/^\[|\]$/g, "");
	if (!ip || ip.length > 64) return null;
	if (!/^[0-9a-fA-F:.]+$/.test(ip)) return null;
	const v4 = ip.split(".");
	if (ip.includes(".") && !ip.includes(":")) {
		if (v4.length !== 4 || v4.some((p) => p.length === 0 || Number(p) > 255)) return null;
	}
	return ip;
}
function identityClause(recipientName, ip, match) {
	if (!match) return null;
	if (match.name.trim().toLowerCase() === recipientName.trim().toLowerCase()) return `Address ${ip} is already on file as ${match.name} from “${match.briefTitle}”.`;
	return `Address ${ip} is on file as ${match.name} (“${match.briefTitle}”), not ${recipientName}.`;
}
function planOpen(opts) {
	const { recipientName: name, briefTitle: title } = opts;
	if (opts.revoked) return {
		showBody: false,
		outcome: "revoked",
		flag: {
			kind: "revoked_attempt",
			summary: `A revoked link for ${name} on “${title}” was opened${opts.ip ? ` from ${opts.ip}` : ""}.`,
			identifiedName: opts.match?.name ?? null
		}
	};
	if (!opts.ip) return {
		showBody: !(opts.lock && opts.boundIp),
		outcome: opts.lock && opts.boundIp ? "blocked" : "allowed",
		flag: opts.lock && opts.boundIp ? {
			kind: "forwarded",
			summary: `${name}'s copy of “${title}” was opened with no visible address and refused. It is sealed to ${opts.boundIp}.`,
			identifiedName: null
		} : opts.boundIp ? null : {
			kind: "untracked",
			summary: `${name}'s link to “${title}” opened without a visible IP, so it was not sealed to an address.`,
			identifiedName: null
		}
	};
	const who = identityClause(name, opts.ip, opts.match);
	if (opts.justBound || !opts.boundIp) return {
		showBody: true,
		outcome: "first_bind",
		flag: who ? {
			kind: "known_identity",
			summary: `First open of ${name}'s link to “${title}” came from ${opts.ip}. ${who}`,
			identifiedName: opts.match?.name ?? null
		} : null
	};
	if (opts.boundIp === opts.ip) return {
		showBody: true,
		outcome: "allowed",
		flag: null
	};
	if (opts.lock) return {
		showBody: false,
		outcome: "blocked",
		flag: {
			kind: opts.match ? "known_identity" : "forwarded",
			summary: `${name}'s copy of “${title}” was opened from ${opts.ip} and refused. It is sealed to ${opts.boundIp}.${who ? ` ${who}` : ""}`,
			identifiedName: opts.match?.name ?? null
		}
	};
	return {
		showBody: true,
		outcome: "allowed",
		flag: {
			kind: opts.match ? "known_identity" : "forwarded",
			summary: `${name}'s copy of “${title}” was opened from a new address ${opts.ip}. The first address was ${opts.boundIp}. The seal is off, so the page was shown.${who ? ` ${who}` : ""}`,
			identifiedName: opts.match?.name ?? null
		}
	};
}
var CAPTURE_KINDS = {
	shortcut: "a screenshot or print shortcut",
	background: "the page being hidden",
	gesture: "a multi-finger capture gesture",
	print: "a print attempt"
};
var OWNER = "holdfast";
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function stamp(v) {
	if (v instanceof Date) return v.toISOString();
	if (typeof v === "string") return v;
	return "";
}
function str(v) {
	if (typeof v !== "string") return null;
	const t = v.trim();
	return t ? t : null;
}
function num(v) {
	const n = typeof v === "number" ? v : Number(v);
	return Number.isFinite(n) ? n : 0;
}
function bool(v) {
	return v === true || v === "t" || v === "true" || v === 1;
}
function ids() {
	return crypto.randomUUID();
}
function newToken() {
	const bytes = /* @__PURE__ */ new Uint8Array(24);
	crypto.getRandomValues(bytes);
	return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}
function clip(v, max, label, required) {
	if (typeof v !== "string") throw new Error(`${label} is required`);
	const t = v.trim();
	if (!t && required) throw new Error(`${label} is required`);
	return t.slice(0, max);
}
async function readerVisit() {
	const { getRequest, getRequestIP } = await import("./ssr.mjs").then((n) => n.o).then((n) => n.t);
	const h = getRequest()?.headers;
	const fromEdge = normalizeIp(h?.get("x-real-ip")) ?? normalizeIp(h?.get("cf-connecting-ip")) ?? normalizeIp(h?.get("x-vercel-forwarded-for"));
	let observed = null;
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
	return {
		ip,
		ua,
		info: [
			[/Edg\//.test(ua) ? "Edge" : /OPR\/|Opera/.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "Browser", /Android/.test(ua) ? "Android" : /iPhone|iPad/.test(ua) ? "iOS" : /Mac OS X/.test(ua) ? "Mac" : /Windows/.test(ua) ? "Windows" : /Linux/.test(ua) ? "Linux" : ""].filter(Boolean).join(" on "),
			lang ? `Language: ${lang}` : "",
			platform ? `Platform: ${platform}` : "",
			mobile === "?1" ? "Phone" : mobile === "?0" ? "Computer" : "",
			came ? `Came from: ${came}` : ""
		].filter(Boolean).join("\n").slice(0, 500)
	};
}
function mapFlag(row) {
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
		createdAt: stamp(row.created_at)
	};
}
var createBrief_createServerFn_handler = createServerRpc({
	id: "99c2144ca3ad00c5233fd066b18c9ae9def08dee649052b48ffc508b8a0a2dab",
	name: "createBrief",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => createBrief.__executeServer(opts));
var createBrief = createServerFn({ method: "POST" }).validator((input) => {
	return {
		title: clip(input?.title, 160, "Title", true),
		body: clip(input?.body, 8e4, "Page", true),
		lockFirstIp: input?.lockFirstIp !== false,
		shield: input?.shield !== false,
		names: typeof input?.names === "string" ? input.names.slice(0, 2e4) : ""
	};
}).handler(createBrief_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	const id = ids();
	await sql`
      insert into briefs (id, user_id, title, body, lock_first_ip, shield, owner_ip, bundle_key)
      values (${id}, ${OWNER}, ${data.title}, ${data.body}, ${data.lockFirstIp}, ${data.shield}, ${null}, ${id})
    `;
	const people = parseNames(data.names);
	for (const person of people) await sql`
        insert into recipients (id, brief_id, user_id, name, note, token)
        values (${ids()}, ${id}, ${OWNER}, ${person.name}, ${person.note}, ${newToken()})
      `;
	return {
		id,
		imported: people.length
	};
});
var getBrief_createServerFn_handler = createServerRpc({
	id: "b9d0742fdedb1dcbb3f4e41572c8e581d737ca45c7de5eac3f06105709c7da81",
	name: "getBrief",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => getBrief.__executeServer(opts));
var getBrief = createServerFn({ method: "POST" }).validator((id) => {
	if (typeof id !== "string" || !UUID.test(id)) throw new Error("Not found");
	return id;
}).handler(getBrief_createServerFn_handler, async ({ data: id }) => {
	const sql = await getSql();
	const brief = (await sql`
      select id, title, body, lock_first_ip, shield, created_at, updated_at
      from briefs where id = ${id}
    `)[0];
	if (!brief) throw new Error("Not found");
	const recipients = await sql`
      select r.id, r.name, r.note, r.token, r.bound_ip, r.bound_at, r.revoked, r.created_at,
             (select count(*) from opens o where o.recipient_id = r.id)::int as open_count
      from recipients r
      where r.brief_id = ${id}
      order by r.created_at asc
    `;
	const opens = await sql`
      select o.id, o.recipient_id, r.name as recipient_name, o.ip, o.user_agent, o.outcome,
             o.identified_name, o.client_info, o.created_at
      from opens o
      join recipients r on r.id = o.recipient_id
      where o.brief_id = ${id}
      order by o.created_at desc
      limit 80
    `;
	const flags = await sql`
      select f.id, f.brief_id, b.title as brief_title, f.recipient_id, f.kind, f.summary,
             f.ip, f.bound_ip, f.actor_name, f.identified_name, f.seen, f.created_at
      from flags f
      join briefs b on b.id = f.brief_id
      where f.brief_id = ${id}
      order by f.created_at desc
      limit 40
    `;
	const photos = await sql`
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
			updatedAt: stamp(brief.updated_at)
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
			openCount: num(r.open_count)
		})),
		photos: photos.map((p) => ({
			id: String(p.id),
			name: String(p.name)
		})),
		opens: opens.map((o) => ({
			id: String(o.id),
			recipientId: String(o.recipient_id),
			recipientName: String(o.recipient_name),
			ip: String(o.ip),
			userAgent: String(o.user_agent ?? ""),
			outcome: String(o.outcome),
			identifiedName: str(o.identified_name),
			clientInfo: String(o.client_info ?? ""),
			createdAt: stamp(o.created_at)
		})),
		flags: flags.map(mapFlag)
	};
});
var updateBrief_createServerFn_handler = createServerRpc({
	id: "8a7ea6b3bf7ddfce0aca7f3c28b874bc9e1f401378c80e923e1de05e9d750074",
	name: "updateBrief",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => updateBrief.__executeServer(opts));
var updateBrief = createServerFn({ method: "POST" }).validator((input) => {
	const id = clip(input?.id, 64, "Brief", true);
	if (!UUID.test(id)) throw new Error("Not found");
	return {
		id,
		title: clip(input?.title, 160, "Title", true),
		body: clip(input?.body, 8e4, "Page", true),
		lockFirstIp: input?.lockFirstIp === true,
		shield: input?.shield === true
	};
}).handler(updateBrief_createServerFn_handler, async ({ data }) => {
	if (!(await (await getSql())`
      update briefs
      set title = ${data.title}, body = ${data.body}, lock_first_ip = ${data.lockFirstIp},
          shield = ${data.shield}, updated_at = now()
      where id = ${data.id}
      returning id
    `)[0]) throw new Error("Not found");
	return { ok: true };
});
var deleteBrief_createServerFn_handler = createServerRpc({
	id: "b8b0f2bc8d389efacfe10edefc478ee7bac5e879dbdbe8976fad9cd8c75ee9df",
	name: "deleteBrief",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => deleteBrief.__executeServer(opts));
var deleteBrief = createServerFn({ method: "POST" }).validator((id) => {
	const clean = clip(id, 64, "Brief", true);
	if (!UUID.test(clean)) throw new Error("Not found");
	return clean;
}).handler(deleteBrief_createServerFn_handler, async ({ data: id }) => {
	const sql = await getSql();
	await sql`delete from flags where brief_id = ${id}`;
	await sql`delete from opens where brief_id = ${id}`;
	await sql`delete from brief_photos where brief_id = ${id}`;
	await sql`delete from recipients where brief_id = ${id}`;
	if (!(await sql`
      delete from briefs where id = ${id} returning id
    `)[0]) throw new Error("Not found");
	return { ok: true };
});
var importRecipients_createServerFn_handler = createServerRpc({
	id: "5207fa25871f361e7254bea856c7270fbf935764dd910fbf14737b65467d8b2b",
	name: "importRecipients",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => importRecipients.__executeServer(opts));
var importRecipients = createServerFn({ method: "POST" }).validator((input) => {
	const briefId = clip(input?.briefId, 64, "Brief", true);
	if (!UUID.test(briefId)) throw new Error("Not found");
	return {
		briefId,
		names: typeof input?.names === "string" ? input.names.slice(0, 2e4) : ""
	};
}).handler(importRecipients_createServerFn_handler, async ({ data }) => {
	const people = parseNames(data.names);
	if (!people.length) throw new Error("Add at least one name, one per line.");
	const sql = await getSql();
	if (!(await sql`
      select id from briefs where id = ${data.briefId}
    `)[0]) throw new Error("Not found");
	const existing = await sql`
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
var setRecipient_createServerFn_handler = createServerRpc({
	id: "a6ee47422a7c96aaf78e1406ebe4f3f93da8ffa91ab55e5cd8d69450e59e723b",
	name: "setRecipient",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => setRecipient.__executeServer(opts));
var setRecipient = createServerFn({ method: "POST" }).validator((input) => {
	const id = clip(input?.id, 64, "Reader", true);
	const briefId = clip(input?.briefId, 64, "Brief", true);
	if (!UUID.test(id) || !UUID.test(briefId)) throw new Error("Not found");
	const action = input?.action;
	if (action !== "revoke" && action !== "restore" && action !== "release") throw new Error("Unknown action");
	return {
		id,
		briefId,
		action
	};
}).handler(setRecipient_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (data.action === "revoke" || data.action === "restore") {
		if (!(await sql`
        update recipients set revoked = ${data.action === "revoke"}
        where id = ${data.id} and brief_id = ${data.briefId}
        returning id
      `)[0]) throw new Error("Not found");
		return { ok: true };
	}
	if (!(await sql`
      update recipients set bound_ip = null, bound_at = null
      where id = ${data.id} and brief_id = ${data.briefId}
      returning id
    `)[0]) throw new Error("Not found");
	return { ok: true };
});
var markFlagsSeen_createServerFn_handler = createServerRpc({
	id: "6bec40af3d73d358f457ee34d8efa37e4325077ed290bee22d03e5695d6e0d59",
	name: "markFlagsSeen",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => markFlagsSeen.__executeServer(opts));
var markFlagsSeen = createServerFn({ method: "POST" }).validator((briefId) => {
	if (typeof briefId !== "string" || !UUID.test(briefId)) throw new Error("Not found");
	return briefId;
}).handler(markFlagsSeen_createServerFn_handler, async ({ data: briefId }) => {
	await (await getSql())`
      update flags set seen = true
      where brief_id = ${briefId} and seen = false
    `;
	return { ok: true };
});
async function findMatch(bundleKey, ip, recipientId) {
	const row = (await (await getSql())`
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
  `)[0];
	if (!row) return null;
	return {
		name: String(row.name),
		briefTitle: String(row.brief_title)
	};
}
var openByToken_createServerFn_handler = createServerRpc({
	id: "4593d809cf6c1448ddcdf38c931edabea5f3e6379ed3f8433f4dd0eb4986d455",
	name: "openByToken",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => openByToken.__executeServer(opts));
var openByToken = createServerFn({ method: "POST" }).validator((token) => {
	if (typeof token !== "string" || !/^[0-9a-f]{32,64}$/i.test(token)) return "";
	return token;
}).handler(openByToken_createServerFn_handler, async ({ data: token }) => {
	if (!token) return { status: "missing" };
	const sql = await getSql();
	const row = (await sql`
      select r.id, r.brief_id, r.user_id, r.name, r.bound_ip, r.revoked,
             b.title, b.body, b.lock_first_ip, b.shield, b.bundle_key
      from recipients r
      join briefs b on b.id = r.brief_id
      where r.token = ${token}
    `)[0];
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
		if ((await sql`
        update recipients set bound_ip = ${ip}, bound_at = now()
        where id = ${recipientId} and bound_ip is null
        returning id
      `)[0]) {
			boundIp = ip;
			justBound = true;
		} else boundIp = str((await sql`
          select bound_ip from recipients where id = ${recipientId}
        `)[0]?.bound_ip);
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
		match
	});
	if (plan.flag?.kind === "untracked") {
		if ((await sql`
        select id from flags
        where recipient_id = ${recipientId} and kind = 'untracked'
        limit 1
      `)[0]) plan.flag = null;
	}
	await sql`
      insert into opens (id, brief_id, recipient_id, user_id, ip, user_agent, outcome, identified_name, client_info)
      values (
        ${ids()}, ${briefId}, ${recipientId}, ${ownerId}, ${ip ?? ""}, ${ua},
        ${plan.outcome}, ${plan.flag?.identifiedName ?? match?.name ?? null}, ${info}
      )
    `;
	if (plan.flag) await sql`
        insert into flags (
          id, user_id, brief_id, recipient_id, kind, summary, ip, bound_ip, actor_name, identified_name
        ) values (
          ${ids()}, ${ownerId}, ${briefId}, ${recipientId}, ${plan.flag.kind}, ${plan.flag.summary},
          ${ip}, ${boundIp}, ${name}, ${plan.flag.identifiedName}
        )
      `;
	if (!plan.showBody) {
		if (plan.outcome === "revoked") return {
			status: "revoked",
			name,
			shield
		};
		return {
			status: "blocked",
			title,
			name,
			ip: ip ?? "unknown",
			shield
		};
	}
	const photoRows = await sql`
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
		photos: photoRows.map((p) => ({
			id: String(p.id),
			name: String(p.name)
		}))
	};
});
var noteReader_createServerFn_handler = createServerRpc({
	id: "d3bd4cab9c9f38e6577855dbdbce84f20366c22c03af2dac13be663147faa045",
	name: "noteReader",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => noteReader.__executeServer(opts));
var noteReader = createServerFn({ method: "POST" }).validator((input) => {
	const token = typeof input?.token === "string" ? input.token : "";
	if (!/^[0-9a-f]{32,64}$/i.test(token)) return null;
	const line = (v, max) => typeof v === "string" ? v.replace(/[\r\n\t]/g, " ").trim().slice(0, max) : "";
	return {
		token,
		screen: line(input?.screen, 24),
		tz: line(input?.tz, 64),
		lang: line(input?.lang, 40),
		touch: input?.touch === true
	};
}).handler(noteReader_createServerFn_handler, async ({ data }) => {
	if (!data) return { ok: false };
	const sql = await getSql();
	const open = (await sql`
      select o.id, o.client_info
      from opens o
      join recipients r on r.id = o.recipient_id
      where r.token = ${data.token}
      order by o.created_at desc
      limit 1
    `)[0];
	if (!open || String(open.client_info ?? "").includes("Screen:")) return { ok: true };
	const extra = [
		data.screen ? `Screen: ${data.screen}` : "",
		data.tz ? `Timezone: ${data.tz}` : "",
		data.lang ? `Device language: ${data.lang}` : "",
		data.touch ? "Touch screen" : "No touch"
	].filter(Boolean);
	await sql`update opens set client_info = ${[open.client_info, ...extra].filter(Boolean).join("\n").slice(0, 700)} where id = ${open.id}`;
	return { ok: true };
});
var reportCapture_createServerFn_handler = createServerRpc({
	id: "8dca5614c7e1ffc61a3fbbfba636646c7fbd683d21177e156f761af45a8c9608",
	name: "reportCapture",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => reportCapture.__executeServer(opts));
var reportCapture = createServerFn({ method: "POST" }).validator((input) => {
	const token = typeof input?.token === "string" ? input.token : "";
	const kind = input?.kind;
	if (!/^[0-9a-f]{32,64}$/i.test(token)) return null;
	if (kind !== "shortcut" && kind !== "background" && kind !== "gesture" && kind !== "print") return null;
	return {
		token,
		kind
	};
}).handler(reportCapture_createServerFn_handler, async ({ data }) => {
	if (!data) return { ok: false };
	const sql = await getSql();
	const row = (await sql`
      select r.id, r.brief_id, r.user_id, r.name, r.bound_ip, b.title, b.shield
      from recipients r
      join briefs b on b.id = r.brief_id
      where r.token = ${data.token} and r.revoked = false
    `)[0];
	if (!row || !bool(row.shield)) return { ok: false };
	const { ip } = await readerVisit();
	const recipientId = String(row.id);
	const recent = await sql`
      select created_at from flags
      where recipient_id = ${recipientId} and kind = 'capture' and ip is not distinct from ${ip}
      order by created_at desc
      limit 1
    `;
	const last = recent[0]?.created_at ? new Date(stamp(recent[0].created_at)).getTime() : 0;
	if (last && Date.now() - last < 6e4) return { ok: true };
	const phrase = CAPTURE_KINDS[data.kind];
	const name = String(row.name);
	const summary = `${name} triggered ${phrase} on “${String(row.title)}”${ip ? ` from ${ip}` : ""}.`;
	await sql`
      insert into flags (
        id, user_id, brief_id, recipient_id, kind, summary, ip, bound_ip, actor_name, identified_name
      ) values (
        ${ids()}, ${String(row.user_id)}, ${String(row.brief_id)}, ${recipientId}, 'capture',
        ${summary}, ${ip}, ${str(row.bound_ip)}, ${name}, ${null}
      )
    `;
	return { ok: true };
});
var MAX_PHOTO_B64 = 9e5;
var stampCache = /* @__PURE__ */ new Map();
async function loadJpeg() {
	const mod = await import("../_libs/jpeg-js.mjs").then((n) => /* @__PURE__ */ __toESM(n.t()));
	return typeof mod.decode === "function" ? mod : mod.default;
}
function bytesToBase64(bytes) {
	let bin = "";
	const step = 8192;
	for (let i = 0; i < bytes.length; i += step) bin += String.fromCharCode(...bytes.subarray(i, Math.min(i + step, bytes.length)));
	return btoa(bin);
}
function base64ToBytes(b64) {
	const bin = atob(b64);
	const out = new Uint8Array(bin.length);
	for (let i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
	return out;
}
function cleanBase64(raw) {
	let b64 = raw.trim();
	const comma = b64.indexOf(",");
	if (b64.startsWith("data:") && comma > 0) b64 = b64.slice(comma + 1);
	return b64.replace(/\s/g, "");
}
function rememberStamp(key, value) {
	if (stampCache.size > 24) {
		const oldest = stampCache.keys().next().value;
		if (oldest) stampCache.delete(oldest);
	}
	stampCache.set(key, value);
}
var addPhoto_createServerFn_handler = createServerRpc({
	id: "59722ed3a609a4188d41f77dec43465c6ca3b23e4482a3011892689bcd65882c",
	name: "addPhoto",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => addPhoto.__executeServer(opts));
var addPhoto = createServerFn({ method: "POST" }).validator((input) => {
	const briefId = clip(input?.briefId, 64, "Brief", true);
	if (!UUID.test(briefId)) throw new Error("Not found");
	const name = clip(input?.name || "Picture", 80, "Picture", true);
	const data = cleanBase64(typeof input?.data === "string" ? input.data : "");
	if (data.length < 80 || data.length > MAX_PHOTO_B64) throw new Error("That picture is too heavy.");
	if (!/^[A-Za-z0-9+/]+={0,2}$/.test(data)) throw new Error("That picture could not be read.");
	return {
		briefId,
		name,
		data
	};
}).handler(addPhoto_createServerFn_handler, async ({ data }) => {
	const sql = await getSql();
	if (!(await sql`
      select id from briefs where id = ${data.briefId}
    `)[0]) throw new Error("Not found");
	if (num((await sql`
      select count(*)::int as n from brief_photos where brief_id = ${data.briefId}
    `)[0]?.n) >= 8) throw new Error("This page already has 8 pictures.");
	const jpeg = await loadJpeg();
	let decoded;
	try {
		decoded = jpeg.decode(base64ToBytes(data.data), {
			useTArray: true,
			formatAsRGBA: true
		});
	} catch {
		throw new Error("Use a JPEG or PNG. It is stored as JPEG.");
	}
	if (decoded.width > 1800 || decoded.height > 1800 || decoded.width < 16 || decoded.height < 16) throw new Error("That picture is an odd size. Try one under 1800 pixels.");
	const id = ids();
	await sql`
      insert into brief_photos (id, brief_id, user_id, name, data)
      values (${id}, ${data.briefId}, ${OWNER}, ${data.name}, ${data.data})
    `;
	return { id };
});
var deletePhoto_createServerFn_handler = createServerRpc({
	id: "2abaa65163208bc0c4501160881a80565a0d838256c6345aa9c4e936ead57a3b",
	name: "deletePhoto",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => deletePhoto.__executeServer(opts));
var deletePhoto = createServerFn({ method: "POST" }).validator((input) => {
	const id = typeof input?.id === "string" ? input.id : "";
	const briefId = typeof input?.briefId === "string" ? input.briefId : "";
	if (!UUID.test(id) || !UUID.test(briefId)) throw new Error("Not found");
	return {
		id,
		briefId
	};
}).handler(deletePhoto_createServerFn_handler, async ({ data }) => {
	if (!(await (await getSql())`
      delete from brief_photos where id = ${data.id} and brief_id = ${data.briefId} returning id
    `)[0]) throw new Error("Not found");
	for (const key of stampCache.keys()) if (key.startsWith(`${data.id}:`)) stampCache.delete(key);
	return { ok: true };
});
var getPhoto_createServerFn_handler = createServerRpc({
	id: "57d6ea7ae44939685067cd8ec3edbf7d25592332fd1bf608c0ac17798fe32b27",
	name: "getPhoto",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => getPhoto.__executeServer(opts));
var getPhoto = createServerFn({ method: "POST" }).validator((input) => {
	const id = typeof input?.id === "string" ? input.id : "";
	const briefId = typeof input?.briefId === "string" ? input.briefId : "";
	if (!UUID.test(id) || !UUID.test(briefId)) throw new Error("Not found");
	return {
		id,
		briefId
	};
}).handler(getPhoto_createServerFn_handler, async ({ data }) => {
	const row = (await (await getSql())`
      select data, name from brief_photos where id = ${data.id} and brief_id = ${data.briefId}
    `)[0];
	if (!row) throw new Error("Not found");
	return {
		name: row.name,
		data: row.data
	};
});
var photoForReader_createServerFn_handler = createServerRpc({
	id: "37610adebb33a5d28f3340c3867d1b2538dd037fc7c829700baa4fc953fefc5c",
	name: "photoForReader",
	filename: "src/lib/holdfast/api.ts"
}, (opts) => photoForReader.__executeServer(opts));
var photoForReader = createServerFn({ method: "POST" }).validator((input) => {
	const token = typeof input?.token === "string" ? input.token : "";
	const photoId = typeof input?.photoId === "string" ? input.photoId : "";
	if (!/^[0-9a-f]{32,64}$/i.test(token)) return null;
	if (!/^[0-9a-f-]{16,80}$/i.test(photoId)) return null;
	return {
		token,
		photoId
	};
}).handler(photoForReader_createServerFn_handler, async ({ data }) => {
	if (!data) return { status: "denied" };
	const sql = await getSql();
	const row = (await sql`
      select r.id, r.name, r.brief_id, r.bound_ip, r.revoked, b.lock_first_ip
      from recipients r
      join briefs b on b.id = r.brief_id
      where r.token = ${data.token}
    `)[0];
	if (!row || bool(row.revoked)) return { status: "denied" };
	const lock = bool(row.lock_first_ip);
	const recipientId = String(row.id);
	const { ip } = await readerVisit();
	let bound = str(row.bound_ip);
	if (lock && !bound && ip) {
		if ((await sql`
        update recipients set bound_ip = ${ip}, bound_at = now()
        where id = ${recipientId} and bound_ip is null
        returning id
      `)[0]) bound = ip;
		else bound = str((await sql`
          select bound_ip from recipients where id = ${recipientId}
        `)[0]?.bound_ip);
	}
	if (lock && (!ip || bound && bound !== ip)) return { status: "denied" };
	const cacheKey = `${data.photoId}:${data.token}`;
	const cached = stampCache.get(cacheKey);
	if (cached) return {
		status: "ok",
		data: cached
	};
	const photo = (await sql`
      select data from brief_photos where id = ${data.photoId} and brief_id = ${String(row.brief_id)}
    `)[0];
	if (!photo?.data) return { status: "denied" };
	try {
		const jpeg = await loadJpeg();
		const decoded = jpeg.decode(base64ToBytes(photo.data), {
			useTArray: true,
			formatAsRGBA: true
		});
		const pixels = new Uint8Array(decoded.data);
		embedInk(pixels, decoded.width, decoded.height, inkLabel(String(row.name), recipientId));
		const out = bytesToBase64(jpeg.encode({
			data: pixels,
			width: decoded.width,
			height: decoded.height
		}, 90).data);
		rememberStamp(cacheKey, out);
		return {
			status: "ok",
			data: out
		};
	} catch {
		return { status: "denied" };
	}
});
//#endregion
export { addPhoto_createServerFn_handler, createBrief_createServerFn_handler, deleteBrief_createServerFn_handler, deletePhoto_createServerFn_handler, getBrief_createServerFn_handler, getPhoto_createServerFn_handler, importRecipients_createServerFn_handler, markFlagsSeen_createServerFn_handler, noteReader_createServerFn_handler, openByToken_createServerFn_handler, photoForReader_createServerFn_handler, reportCapture_createServerFn_handler, setRecipient_createServerFn_handler, updateBrief_createServerFn_handler };
