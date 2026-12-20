"use client";
/* eslint-disable @next/next/no-img-element -- previews are local blob: URLs and our own /api/files route */

import { ImagePlus, Star, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/utils/cn";

const ACCEPT = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 2 * 1024 * 1024;

/*
 * Product photos: keeps existing ones (hidden "keepImage" inputs) and new
 * files (written into a real <input type=file name="images"> through
 * DataTransfer, so the normal form submit carries them). The browser check
 * here is only for fast feedback; the server checks every file again.
 */
export function ImagePicker({
  existing,
  max,
  error,
}: {
  existing: { id: string; fileId: string }[];
  max: number;
  error?: string;
}) {
  const t = useTranslations("ProductForm");
  const tv = useTranslations("Validation");
  const [kept, setKept] = useState(existing);
  const [files, setFiles] = useState<File[]>([]);
  const [localError, setLocalError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const previews = useMemo(() => files.map((f) => URL.createObjectURL(f)), [files]);
  useEffect(() => () => previews.forEach((u) => URL.revokeObjectURL(u)), [previews]);

  // Mirror the chosen files into the real file input.
  useEffect(() => {
    if (!input.current) return;
    const dt = new DataTransfer();
    files.forEach((f) => dt.items.add(f));
    input.current.files = dt.files;
  }, [files]);

  const room = max - kept.length - files.length;
  const add = (list: FileList | null) => {
    if (!list) return;
    setLocalError(null);
    const next: File[] = [];
    for (const f of Array.from(list)) {
      if (!ACCEPT.includes(f.type)) setLocalError(tv("fileType"));
      else if (f.size > MAX_BYTES) setLocalError(tv("fileTooLarge"));
      else next.push(f);
    }
    if (next.length > room) setLocalError(tv("tooManyImages"));
    setFiles((cur) => [...cur, ...next.slice(0, Math.max(room, 0))]);
  };

  const tiles = [
    ...kept.map((img) => ({ key: img.id, src: `/api/files/${img.fileId}`, remove: () => setKept((k) => k.filter((x) => x.id !== img.id)) })),
    ...files.map((f, i) => ({ key: `new-${i}-${f.name}`, src: previews[i], remove: () => setFiles((cur) => cur.filter((_, j) => j !== i)) })),
  ];
  const message = localError ?? error;

  return (
    <div>
      {kept.map((img) => (
        <input key={img.id} type="hidden" name="keepImage" value={img.id} />
      ))}
      <input ref={input} id="images" type="file" name="images" multiple accept={ACCEPT.join(",")} className="sr-only" tabIndex={-1} aria-hidden onChange={() => undefined} />

      <ul className="grid grid-cols-2 gap-2">
        {tiles.map((tile, i) => (
          <li key={tile.key} className={cn("group relative overflow-hidden rounded-xl border border-line bg-surface-2", i === 0 && "col-span-2")}>
            <img src={tile.src} alt="" className={cn("w-full object-cover", i === 0 ? "aspect-[4/3]" : "aspect-square")} />
            {i === 0 && (
              <span className="absolute left-2 top-2 inline-flex items-center gap-1 rounded-md bg-surface/90 px-1.5 py-0.5 text-[11px] font-medium text-bark-800">
                <Star className="size-3 fill-sun-400 text-sun-500" aria-hidden /> {t("cover")}
              </span>
            )}
            <button
              type="button"
              onClick={tile.remove}
              className="absolute right-2 top-2 grid size-7 place-items-center rounded-full bg-bark-900/70 text-white hover:bg-bark-900"
              aria-label={t("removeImage", { n: i + 1 })}
            >
              <X className="size-4" aria-hidden />
            </button>
          </li>
        ))}
        {room > 0 && (
          <li className={cn(tiles.length === 0 && "col-span-2")}>
            <label
              className={cn(
                "flex cursor-pointer flex-col items-center justify-center gap-1.5 rounded-xl border-2 border-dashed border-line-strong bg-surface text-center text-muted transition-colors hover:border-sage-500 hover:bg-sage-50/50 focus-within:ring-2 focus-within:ring-sun-400/70",
                tiles.length === 0 ? "aspect-[4/3]" : "aspect-square",
              )}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                add(e.dataTransfer.files);
              }}
            >
              <ImagePlus className="size-6 text-sage-600" aria-hidden />
              <span className="px-2 text-[13px] font-medium text-ink">{tiles.length === 0 ? t("addPhotos") : t("addMore")}</span>
              <span className="px-2 text-[11px]">{t("photoRules", { max })}</span>
              <input
                type="file"
                multiple
                accept={ACCEPT.join(",")}
                className="sr-only"
                aria-describedby={message ? "images-error" : undefined}
                onChange={(e) => {
                  add(e.currentTarget.files);
                  e.currentTarget.value = "";
                }}
              />
            </label>
          </li>
        )}
      </ul>
      {message && (
        <p id="images-error" role="alert" className="mt-2 text-[13px] text-error">
          {message}
        </p>
      )}
    </div>
  );
}

/** Single logo with preview; a hidden "removeLogo" flag clears the stored one. */
export function LogoPicker({ fileId, initials, error }: { fileId: string | null; initials: string; error?: string }) {
  const t = useTranslations("SupplierEdit");
  const tv = useTranslations("Validation");
  const [current, setCurrent] = useState(fileId);
  const [preview, setPreview] = useState<string | null>(null);
  const [localError, setLocalError] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const src = preview ?? (current ? `/api/files/${current}` : null);
  const message = localError ?? error;
  return (
    <div className="flex items-center gap-4">
      <div className="grid size-20 shrink-0 place-items-center overflow-hidden rounded-2xl border border-line bg-sage-100 text-xl font-semibold text-sage-800">
        {src ? <img src={src} alt="" className="size-full object-cover" /> : initials}
      </div>
      <div className="space-y-1.5">
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex h-8 cursor-pointer items-center rounded-[10px] border border-line-strong bg-surface px-3 text-[13px] font-semibold hover:bg-surface-2 focus-within:ring-2 focus-within:ring-sun-400/70">
            {src ? t("changeLogo") : t("uploadLogo")}
            <input
              ref={input}
              type="file"
              name="logo"
              accept={ACCEPT.join(",")}
              className="sr-only"
              aria-describedby={message ? "logo-error" : "logo-hint"}
              onChange={(e) => {
                const f = e.currentTarget.files?.[0];
                setLocalError(null);
                if (!f) return;
                if (!ACCEPT.includes(f.type)) setLocalError(tv("fileType"));
                else if (f.size > MAX_BYTES) setLocalError(tv("fileTooLarge"));
                else return setPreview(URL.createObjectURL(f));
                e.currentTarget.value = "";
              }}
            />
          </label>
          {src && (
            <button
              type="button"
              className="h-8 rounded-[10px] px-3 text-[13px] font-semibold text-muted hover:bg-surface-2 hover:text-ink"
              onClick={() => {
                setPreview(null);
                setCurrent(null);
                if (input.current) input.current.value = "";
              }}
            >
              {t("removeLogo")}
            </button>
          )}
        </div>
        {fileId && !current && !preview && <input type="hidden" name="removeLogo" value="1" />}
        {message ? (
          <p id="logo-error" role="alert" className="text-[13px] text-error">
            {message}
          </p>
        ) : (
          <p id="logo-hint" className="text-[13px] text-muted">
            {t("logoHint")}
          </p>
        )}
      </div>
    </div>
  );
}
