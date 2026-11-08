import { ArrowLeft, ArrowRight, ImageOff, ImagePlus, LoaderCircle, Star, Trash2 } from "lucide-react";
import Image from "next/image";
import { useMemo, useState, type DragEvent } from "react";
import { toast } from "sonner";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { FileUpload, FileUploadDropzone, FileUploadTrigger } from "@/components/ui/file-upload";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { EditorSection, FIELD_INPUT_CLASS } from "@/components/product-editor/field";
import type { IProductMedia, IProductOption, IVariant } from "@/interface";
import {
  decodeMediaLink,
  describeMediaLink,
  encodeMediaLink,
  mediaLinkOf,
  mediaLinkPayload,
  moveItem,
  PRODUCT_EDITOR_LIMITS,
  sortMedia,
  validateProductPhotos,
  type IMediaLinkPayload,
  type IPendingPhoto,
} from "@/lib";

export interface MediaGalleryProps {
  media: IProductMedia[];
  options: IProductOption[];
  variants: Pick<IVariant, "id" | "label">[];
  pending: IPendingPhoto[];
  isUploading: boolean;
  isMutating: boolean;
  onDismissPending: (mediaId: string) => Promise<void>;
  onUpload: (files: File[]) => Promise<void>;
  onUpdate: (mediaId: string, data: IMediaLinkPayload & { alt?: string | null; is_primary?: boolean }) => Promise<void>;
  onReorder: (ids: string[]) => Promise<void>;
  onDelete: (mediaId: string) => Promise<void>;
}

interface TileProps {
  item: IProductMedia;
  index: number;
  count: number;
  options: IProductOption[];
  variants: Pick<IVariant, "id" | "label">[];
  disabled: boolean;
  dragging: boolean;
  onMove: (from: number, to: number) => void;
  onDragStart: (id: string) => void;
  onDropOn: (id: string) => void;
  onDragEnd: () => void;
  onUpdate: MediaGalleryProps["onUpdate"];
  onAskDelete: (item: IProductMedia) => void;
}

const ACCEPT = PRODUCT_EDITOR_LIMITS.PHOTO_TYPES.join(",");
const NO_FILES: File[] = [];

