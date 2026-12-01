import { C as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as legalPages } from "./legal-copy-C0JW_1p0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/holdfast-ui-BUWVSgzr.js
var import_jsx_runtime = require_jsx_runtime();
function when(iso) {
	const d = new Date(iso);
	if (Number.isNaN(d.getTime())) return "";
	return new Intl.DateTimeFormat(void 0, {
		month: "short",
		day: "numeric",
		hour: "numeric",
		minute: "2-digit"
	}).format(d);
}
function errText(err) {
	if (err instanceof Error && err.message) {
		if (err.message === "Unauthorized") return "That return code is not valid.";
		return err.message;
	}
	return "Something went wrong. Try again.";
}
var fieldClass = "w-full rounded-xl border border-line bg-ink px-3 py-3 text-base text-paper outline-none placeholder:text-mist";
var primaryClass = "inline-flex min-h-11 items-center justify-center rounded-xl border border-seal bg-main px-4 py-2 font-medium text-paper disabled:cursor-wait disabled:opacity-60";
var ghostClass = "inline-flex min-h-11 items-center justify-center rounded-xl border border-line bg-panel px-4 py-2 text-paper disabled:cursor-wait disabled:opacity-60";
function Header({ alertCount = 0 }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-5 py-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/",
			className: "text-xl font-semibold tracking-tight text-paper",
			children: "The Lo"
		}), alertCount > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "rounded-full bg-leak px-2.5 py-1 text-xs font-medium text-paper tabular-nums",
			children: [alertCount, " new"]
		}) : null]
	});
}
var KIND = {
	forwarded: "Forwarded",
	known_identity: "Known address",
	untracked: "No address",
	revoked_attempt: "Revoked link",
	capture: "Capture"
};
function kindLabel(kind) {
	return KIND[kind] ?? kind;
}
function SiteFooter({ tone = "dark" }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		className: `mx-auto w-full max-w-5xl px-5 pt-2 pb-8 ${tone === "light" ? "text-quiet" : "text-mist"}`,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
			className: "flex flex-wrap gap-x-4 gap-y-2 text-xs",
			children: legalPages.map((page) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/legal/$page",
				params: { page: page.slug },
				className: "underline-offset-2 hover:underline",
				children: page.title
			}, page.slug))
		})
	});
}
function Toggle({ on, label, hint, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		type: "button",
		role: "switch",
		"aria-checked": on,
		onClick: () => onChange(!on),
		className: "flex w-full items-start gap-4 rounded-2xl border border-line bg-panel px-4 py-3 text-left",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: `relative mt-0.5 h-7 w-12 shrink-0 rounded-full ${on ? "bg-main" : "bg-line"}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `absolute top-1 left-1 h-5 w-5 rounded-full bg-paper motion-safe:transition-transform ${on ? "translate-x-5" : "translate-x-0"}` })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block font-medium text-paper",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "mt-1 block text-sm text-mist",
			children: hint
		})] })]
	});
}
//#endregion
export { fieldClass as a, primaryClass as c, errText as i, when as l, SiteFooter as n, ghostClass as o, Toggle as r, kindLabel as s, Header as t };
