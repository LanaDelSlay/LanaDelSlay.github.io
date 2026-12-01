import { C as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as legalPages } from "./legal-copy-C0JW_1p0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/legal._page-CNdDyr_E.js
var import_jsx_runtime = require_jsx_runtime();
function MissingLegal() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
		className: "text-4xl text-paper",
		children: "Not a legal page"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
		className: "mt-6 space-y-3",
		children: legalPages.map((page) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/legal/$page",
			params: { page: page.slug },
			className: "text-paper underline-offset-2 hover:underline",
			children: page.title
		}) }, page.slug))
	})] });
}
//#endregion
export { MissingLegal as t };