function Tile({ item, index, count, options, variants, disabled, dragging, onMove, onDragStart, onDropOn, onDragEnd, onUpdate, onAskDelete }: TileProps) {
  const [broken, setBroken] = useState(false);
  const [alt, setAlt] = useState(item.alt ?? "");
  const [savedAlt, setSavedAlt] = useState(item.alt ?? "");
  const link = mediaLinkOf(item);
  const isProcessing = item.status === "processing";
  const isFailed = item.status === "failed";
  const showsFor = describeMediaLink(link, variants);

  const saveAlt = () => {
    if (alt === savedAlt) return;
    setSavedAlt(alt);
    onUpdate(item.id, { ...mediaLinkPayload(link), alt: alt.trim() || null }).catch(() => setAlt(savedAlt));
  };

  const choices = [
    { value: "all", label: "All variants" },
    ...options.flatMap((option) =>
      option.values.map((value) => ({ value: encodeMediaLink({ kind: "option", name: option.name, value }), label: `${option.name}: ${value}` })),
    ),
    ...(variants.length > 1 ? variants.map((variant) => ({ value: encodeMediaLink({ kind: "variant", id: variant.id }), label: `Only ${variant.label}` })) : []),
  ];

  return (
    <li
      draggable={!disabled && !isProcessing}
      onDragStart={(event: DragEvent<HTMLLIElement>) => {
        event.dataTransfer.effectAllowed = "move";
        onDragStart(item.id);
      }}
      onDragOver={(event) => event.preventDefault()}
      onDrop={(event) => {
        event.preventDefault();
        onDropOn(item.id);
      }}
      onDragEnd={onDragEnd}
      className={`flex flex-col gap-3 rounded-2xl bg-card p-2.5 ring-1 ring-border transition-[opacity,transform] duration-150 ease-out ${dragging ? "scale-[0.98] opacity-50" : ""}`}
    >
      <div className="relative aspect-square overflow-hidden rounded-xl bg-(--lp-raise,var(--bg-2))">
        {isProcessing ? (
          <div className="flex size-full animate-pulse flex-col items-center justify-center gap-2 text-sm font-medium text-stone dark:text-muted-foreground">
            <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
            <span>Processing</span>
          </div>
        ) : isFailed || broken || !item.medium_url ? (
          <div className="flex size-full flex-col items-center justify-center gap-2 px-2 text-center text-xs font-medium text-stone dark:text-muted-foreground">
            <ImageOff className="size-5" aria-hidden="true" />
            <span>{isFailed ? "This photo could not be processed. Remove it and try again." : "Photo unavailable"}</span>
          </div>
        ) : (
          <>
            <ImageOff className="absolute top-1/2 left-1/2 size-5 -translate-x-1/2 -translate-y-1/2 text-stone dark:text-muted-foreground" aria-hidden="true" />
            <Image
            src={item.medium_url}
            alt={item.alt || "Product photo"}
            fill
            sizes="(min-width: 1024px) 220px, (min-width: 640px) 30vw, 45vw"
            unoptimized
            className="object-cover"
            draggable={false}
            onError={() => setBroken(true)}
            />
          </>
        )}
        {item.is_primary ? (
          <Badge variant="forest" className="absolute top-2 left-2">
            <Star className="size-3" aria-hidden="true" />
            Cover
          </Badge>
        ) : null}
      </div>

      <div className="flex items-center justify-between gap-1">
        <div className="flex items-center gap-1">
          <Button type="button" variant="outline" size="icon" disabled={disabled || index === 0} onClick={() => onMove(index, index - 1)} aria-label={`Move photo ${index + 1} earlier`}>
            <ArrowLeft className="size-4" aria-hidden="true" />
          </Button>
          <Button type="button" variant="outline" size="icon" disabled={disabled || index === count - 1} onClick={() => onMove(index, index + 1)} aria-label={`Move photo ${index + 1} later`}>
            <ArrowRight className="size-4" aria-hidden="true" />
          </Button>
        </div>
        <Button type="button" variant="ghost" size="icon" disabled={disabled} onClick={() => onAskDelete(item)} aria-label={`Delete photo ${index + 1}`}>
          <Trash2 className="size-4" aria-hidden="true" />
        </Button>
      </div>

      {!item.is_primary && link.kind === "all" && item.status === "ready" ? (
        <Button type="button" variant="outline" disabled={disabled} onClick={() => void onUpdate(item.id, { ...mediaLinkPayload(link), is_primary: true }).catch(() => undefined)}>
          <Star className="size-4" aria-hidden="true" />
          <span>Set as cover</span>
        </Button>
      ) : null}

      <Input
        value={alt}
        className={FIELD_INPUT_CLASS}
        placeholder="Describe this photo"
        maxLength={200}
        aria-label={`Alt text for photo ${index + 1}`}
        disabled={disabled}
        onChange={(event) => setAlt(event.target.value)}
        onBlur={saveAlt}
        onKeyDown={(event) => {
          if (event.key === "Enter") event.currentTarget.blur();
        }}
      />

      {options.length > 0 || variants.length > 1 ? (
        <div className="flex flex-col gap-1">
          <span className="text-xs font-semibold text-foreground">Show for</span>
          <Select
            value={encodeMediaLink(link)}
            items={choices}
            disabled={disabled}
            onValueChange={(next) => void onUpdate(item.id, mediaLinkPayload(decodeMediaLink(next ?? "all"))).catch(() => undefined)}
          >
            <SelectTrigger className={FIELD_INPUT_CLASS} aria-label={`Show photo ${index + 1} for`}>
              <SelectValue>{showsFor}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {choices.map((choice) => (
                <SelectItem key={choice.value} value={choice.value}>
                  {choice.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}
    </li>
  );
}

export function MediaGallery({ media, options, variants, pending, onDismissPending, isUploading, isMutating, onUpload, onUpdate, onReorder, onDelete }: MediaGalleryProps) {
  const sorted = useMemo(() => sortMedia(media), [media]);
  const sortedSignature = sorted.map((item) => item.id).join(",");
  const [order, setOrder] = useState<string[] | null>(null);
  const [orderSource, setOrderSource] = useState(sortedSignature);
  const [dragId, setDragId] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<IProductMedia | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  if (orderSource !== sortedSignature) {
    setOrderSource(sortedSignature);
    setOrder(null);
  }

  const byId = new Map(sorted.map((item) => [item.id, item]));
  const ids = order ?? sorted.map((item) => item.id);
  const items = ids.map((id) => byId.get(id)).filter((item): item is IProductMedia => Boolean(item));
  const busy = isUploading || isMutating;
  const full = media.length + pending.length >= PRODUCT_EDITOR_LIMITS.MAX_PHOTOS;

  const commitOrder = (next: string[]) => {
    setOrder(next);
    onReorder(next).catch(() => setOrder(null));
  };

  const move = (from: number, to: number) => commitOrder(moveItem(ids, from, to));

  const dropOn = (targetId: string) => {
    if (!dragId || dragId === targetId) return;
    commitOrder(moveItem(ids, ids.indexOf(dragId), ids.indexOf(targetId)));
    setDragId(null);
  };

  const accept = (files: File[]) => {
    const { accepted, rejected } = validateProductPhotos(files, media.length + pending.length);
    rejected.forEach((message) => toast.error(message));
    if (accepted.length > 0) void onUpload(accepted).catch(() => undefined);
  };

  const confirmDelete = async () => {
    if (!deleting) return;
    setIsDeleting(true);
    try {
      await onDelete(deleting.id);
    } catch {
      // The action already showed the reason.
    } finally {
      setIsDeleting(false);
      setDeleting(null);
    }
  };

  return (
    <EditorSection id="photos"
      title="Photos"
      description={`JPEG, PNG or WebP, up to 5 MB each, ${PRODUCT_EDITOR_LIMITS.MAX_PHOTOS} per product. The first photo is the cover. Drag to reorder, or use the arrows.`}
      action={<Badge variant="outline">{media.length + pending.length} of {PRODUCT_EDITOR_LIMITS.MAX_PHOTOS}</Badge>}
    >
      <FileUpload
        value={NO_FILES}
        accept={ACCEPT}
        multiple
        disabled={full || isUploading}
        onAccept={accept}
        onFileReject={(file, message) => toast.error(`${file.name}: ${message}`)}
        label="Add product photos"
      >
        <FileUploadDropzone className="flex-col gap-2 rounded-2xl border-dashed p-6 text-center">
          {isUploading ? (
            <LoaderCircle className="size-6 animate-spin" aria-hidden="true" />
          ) : (
            <ImagePlus className="size-6" aria-hidden="true" />
          )}
          <p className="text-sm font-medium">{isUploading ? "Uploading photos…" : full ? "Photo limit reached" : "Drop photos here, or"}</p>
          {!full ? (
            <FileUploadTrigger render={<Button type="button" variant="outline" disabled={isUploading} />}>
              <ImagePlus className="size-4" aria-hidden="true" />
              <span>Choose photos</span>
            </FileUploadTrigger>
          ) : null}
        </FileUploadDropzone>
      </FileUpload>

      {items.length > 0 || pending.length > 0 ? (
        <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-3" aria-label="Product photos">
          {items.map((item, index) => (
            <Tile
              key={item.id}
              item={item}
              index={index}
              count={items.length}
              options={options}
              variants={variants}
              disabled={busy}
              dragging={dragId === item.id}
              onMove={move}
              onDragStart={setDragId}
              onDropOn={dropOn}
              onDragEnd={() => setDragId(null)}
              onUpdate={onUpdate}
              onAskDelete={setDeleting}
            />
          ))}
          {pending.map((photo) => (
            <li key={photo.id} className="flex flex-col gap-3 rounded-2xl bg-card p-2.5 ring-1 ring-border">
              <div className="flex aspect-square flex-col items-center justify-center gap-2 rounded-xl bg-(--lp-raise,var(--bg-2)) px-2 text-center text-sm font-medium text-stone dark:text-muted-foreground">
                {photo.stalled ? (
                  <>
                    <ImageOff className="size-5" aria-hidden="true" />
                    <span className="text-xs">Still processing. Remove it and try again.</span>
                  </>
                ) : (
                  <>
                    <LoaderCircle className="size-5 animate-spin" aria-hidden="true" />
                    <span>Processing</span>
                  </>
                )}
              </div>
              <p className="truncate text-xs text-stone dark:text-muted-foreground">{photo.name}</p>
              {photo.stalled ? (
                <Button type="button" variant="outline" size="sm" onClick={() => void onDismissPending(photo.id)}>
                  <Trash2 className="size-4" aria-hidden="true" />
                  <span>Remove</span>
                </Button>
              ) : null}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-stone dark:text-muted-foreground">No photos yet. Products with photos sell better in your online shop.</p>
      )}

      <ConfirmDialog
        open={deleting !== null}
        onOpenChange={(open) => !open && setDeleting(null)}
        title="Delete this photo?"
        description="It disappears from the till and your online shop. This cannot be undone."
        confirmLabel="Delete photo"
        pendingLabel="Deleting…"
        variant="destructive"
        isPending={isDeleting}
        onConfirm={() => void confirmDelete()}
      />
    </EditorSection>
  );
}
