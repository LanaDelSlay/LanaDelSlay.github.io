import { useEffect, useState } from "react";
import { addPhoto, deletePhoto, getPhoto, type PhotoMeta, type RecipientRow } from "@/lib/holdfast/api";
import { embedInk, identifyInk, inkLabel, lampPixels, type InkHit } from "@/lib/holdfast/ink";
import { errText, fieldClass, ghostClass, primaryClass } from "./holdfast-ui";

async function fileToJpeg(file: File): Promise<string> {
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
  let quality = 0.82;
  let blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
  while (blob && blob.size > 520_000 && quality > 0.52) {
    quality -= 0.1;
    blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", quality));
  }
  if (!blob || blob.size > 700_000) throw new Error("That picture is still too heavy.");
  const buf = new Uint8Array(await blob.arrayBuffer());
  let bin = "";
  for (let i = 0; i < buf.length; i += 8192) {
    bin += String.fromCharCode(...buf.subarray(i, i + 8192));
  }
  return btoa(bin);
}

function paintUrl(data: Uint8ClampedArray, w: number, h: number): string {
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext("2d");
  if (!ctx) return "";
  const image = ctx.createImageData(w, h);
  image.data.set(data);
  ctx.putImageData(image, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.9);
}

async function pixelsFromFile(file: File): Promise<{ data: Uint8ClampedArray; w: number; h: number }> {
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
  const image = ctx.getImageData(0, 0, w, h);
  return { data: image.data, w, h };
}

