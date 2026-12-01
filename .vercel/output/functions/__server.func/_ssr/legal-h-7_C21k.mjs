import { C as require_jsx_runtime, h as Outlet } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as SiteFooter, t as Header } from "./holdfast-ui-BUWVSgzr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/legal-h-7_C21k.js
var import_jsx_runtime = require_jsx_runtime();
function LegalLayout() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "mx-auto w-full max-w-3xl px-5 pb-10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
//#endregion
export { LegalLayout as component };
