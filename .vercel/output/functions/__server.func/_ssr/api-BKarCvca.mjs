import { i as getServerFnById, n as createServerFn, r as TSS_SERVER_FUNCTION } from "./ssr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/api-BKarCvca.js
var createSsrRpc = (functionId) => {
	const url = "/_serverFn/" + functionId;
	const serverFnMeta = { id: functionId };
	const fn = async (...args) => {
		return (await getServerFnById(functionId, { origin: "server" }))(...args);
	};
	return Object.assign(fn, {
		url,
		serverFnMeta,
		[TSS_SERVER_FUNCTION]: true
	});
};
var UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
function clip(v, max, label, required) {
	if (typeof v !== "string") throw new Error(`${label} is required`);
	const t = v.trim();
	if (!t && required) throw new Error(`${label} is required`);
	return t.slice(0, max);
}
var createBrief = createServerFn({ method: "POST" }).validator((input) => {
	return {
		title: clip(input?.title, 160, "Title", true),
		body: clip(input?.body, 8e4, "Page", true),
		lockFirstIp: input?.lockFirstIp !== false,
		shield: input?.shield !== false,
		names: typeof input?.names === "string" ? input.names.slice(0, 2e4) : ""
	};
}).handler(createSsrRpc("99c2144ca3ad00c5233fd066b18c9ae9def08dee649052b48ffc508b8a0a2dab"));
var getBrief = createServerFn({ method: "POST" }).validator((id) => {
	if (typeof id !== "string" || !UUID.test(id)) throw new Error("Not found");
	return id;
}).handler(createSsrRpc("b9d0742fdedb1dcbb3f4e41572c8e581d737ca45c7de5eac3f06105709c7da81"));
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
}).handler(createSsrRpc("8a7ea6b3bf7ddfce0aca7f3c28b874bc9e1f401378c80e923e1de05e9d750074"));
var deleteBrief = createServerFn({ method: "POST" }).validator((id) => {
	const clean = clip(id, 64, "Brief", true);
	if (!UUID.test(clean)) throw new Error("Not found");
	return clean;
}).handler(createSsrRpc("b8b0f2bc8d389efacfe10edefc478ee7bac5e879dbdbe8976fad9cd8c75ee9df"));
var importRecipients = createServerFn({ method: "POST" }).validator((input) => {
	const briefId = clip(input?.briefId, 64, "Brief", true);
	if (!UUID.test(briefId)) throw new Error("Not found");
	return {
		briefId,
		names: typeof input?.names === "string" ? input.names.slice(0, 2e4) : ""
	};
}).handler(createSsrRpc("5207fa25871f361e7254bea856c7270fbf935764dd910fbf14737b65467d8b2b"));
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
}).handler(createSsrRpc("a6ee47422a7c96aaf78e1406ebe4f3f93da8ffa91ab55e5cd8d69450e59e723b"));
var markFlagsSeen = createServerFn({ method: "POST" }).validator((briefId) => {
	if (typeof briefId !== "string" || !UUID.test(briefId)) throw new Error("Not found");
	return briefId;
}).handler(createSsrRpc("6bec40af3d73d358f457ee34d8efa37e4325077ed290bee22d03e5695d6e0d59"));
var openByToken = createServerFn({ method: "POST" }).validator((token) => {
	if (typeof token !== "string" || !/^[0-9a-f]{32,64}$/i.test(token)) return "";
	return token;
}).handler(createSsrRpc("4593d809cf6c1448ddcdf38c931edabea5f3e6379ed3f8433f4dd0eb4986d455"));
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
}).handler(createSsrRpc("d3bd4cab9c9f38e6577855dbdbce84f20366c22c03af2dac13be663147faa045"));
var reportCapture = createServerFn({ method: "POST" }).validator((input) => {
	const token = typeof input?.token === "string" ? input.token : "";
	const kind = input?.kind;
	if (!/^[0-9a-f]{32,64}$/i.test(token)) return null;
	if (kind !== "shortcut" && kind !== "background" && kind !== "gesture" && kind !== "print") return null;
	return {
		token,
		kind
	};
}).handler(createSsrRpc("8dca5614c7e1ffc61a3fbbfba636646c7fbd683d21177e156f761af45a8c9608"));
var MAX_PHOTO_B64 = 9e5;
function cleanBase64(raw) {
	let b64 = raw.trim();
	const comma = b64.indexOf(",");
	if (b64.startsWith("data:") && comma > 0) b64 = b64.slice(comma + 1);
	return b64.replace(/\s/g, "");
}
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
}).handler(createSsrRpc("59722ed3a609a4188d41f77dec43465c6ca3b23e4482a3011892689bcd65882c"));
var deletePhoto = createServerFn({ method: "POST" }).validator((input) => {
	const id = typeof input?.id === "string" ? input.id : "";
	const briefId = typeof input?.briefId === "string" ? input.briefId : "";
	if (!UUID.test(id) || !UUID.test(briefId)) throw new Error("Not found");
	return {
		id,
		briefId
	};
}).handler(createSsrRpc("2abaa65163208bc0c4501160881a80565a0d838256c6345aa9c4e936ead57a3b"));
var getPhoto = createServerFn({ method: "POST" }).validator((input) => {
	const id = typeof input?.id === "string" ? input.id : "";
	const briefId = typeof input?.briefId === "string" ? input.briefId : "";
	if (!UUID.test(id) || !UUID.test(briefId)) throw new Error("Not found");
	return {
		id,
		briefId
	};
}).handler(createSsrRpc("57d6ea7ae44939685067cd8ec3edbf7d25592332fd1bf608c0ac17798fe32b27"));
var photoForReader = createServerFn({ method: "POST" }).validator((input) => {
	const token = typeof input?.token === "string" ? input.token : "";
	const photoId = typeof input?.photoId === "string" ? input.photoId : "";
	if (!/^[0-9a-f]{32,64}$/i.test(token)) return null;
	if (!/^[0-9a-f-]{16,80}$/i.test(photoId)) return null;
	return {
		token,
		photoId
	};
}).handler(createSsrRpc("37610adebb33a5d28f3340c3867d1b2538dd037fc7c829700baa4fc953fefc5c"));
//#endregion
export { getBrief as a, markFlagsSeen as c, photoForReader as d, reportCapture as f, deletePhoto as i, noteReader as l, updateBrief as m, createBrief as n, getPhoto as o, setRecipient as p, deleteBrief as r, importRecipients as s, addPhoto as t, openByToken as u };
