import { o as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, X as require_react, x as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as createBrief } from "./api-BKarCvca.mjs";
import { a as fieldClass, c as primaryClass, i as errText, n as SiteFooter, t as Header } from "./holdfast-ui-BUWVSgzr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BByyRySc.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var KEY = "holdfast.returns";
/** Drop the old on-this-browser document list. The account is the record now. */
function dropBrowserRetention() {
	if (typeof localStorage === "undefined") return;
	try {
		localStorage.removeItem(KEY);
	} catch {}
}
function returnCodeFrom(raw) {
	const match = raw.match(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i);
	return match ? match[0] : null;
}
var STEPS = [
	{
		n: "01",
		title: "Make a document",
		body: "One click. You get a return code. There is no account."
	},
	{
		n: "02",
		title: "Name who may read it",
		body: "Paste a list. Each person gets their own one-time link."
	},
	{
		n: "03",
		title: "The first device keeps it",
		body: "That link seals to the first IP. Any other address is refused, and this document is flagged."
	},
	{
		n: "04",
		title: "Come back with the code",
		body: "The return code opens the page. This browser does not keep a copy."
	},
	{
		n: "05",
		title: "Delete it off the server",
		body: "Delete removes the page from the server. The note, the links, the photos, and the open log are gone. Nothing of yours is kept."
	}
];
function Landing() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "max-w-xl text-4xl leading-tight text-paper sm:text-[2.125rem] sm:leading-tight",
			children: "A private page, once, for one device."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-4 max-w-xl text-pretty text-base text-mist sm:text-lg",
			children: "The return code is the only way back in. People you share with are logged. You are not. Delete the page and it is removed from the server."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
			className: "mt-6 space-y-4",
			children: STEPS.map((step) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "grid grid-cols-[auto_1fr] gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "font-display text-seal tabular-nums",
					children: step.n
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "block font-medium text-paper",
					children: step.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "mt-1 block text-sm text-mist",
					children: step.body
				})] })]
			}, step.n))
		})
	] });
}
var SAMPLE = {
	title: "Counsel copy — retention figures",
	body: "These figures stay with the named reader.\n\nQ3 logo retention was 96%. The two names under review are Northwind and Halyard. Do not forward this page. The link works for the first device that opens it.",
	names: "Ada Lorentz, outside counsel\nMarcus Chen, board observer"
};
var BLANK = {
	title: "Untitled page",
	body: "Write what they are allowed to read.",
	names: ""
};
function Desk() {
	const navigate = useNavigate();
	const [error, setError] = (0, import_react.useState)("");
	const [code, setCode] = (0, import_react.useState)("");
	const [codeError, setCodeError] = (0, import_react.useState)("");
	const [making, setMaking] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		dropBrowserRetention();
	}, []);
	async function make(kind) {
		setMaking(kind);
		setError("");
		const seed = kind === "sample" ? SAMPLE : BLANK;
		try {
			const created = await createBrief({ data: {
				...seed,
				lockFirstIp: true,
				shield: true
			} });
			await navigate({
				to: "/b/$briefId",
				params: { briefId: created.id }
			});
		} catch (err) {
			setError(errText(err));
			setMaking(null);
		}
	}
	function onOpen(e) {
		e.preventDefault();
		const id = returnCodeFrom(code);
		if (!id) {
			setCodeError("Paste the return code, or the full return link.");
			return;
		}
		setCodeError("");
		navigate({
			to: "/b/$briefId",
			params: { briefId: id }
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto grid w-full max-w-5xl items-start gap-8 px-5 pb-16 lg:grid-cols-[1.15fr_0.85fr] lg:gap-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Landing, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-2xl border border-line bg-panel p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-2xl text-paper",
								children: "Make a shared document"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-mist",
								children: "You get a return code. That code is the only way back, and the only way to delete the page. This browser does not keep a copy."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-5 flex flex-col gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: primaryClass,
									disabled: making !== null,
									onClick: () => void make("blank"),
									children: making === "blank" ? "Making…" : "Make a shared document"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "min-h-11 text-sm text-seal",
									disabled: making !== null,
									onClick: () => void make("sample"),
									children: making === "sample" ? "Making…" : "Start from a sample"
								})]
							}),
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-sm text-leak",
								children: error
							}) : null
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						onSubmit: onOpen,
						className: "rounded-2xl border border-line bg-panel p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-display text-xl text-paper",
								children: "Open with a return code"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-mist",
								children: "On another phone or browser, paste the code from the document."
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: `${fieldClass} mt-4`,
								placeholder: "Return code",
								value: code,
								onChange: (e) => setCode(e.target.value),
								autoCapitalize: "none",
								autoCorrect: "off",
								spellCheck: false
							}),
							codeError ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-sm text-leak",
								children: codeError
							}) : null,
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: `${primaryClass} mt-3 w-full`,
								children: "Open document"
							})
						]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
var SplitComponent = Desk;
//#endregion
export { SplitComponent as component };
