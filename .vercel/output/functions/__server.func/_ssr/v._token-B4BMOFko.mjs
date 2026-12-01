import { o as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, X as require_react } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as Route$1 } from "./router-CYQTAazL.mjs";
import { d as photoForReader, f as reportCapture, l as noteReader, u as openByToken } from "./api-BKarCvca.mjs";
import { n as SiteFooter } from "./holdfast-ui-BUWVSgzr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/v._token-B4BMOFko.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var recentOpens = /* @__PURE__ */ new Map();
function loadOpen(token) {
	const hit = recentOpens.get(token);
	if (hit && Date.now() - hit.at < 1500) return hit.pending;
	const pending = openByToken({ data: token });
	recentOpens.set(token, {
		at: Date.now(),
		pending
	});
	return pending;
}
function setBlank(on) {
	document.documentElement.classList.toggle("holdfast-blank", on);
}
function escapeXml(value) {
	return value.replace(/[&<>"']/g, (ch) => {
		switch (ch) {
			case "&": return String.fromCharCode(38, 97, 109, 112, 59);
			case "<": return String.fromCharCode(38, 108, 116, 59);
			case ">": return String.fromCharCode(38, 103, 116, 59);
			case "\"": return String.fromCharCode(38, 113, 117, 111, 116, 59);
			default: return String.fromCharCode(38, 97, 112, 111, 115, 59);
		}
	});
}
function ReaderPhoto({ token, photo }) {
	const [src, setSrc] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		let stop = false;
		photoForReader({ data: {
			token,
			photoId: photo.id
		} }).then((res) => {
			if (!stop && res.status === "ok") setSrc(`data:image/jpeg;base64,${res.data}`);
		}).catch(() => void 0);
		return () => {
			stop = true;
		};
	}, [token, photo.id]);
	if (!src) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-sm text-quiet",
		children: "Loading picture…"
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src,
		alt: "",
		draggable: false,
		className: "h-auto w-full rounded-md"
	}), photo.name ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
		className: "mt-1 text-xs text-quiet",
		children: photo.name
	}) : null] });
}
function watermarkUri(text) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="360" height="200"><text x="16" y="120" fill="#3a0ca3" fill-opacity="0.18" font-family="Georgia, serif" font-size="15" transform="rotate(-28 180 100)">${escapeXml(text).slice(0, 96)}</text></svg>`;
	return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}
function ReaderScreen({ token }) {
	const [result, setResult] = (0, import_react.useState)(null);
	const [failed, setFailed] = (0, import_react.useState)(false);
	const [latched, setLatched] = (0, import_react.useState)(null);
	const [now, setNow] = (0, import_react.useState)(() => /* @__PURE__ */ new Date());
	const latchedRef = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		let stop = false;
		loadOpen(token).then((next) => {
			if (!stop) setResult(next);
		}).catch(() => {
			if (!stop) setFailed(true);
		});
		return () => {
			stop = true;
		};
	}, [token]);
	(0, import_react.useEffect)(() => {
		if (!result || result.status === "missing") return;
		const screen = `${window.screen.width}x${window.screen.height}`;
		const tz = Intl.DateTimeFormat().resolvedOptions().timeZone ?? "";
		noteReader({ data: {
			token,
			screen,
			tz,
			lang: navigator.language ?? "",
			touch: navigator.maxTouchPoints > 0
		} });
	}, [token, result]);
	const shielding = result?.status === "ok" && result.shield;
	(0, import_react.useEffect)(() => {
		if (!shielding) return;
		const root = document.documentElement;
		root.classList.add("holdfast-shield");
		const report = (kind) => {
			reportCapture({ data: {
				token,
				kind
			} });
		};
		const latch = (reason, kind) => {
			latchedRef.current = true;
			setBlank(true);
			setLatched(reason);
			report(kind);
		};
		const onKey = (e) => {
			const key = e.key;
			const meta = e.metaKey || e.ctrlKey;
			if (!(key === "PrintScreen" || meta && e.shiftKey && [
				"3",
				"4",
				"5",
				"s",
				"S"
			].includes(key) || meta && (key === "p" || key === "P"))) return;
			e.preventDefault();
			e.stopPropagation();
			const printing = key === "p" || key === "P";
			latch(printing ? "Printing is blocked, and this attempt was logged." : "That capture shortcut was blocked and logged.", printing ? "print" : "shortcut");
		};
		const onVis = () => {
			if (document.visibilityState === "hidden") {
				setBlank(true);
				report("background");
			} else if (!latchedRef.current) setBlank(false);
		};
		const onTouch = (e) => {
			if (e.touches.length >= 3) latch("A multi-finger capture gesture was blocked and logged.", "gesture");
		};
		const block = (e) => e.preventDefault();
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
	(0, import_react.useEffect)(() => {
		if (result?.status !== "ok") return;
		const timer = setInterval(() => setNow(/* @__PURE__ */ new Date()), 3e4);
		return () => clearInterval(timer);
	}, [result]);
	function release() {
		latchedRef.current = false;
		setBlank(false);
		setLatched(null);
	}
	const clock = new Intl.DateTimeFormat(void 0, {
		hour: "numeric",
		minute: "2-digit"
	}).format(now);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "reader-root",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto w-full max-w-2xl px-5 py-12 sm:py-16",
				children: [
					!result && !failed ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-quiet",
						children: "Checking this seal…"
					}) : null,
					failed || result?.status === "missing" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold tracking-tight",
							children: "The Lo"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-4 font-display text-4xl",
							children: "This link is not valid."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-quiet",
							children: "It may have been typed wrong, or the page was deleted."
						})
					] }) : null,
					result?.status === "revoked" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold tracking-tight",
							children: "The Lo"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-4 font-display text-4xl",
							children: "This copy was withdrawn."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-quiet",
							children: [result.name, ", the sender has closed your link. They can see that it was tried."]
						})
					] }) : null,
					result?.status === "blocked" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold tracking-tight",
							children: "The Lo"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-4 font-display text-4xl",
							children: "Sealed to another address."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-3 text-pretty text-quiet",
							children: [
								result.name,
								"'s copy of “",
								result.title,
								"” already opened somewhere else. Your address",
								result.ip !== "unknown" ? ` (${result.ip})` : "",
								" is not that one. The sender has been told which page, which name, and which IP this was."
							]
						})
					] }) : null,
					result?.status === "ok" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "reader-secret relative",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "reader-watermark pointer-events-none absolute inset-0",
								style: { ["--holdfast-wm"]: watermarkUri(`${result.name} · ${result.ip} · ${clock}`) },
								"aria-hidden": "true"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "relative text-xs tracking-widest text-quiet uppercase",
								children: ["Private · ", result.name]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
								className: "relative mt-4 font-display text-4xl sm:text-5xl",
								children: result.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "relative mt-3 text-sm text-quiet tabular-nums",
								children: [
									"Opened as ",
									result.name,
									result.ip !== "unknown" ? ` from ${result.ip}` : "",
									". This view is stamped with your name."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative mt-8 space-y-4 text-lg leading-relaxed text-pretty whitespace-pre-wrap",
								children: result.body
							}),
							result.photos.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "relative mt-8 space-y-5",
								children: result.photos.map((photo) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderPhoto, {
									token,
									photo
								}, photo.id))
							}) : null
						]
					}) : null
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, { tone: "light" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "reader-cover",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "max-w-sm",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-sm font-semibold tracking-tight text-paper",
							children: "The Lo"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mt-3 font-display text-3xl",
							children: "This page is covered."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-mist",
							children: latched ?? "It hides while the window is in the background, which is when most screenshots are taken. The attempt is logged on the sender’s document."
						}),
						latched ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-6 inline-flex min-h-11 items-center rounded-xl bg-main px-4 text-paper",
							onClick: release,
							children: "Show the page again"
						}) : null
					]
				})
			})
		]
	});
}
function ReaderPage() {
	const { token } = Route$1.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ReaderScreen, { token });
}
//#endregion
export { ReaderPage as component };
