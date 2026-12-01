import { o as __toESM } from "../_runtime.mjs";
import { C as require_jsx_runtime, S as useRouter, X as require_react, x as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { i as lampPixels, n as identifyInk, r as inkLabel, t as embedInk } from "./ink-CHhvdSc-.mjs";
import { i as Route$4 } from "./router-CYQTAazL.mjs";
import { a as getBrief, c as markFlagsSeen, i as deletePhoto, m as updateBrief, o as getPhoto, p as setRecipient, r as deleteBrief, s as importRecipients, t as addPhoto } from "./api-BKarCvca.mjs";
import { a as fieldClass, c as primaryClass, i as errText, l as when, n as SiteFooter, o as ghostClass, r as Toggle, s as kindLabel, t as Header } from "./holdfast-ui-BUWVSgzr.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/b._briefId-Cp8L5Kn_.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
async function fileToJpeg(file) {
	if (!file.type.startsWith("image/")) throw new Error("Choose a picture.");
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, 1280 / Math.max(bitmap.width, bitmap.height));
	const w = Math.max(1, Math.round(bitmap.width * scale));
	const h = Math.max(1, Math.round(bitmap.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Couldn’t read that picture.");
	ctx.drawImage(bitmap, 0, 0, w, h);
	bitmap.close();
	let quality = .82;
	let blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
	while (blob && blob.size > 52e4 && quality > .52) {
		quality -= .1;
		blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
	}
	if (!blob || blob.size > 7e5) throw new Error("That picture is still too heavy.");
	const buf = new Uint8Array(await blob.arrayBuffer());
	let bin = "";
	for (let i = 0; i < buf.length; i += 8192) bin += String.fromCharCode(...buf.subarray(i, i + 8192));
	return btoa(bin);
}
function paintUrl(data, w, h) {
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d");
	if (!ctx) return "";
	const image = ctx.createImageData(w, h);
	image.data.set(data);
	ctx.putImageData(image, 0, 0);
	return canvas.toDataURL("image/jpeg", .9);
}
async function pixelsFromFile(file) {
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, 1800 / Math.max(bitmap.width, bitmap.height));
	const w = Math.max(1, Math.round(bitmap.width * scale));
	const h = Math.max(1, Math.round(bitmap.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = w;
	canvas.height = h;
	const ctx = canvas.getContext("2d", { willReadFrequently: true });
	if (!ctx) throw new Error("Couldn’t read that picture.");
	ctx.drawImage(bitmap, 0, 0, w, h);
	bitmap.close();
	return {
		data: ctx.getImageData(0, 0, w, h).data,
		w,
		h
	};
}
function LampPanel({ briefId, photos, recipients, onChanged }) {
	const [pickedPhoto, setPickedPhoto] = (0, import_react.useState)("");
	const [pickedReader, setPickedReader] = (0, import_react.useState)("");
	const [original, setOriginal] = (0, import_react.useState)("");
	const [sentUrl, setSentUrl] = (0, import_react.useState)("");
	const [lampUrl, setLampUrl] = (0, import_react.useState)("");
	const [previewHit, setPreviewHit] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [lighting, setLighting] = (0, import_react.useState)(false);
	const [error, setError] = (0, import_react.useState)("");
	const [leakUrl, setLeakUrl] = (0, import_react.useState)("");
	const [leakLine, setLeakLine] = (0, import_react.useState)("");
	const photo = photos.find((p) => p.id === pickedPhoto) ?? photos[0] ?? null;
	const reader = recipients.find((r) => r.id === pickedReader) ?? recipients[0] ?? null;
	const peopleKey = recipients.map((r) => `${r.id}:${r.name}`).join("|");
	(0, import_react.useEffect)(() => {
		if (!photo) {
			setOriginal("");
			return;
		}
		let stop = false;
		setOriginal("");
		getPhoto({ data: {
			id: photo.id,
			briefId
		} }).then((res) => {
			if (!stop) setOriginal(res.data);
		}).catch((err) => {
			if (!stop) setError(errText(err));
		});
		return () => {
			stop = true;
		};
	}, [photo?.id]);
	(0, import_react.useEffect)(() => {
		if (!original || !reader) {
			setSentUrl("");
			setLampUrl("");
			setPreviewHit(null);
			return;
		}
		let stop = false;
		setLighting(true);
		setSentUrl("");
		setLampUrl("");
		setPreviewHit(null);
		const img = new Image();
		img.onload = () => {
			if (stop) return;
			const canvas = document.createElement("canvas");
			canvas.width = img.naturalWidth;
			canvas.height = img.naturalHeight;
			const ctx = canvas.getContext("2d", { willReadFrequently: true });
			if (!ctx) return;
			ctx.drawImage(img, 0, 0);
			const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
			const copy = new Uint8ClampedArray(image.data);
			const label = inkLabel(reader.name, reader.id);
			embedInk(copy, canvas.width, canvas.height, label);
			const candidates = recipients.map((person) => ({
				key: person.id,
				label: inkLabel(person.name, person.id)
			}));
			setSentUrl(paintUrl(copy, canvas.width, canvas.height));
			setLampUrl(paintUrl(lampPixels(copy, canvas.width, canvas.height), canvas.width, canvas.height));
			setPreviewHit(identifyInk(copy, canvas.width, canvas.height, candidates));
			setLighting(false);
		};
		img.onerror = () => {
			if (!stop) setLighting(false);
		};
		img.src = `data:image/jpeg;base64,${original}`;
		return () => {
			stop = true;
		};
	}, [
		original,
		reader?.id,
		reader?.name,
		peopleKey
	]);
	async function onFiles(list) {
		const files = list ? [...list] : [];
		if (!files.length) return;
		setBusy(true);
		setError("");
		try {
			let last = "";
			for (const file of files) {
				const data = await fileToJpeg(file);
				last = (await addPhoto({ data: {
					briefId,
					name: file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "Picture",
					data
				} })).id;
			}
			await onChanged();
			if (last) setPickedPhoto(last);
		} catch (err) {
			setError(errText(err));
		} finally {
			setBusy(false);
		}
	}
	async function inspect(file) {
		setError("");
		setLeakLine("");
		setLeakUrl("");
		try {
			const { data, w, h } = await pixelsFromFile(file);
			const lamp = lampPixels(data, w, h);
			setLeakUrl(paintUrl(lamp, w, h));
			const candidates = recipients.map((person) => ({
				key: person.id,
				label: inkLabel(person.name, person.id)
			}));
			const hit = identifyInk(data, w, h, candidates);
			if (!candidates.length) setLeakLine("Name a reader first. If letters come up, they are the mark.");
			else if (hit) {
				const person = recipients.find((r) => r.id === hit.key);
				setLeakLine(person ? `This is ${person.name}’s copy. The mark reads ${hit.label}.` : `The mark reads ${hit.label}.`);
			} else setLeakLine("No reader on this page matched. If letters come up, read them. A photo of a screen usually destroys the mark. A saved file or a screenshot of the picture does not.");
		} catch (err) {
			setError(errText(err));
		}
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "font-display text-2xl",
				children: "Pictures"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 max-w-xl text-sm text-mist",
				children: "Each reader’s copy is marked with their name in the blue of the pixels — too slight to see, and not the type laid over the page. Paint that out, crop a corner, pass the file on. Drop it on the lamp."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: `${primaryClass} cursor-pointer`,
					children: [busy ? "Adding…" : "Add pictures", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						type: "file",
						accept: "image/*",
						multiple: true,
						className: "sr-only",
						disabled: busy,
						onChange: (e) => {
							onFiles(e.target.files);
							e.target.value = "";
						}
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-mist",
					children: photos.length ? `${photos.length} of 8` : "JPEG or PNG. Up to 8."
				})]
			}),
			error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-leak",
				children: error
			}) : null,
			photos.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto pb-1",
				children: photos.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					onClick: () => setPickedPhoto(item.id),
					className: `shrink-0 rounded-full border px-3 py-1.5 text-sm ${photo?.id === item.id ? "border-seal text-paper" : "border-line text-mist"}`,
					children: item.name
				}, item.id))
			}) : null,
			photo && reader ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-3 rounded-2xl border border-line bg-panel p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-end justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block min-w-48 flex-1 text-sm text-mist",
							children: ["Preview a reader’s copy", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: `${fieldClass} mt-1`,
								value: reader.id,
								onChange: (e) => setPickedReader(e.target.value),
								children: recipients.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: person.id,
									children: person.name
								}, person.id))
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: ghostClass,
							onClick: () => {
								deletePhoto({ data: {
									id: photo.id,
									briefId
								} }).then(() => onChanged()).catch((err) => setError(errText(err)));
							},
							children: "Remove picture"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-mist",
						children: lighting ? "Holding it to the lamp…" : previewHit ? `The lamp names this ${recipients.find((r) => r.id === previewHit.key)?.name ?? "reader"}. They won’t see that.` : "Left is what they receive. Right is the same file under the lamp."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "grid gap-3 sm:grid-cols-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
							className: "mb-1 text-xs tracking-wide text-mist uppercase",
							children: "As sent"
						}), sentUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: sentUrl,
							alt: "",
							className: "max-h-[28rem] w-full rounded-xl bg-ink object-contain"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-xl bg-ink" })] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("figure", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("figcaption", {
							className: "mb-1 text-xs tracking-wide text-seal uppercase",
							children: "Under the lamp"
						}), lampUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: lampUrl,
							alt: "",
							className: "max-h-[28rem] w-full rounded-xl bg-ink object-contain"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-xl bg-ink" })] })]
					})
				]
			}) : photo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-mist",
				children: "Name a reader, then the lamp can show whose copy a picture is."
			}) : null,
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-2xl border border-dashed border-line px-4 py-6 text-center",
				onDragOver: (e) => e.preventDefault(),
				onDrop: (e) => {
					e.preventDefault();
					const file = e.dataTransfer.files?.[0];
					if (file) inspect(file);
				},
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-paper",
						children: "Someone hid the name? Drop the picture here."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-1 max-w-md text-sm text-mist",
						children: "The lamp reads the copy. It does not need the link. A camera pointed at the screen is a different problem."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: `${ghostClass} mx-auto mt-4 cursor-pointer`,
						children: ["Choose a leaked picture", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "file",
							accept: "image/*",
							className: "sr-only",
							onChange: (e) => {
								const file = e.target.files?.[0];
								if (file) inspect(file);
								e.target.value = "";
							}
						})]
					}),
					leakLine ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-4 max-w-md text-sm text-paper",
						children: leakLine
					}) : null,
					leakUrl ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: leakUrl,
						alt: "",
						className: "mx-auto mt-3 max-h-[28rem] w-full rounded-xl object-contain"
					}) : null
				]
			})
		]
	});
}
var OUTCOME = {
	first_bind: "Sealed",
	allowed: "Opened",
	blocked: "Refused",
	revoked: "Revoked"
};
function BriefScreen({ briefId }) {
	const navigate = useNavigate();
	const router = useRouter();
	const [detail, setDetail] = (0, import_react.useState)(null);
	const [title, setTitle] = (0, import_react.useState)("");
	const [body, setBody] = (0, import_react.useState)("");
	const [lock, setLock] = (0, import_react.useState)(true);
	const [shield, setShield] = (0, import_react.useState)(true);
	const [names, setNames] = (0, import_react.useState)("");
	const [error, setError] = (0, import_react.useState)("");
	const [notice, setNotice] = (0, import_react.useState)("");
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [confirmDelete, setConfirmDelete] = (0, import_react.useState)(false);
	const [copied, setCopied] = (0, import_react.useState)("");
	const [here, setHere] = (0, import_react.useState)("");
	const [canShare, setCanShare] = (0, import_react.useState)(false);
	function apply(next, overwrite) {
		setDetail(next);
		if (overwrite) {
			setTitle(next.brief.title);
			setBody(next.brief.body);
			setLock(next.brief.lockFirstIp);
			setShield(next.brief.shield);
		}
	}
	async function reload(overwrite) {
		const next = await getBrief({ data: briefId });
		apply(next, overwrite);
		setError("");
		return next;
	}
	(0, import_react.useEffect)(() => {
		let stop = false;
		const tick = (overwrite) => {
			getBrief({ data: briefId }).then((next) => {
				if (!stop) apply(next, overwrite);
			}).catch((err) => {
				if (!stop) setError(errText(err));
			});
		};
		tick(true);
		const timer = setInterval(() => tick(false), 15e3);
		return () => {
			stop = true;
			clearInterval(timer);
		};
	}, [briefId]);
	(0, import_react.useEffect)(() => {
		setHere(window.location.href);
		setCanShare(typeof navigator.share === "function");
	}, []);
	function pageUrl() {
		const loc = router.buildLocation({
			to: "/b/$briefId",
			params: { briefId }
		});
		if (!here) return loc.href;
		return new URL(loc.href, here).toString();
	}
	function linkFor(token) {
		const loc = router.buildLocation({
			to: "/v/$token",
			params: { token }
		});
		if (!here) return loc.href;
		return new URL(loc.href, here).toString();
	}
	async function copyText(value, id) {
		try {
			await navigator.clipboard.writeText(value);
			setCopied(id);
		} catch {
			setError("Couldn’t copy. The link is shown on the card.");
		}
	}
	async function shareLink(person) {
		const url = linkFor(person.token);
		if (canShare) try {
			await navigator.share({
				title: title || "The Lo",
				text: `One-time page for ${person.name}. Only the first device that opens this can read it.`,
				url
			});
			return;
		} catch (err) {
			if (err instanceof DOMException && err.name === "AbortError") return;
		}
		await copyText(url, person.id);
	}
	async function save(next) {
		setSaving(true);
		setNotice("");
		try {
			await updateBrief({ data: {
				id: briefId,
				title: next.title,
				body: next.body,
				lockFirstIp: next.lock,
				shield: next.shield
			} });
			await reload(true);
			setNotice("Saved.");
		} catch (err) {
			setError(errText(err));
		} finally {
			setSaving(false);
		}
	}
	async function onImport(e) {
		e.preventDefault();
		setNotice("");
		try {
			const res = await importRecipients({ data: {
				briefId,
				names
			} });
			setNames("");
			await reload(false);
			setNotice(res.imported ? `Added ${res.imported}.` : "Those names are already on this page.");
		} catch (err) {
			setError(errText(err));
		}
	}
	if (error && !detail) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
			className: "mx-auto max-w-3xl px-5 py-10",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-leak",
				children: error
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
				to: "/",
				className: "mt-4 inline-block text-sm text-seal",
				children: "Back to the desk"
			})]
		})]
	});
	if (!detail) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
			className: "mx-auto max-w-3xl px-5 py-10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-mist",
				children: "Opening this page…"
			})
		})]
	});
	const unread = detail.flags.filter((f) => !f.seen).length;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, { alertCount: unread }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
				className: "mx-auto w-full max-w-3xl space-y-8 px-5 pb-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/",
							className: "text-sm text-mist",
							children: "← Desk"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "mt-3 font-display text-4xl text-paper",
							children: detail.brief.title
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							className: "mt-4 rounded-2xl border border-seal bg-panel p-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs tracking-widest text-seal uppercase",
									children: "Return code"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 font-mono text-sm break-all text-paper",
									children: briefId
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-sm text-mist",
									children: "No account. This code is how you come back. Anyone with it can see who opened the page, so don’t send it with a reader link."
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: `${ghostClass} mt-3`,
									onClick: () => void copyText(pageUrl() || briefId, "return"),
									children: copied === "return" ? "Copied" : "Copy return link"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-sm text-mist tabular-nums",
							children: ["Updated ", when(detail.brief.updatedAt)]
						})
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
						className: "space-y-3",
						onSubmit: (e) => {
							e.preventDefault();
							save({
								title,
								body,
								lock,
								shield
							});
						},
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: fieldClass,
								value: title,
								onChange: (e) => setTitle(e.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: `${fieldClass} min-h-48 resize-y`,
								value: body,
								onChange: (e) => setBody(e.target.value),
								required: true
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
								on: lock,
								label: "Seal to the first IP",
								hint: "On: each link is one-time. Only the first address that opens it can read it. A different address is refused, and this document is flagged with the name, the page, and both IPs.",
								onChange: (v) => {
									setLock(v);
									save({
										title,
										body,
										lock: v,
										shield
									});
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toggle, {
								on: shield,
								label: "Capture shield",
								hint: "Blanks on screenshot shortcuts, print, and when the phone or window is hidden. Stamps the reader’s name and IP across the page. A camera pointed at the screen cannot be blocked.",
								onChange: (v) => {
									setShield(v);
									save({
										title,
										body,
										lock,
										shield: v
									});
								}
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "submit",
									className: primaryClass,
									disabled: saving,
									children: saving ? "Saving…" : "Save page"
								}), confirmDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: "inline-flex min-h-11 items-center rounded-xl bg-leak px-4 text-paper",
									onClick: () => {
										deleteBrief({ data: briefId }).then(() => navigate({ to: "/" })).catch((err) => setError(errText(err)));
									},
									children: "Delete this page for good"
								}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									className: ghostClass,
									onClick: () => setConfirmDelete(true),
									children: "Delete"
								})]
							}),
							confirmDelete ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-mist",
								children: "This removes the note, the reader links, the photos, and the open log from the server. Nothing is kept."
							}) : null,
							notice ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-mist",
								children: notice
							}) : null,
							error ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-leak",
								children: error
							}) : null
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-2xl",
							children: "Named readers"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-mist",
							children: "One link each. It seals to the first device that opens it. Name people here before you share — a phone share sheet can include Instagram, but Instagram does not send the chosen name back."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: (e) => void onImport(e),
							className: "mt-4 space-y-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: `${fieldClass} min-h-24 resize-y`,
								placeholder: "One name per line\nPriya Shah, finance",
								value: names,
								onChange: (e) => setNames(e.target.value)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								type: "submit",
								className: primaryClass,
								children: "Import names"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-4 space-y-3",
							children: detail.recipients.map((person) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-2xl border border-line bg-panel p-4",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap items-baseline justify-between gap-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
											className: "text-lg text-paper",
											children: person.name
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
											className: "text-xs text-mist tabular-nums",
											children: [person.openCount, " opens"]
										})]
									}),
									person.note ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-sm text-mist",
										children: person.note
									}) : null,
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 text-sm text-paper tabular-nums break-all",
										children: person.revoked ? "Link revoked" : person.boundIp ? `Sealed to ${person.boundIp}${person.boundAt ? ` · ${when(person.boundAt)}` : ""}` : "Not opened yet"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-mist break-all",
										children: linkFor(person.token)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "mt-3 flex flex-wrap gap-2",
										children: [
											canShare ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: primaryClass,
												onClick: () => void shareLink(person),
												children: "Share"
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: ghostClass,
												onClick: () => void copyText(linkFor(person.token), person.id),
												children: copied === person.id ? "Copied" : "Copy link"
											}),
											person.boundIp ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: ghostClass,
												onClick: () => {
													setRecipient({ data: {
														id: person.id,
														briefId,
														action: "release"
													} }).then(() => reload(false));
												},
												children: "Release seal"
											}) : null,
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: ghostClass,
												onClick: () => {
													setRecipient({ data: {
														id: person.id,
														briefId,
														action: person.revoked ? "restore" : "revoke"
													} }).then(() => reload(false));
												},
												children: person.revoked ? "Restore link" : "Revoke"
											})
										]
									})
								]
							}, person.id))
						}),
						!detail.recipients.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 text-sm text-mist",
							children: "No one is named yet. Paste a list above."
						}) : null
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LampPanel, {
						briefId,
						photos: detail.photos,
						recipients: detail.recipients,
						onChanged: () => reload(false)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-2xl",
							children: "What this document recorded"
						}), unread > 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							className: "text-sm text-seal",
							onClick: () => {
								markFlagsSeen({ data: briefId }).then(() => reload(false));
							},
							children: "Mark read"
						}) : null]
					}), !detail.flags.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm text-mist",
						children: "No flags on this page."
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mt-3 space-y-3",
						children: detail.flags.map((flag) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: `rounded-2xl border p-3 ${flag.seen ? "border-line" : "border-leak"}`,
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs tracking-wide text-seal uppercase",
									children: kindLabel(flag.kind)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-1 text-sm",
									children: flag.summary
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mt-2 text-xs text-mist tabular-nums",
									children: when(flag.createdAt)
								})
							]
						}, flag.id))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-2xl",
							children: "Open log"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-mist",
							children: "Every open is kept: the first one and any later try that was refused. The address, the browser, the language, and the screen. A page cannot read an email cookie from Gmail or any other site."
						}),
						!detail.opens.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-2 text-sm text-mist",
							children: "No one has opened a link yet."
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "mt-3 space-y-2",
							children: detail.opens.map((open) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "rounded-xl border border-line px-3 py-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-paper",
										children: [
											OUTCOME[open.outcome] ?? open.outcome,
											" · ",
											open.recipientName
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "mt-1 text-mist tabular-nums break-all",
										children: [
											open.ip || "no address",
											" · ",
											when(open.createdAt),
											open.identifiedName ? ` · matches ${open.identifiedName}` : ""
										]
									}),
									open.clientInfo ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 whitespace-pre-line text-mist",
										children: open.clientInfo
									}) : open.userAgent ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-mist break-all",
										children: open.userAgent
									}) : null
								]
							}, open.id))
						})
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SiteFooter, {})
		]
	});
}
function BriefPage() {
	const { briefId } = Route$4.useParams();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BriefScreen, { briefId });
}
//#endregion
export { BriefPage as component };
