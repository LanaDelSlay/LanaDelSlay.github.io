import { C as require_jsx_runtime, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { t as legalPage } from "./legal-copy-C0JW_1p0.mjs";
import { r as Route$2 } from "./router-CYQTAazL.mjs";
import { t as MissingLegal } from "./legal._page-CNdDyr_E.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/legal._page-BaiDyssN.js
var import_jsx_runtime = require_jsx_runtime();
function LegalArticle() {
	const { page: slug } = Route$2.useParams();
	const page = legalPage(slug);
	if (!page) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MissingLegal, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-mist",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/legal",
				className: "underline-offset-2 hover:underline",
				children: "Legal"
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "mt-3 text-4xl text-paper",
			children: page.title
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mt-8 space-y-8",
			children: page.sections.map((section) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-2xl text-paper",
				children: section.heading
			}), section.paragraphs.map((paragraph) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-3 text-base text-pretty text-mist",
				children: paragraph
			}, paragraph))] }, section.heading))
		})
	] });
}
//#endregion
export { LegalArticle as component };