export function LampPanel({
  briefId,
  photos,
  recipients,
  onChanged,
}: {
  briefId: string;
  photos: PhotoMeta[];
  recipients: RecipientRow[];
  onChanged: () => Promise<unknown>;
}) {
  const [pickedPhoto, setPickedPhoto] = useState("");
  const [pickedReader, setPickedReader] = useState("");
  const [original, setOriginal] = useState("");
  const [sentUrl, setSentUrl] = useState("");
  const [lampUrl, setLampUrl] = useState("");
  const [previewHit, setPreviewHit] = useState<InkHit | null>(null);
  const [busy, setBusy] = useState(false);
  const [lighting, setLighting] = useState(false);
  const [error, setError] = useState("");
  const [leakUrl, setLeakUrl] = useState("");
  const [leakLine, setLeakLine] = useState("");

  const photo = photos.find((p) => p.id === pickedPhoto) ?? photos[0] ?? null;
  const reader = recipients.find((r) => r.id === pickedReader) ?? recipients[0] ?? null;
  const peopleKey = recipients.map((r) => `${r.id}:${r.name}`).join("|");

  useEffect(() => {
    if (!photo) {
      setOriginal("");
      return;
    }
    let stop = false;
    setOriginal("");
    getPhoto({ data: { id: photo.id, briefId } })
      .then((res) => {
        if (!stop) setOriginal(res.data);
      })
      .catch((err: unknown) => {
        if (!stop) setError(errText(err));
      });
    return () => {
      stop = true;
    };
  }, [photo?.id]);

  useEffect(() => {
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
        label: inkLabel(person.name, person.id),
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
  }, [original, reader?.id, reader?.name, peopleKey]);

  async function onFiles(list: FileList | null) {
    const files = list ? [...list] : [];
    if (!files.length) return;
    setBusy(true);
    setError("");
    try {
      let last = "";
      for (const file of files) {
        const data = await fileToJpeg(file);
        const saved = await addPhoto({
          data: { briefId, name: file.name.replace(/\.[^.]+$/, "").slice(0, 80) || "Picture", data },
        });
        last = saved.id;
      }
      await onChanged();
      if (last) setPickedPhoto(last);
    } catch (err) {
      setError(errText(err));
    } finally {
      setBusy(false);
    }
  }

  async function inspect(file: File) {
    setError("");
    setLeakLine("");
    setLeakUrl("");
    try {
      const { data, w, h } = await pixelsFromFile(file);
      const lamp = lampPixels(data, w, h);
      setLeakUrl(paintUrl(lamp, w, h));
      const candidates = recipients.map((person) => ({
        key: person.id,
        label: inkLabel(person.name, person.id),
      }));
      const hit = identifyInk(data, w, h, candidates);
      if (!candidates.length) {
        setLeakLine("Name a reader first. If letters come up, they are the mark.");
      } else if (hit) {
        const person = recipients.find((r) => r.id === hit.key);
        setLeakLine(
          person
            ? `This is ${person.name}’s copy. The mark reads ${hit.label}.`
            : `The mark reads ${hit.label}.`,
        );
      } else {
        setLeakLine(
          "No reader on this page matched. If letters come up, read them. A photo of a screen usually destroys the mark. A saved file or a screenshot of the picture does not.",
        );
      }
    } catch (err) {
      setError(errText(err));
    }
  }

  return (
    <section className="space-y-4">
      <div>
        <h2 className="font-display text-2xl">Pictures</h2>
        <p className="mt-1 max-w-xl text-sm text-mist">
          Each reader’s copy is marked with their name in the blue of the pixels — too slight to see, and not
          the type laid over the page. Paint that out, crop a corner, pass the file on. Drop it on the lamp.
        </p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <label className={`${primaryClass} cursor-pointer`}>
          {busy ? "Adding…" : "Add pictures"}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={busy}
            onChange={(e) => {
              void onFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <p className="text-sm text-mist">{photos.length ? `${photos.length} of 8` : "JPEG or PNG. Up to 8."}</p>
      </div>
      {error ? <p className="text-sm text-leak">{error}</p> : null}

      {photos.length ? (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {photos.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setPickedPhoto(item.id)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-sm ${
                photo?.id === item.id ? "border-seal text-paper" : "border-line text-mist"
              }`}
            >
              {item.name}
            </button>
          ))}
        </div>
      ) : null}

      {photo && reader ? (
        <div className="space-y-3 rounded-2xl border border-line bg-panel p-4">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <label className="block min-w-48 flex-1 text-sm text-mist">
              Preview a reader’s copy
              <select
                className={`${fieldClass} mt-1`}
                value={reader.id}
                onChange={(e) => setPickedReader(e.target.value)}
              >
                {recipients.map((person) => (
                  <option key={person.id} value={person.id}>
                    {person.name}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className={ghostClass}
              onClick={() => {
                void deletePhoto({ data: { id: photo.id, briefId } })
                  .then(() => onChanged())
                  .catch((err: unknown) => setError(errText(err)));
              }}
            >
              Remove picture
            </button>
          </div>
          <p className="text-sm text-mist">
            {lighting
              ? "Holding it to the lamp…"
              : previewHit
                ? `The lamp names this ${recipients.find((r) => r.id === previewHit.key)?.name ?? "reader"}. They won’t see that.`
                : "Left is what they receive. Right is the same file under the lamp."}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            <figure>
              <figcaption className="mb-1 text-xs tracking-wide text-mist uppercase">As sent</figcaption>
              {sentUrl ? (
                <img src={sentUrl} alt="" className="max-h-[28rem] w-full rounded-xl bg-ink object-contain" />
              ) : (
                <div className="h-40 animate-pulse rounded-xl bg-ink" />
              )}
            </figure>
            <figure>
              <figcaption className="mb-1 text-xs tracking-wide text-seal uppercase">Under the lamp</figcaption>
              {lampUrl ? (
                <img src={lampUrl} alt="" className="max-h-[28rem] w-full rounded-xl bg-ink object-contain" />
              ) : (
                <div className="h-40 animate-pulse rounded-xl bg-ink" />
              )}
            </figure>
          </div>
        </div>
      ) : photo ? (
        <p className="text-sm text-mist">Name a reader, then the lamp can show whose copy a picture is.</p>
      ) : null}

      <div
        className="rounded-2xl border border-dashed border-line px-4 py-6 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          const file = e.dataTransfer.files?.[0];
          if (file) void inspect(file);
        }}
      >
        <p className="text-paper">Someone hid the name? Drop the picture here.</p>
        <p className="mx-auto mt-1 max-w-md text-sm text-mist">
          The lamp reads the copy. It does not need the link. A camera pointed at the screen is a different problem.
        </p>
        <label className={`${ghostClass} mx-auto mt-4 cursor-pointer`}>
          Choose a leaked picture
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void inspect(file);
              e.target.value = "";
            }}
          />
        </label>
        {leakLine ? <p className="mx-auto mt-4 max-w-md text-sm text-paper">{leakLine}</p> : null}
        {leakUrl ? (
          <img src={leakUrl} alt="" className="mx-auto mt-3 max-h-[28rem] w-full rounded-xl object-contain" />
        ) : null}
      </div>
    </section>
  );
}
