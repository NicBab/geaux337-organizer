"use client";
import { ImagePlus, X, Upload } from "lucide-react";
import { useRef } from "react";
import { Card } from "@/components/ui/Card";
import { MediaImage } from "@/components/ui/MediaImage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import type { useEventImage } from "../hooks/useEventImage";

export function EventImageField({
  value,
  imageId,
  image,
  error,
  onChange,
  onSelect,
  disabled = false,
}: {
  value: string;
  imageId: string | null;
  image: ReturnType<typeof useEventImage>;
  error?: string;
  onChange: (value: string) => void;
  onSelect: (id: string) => void;
  disabled?: boolean;
}) {
  const fileInput = useRef<HTMLInputElement>(null);
  const preview = image.preview ?? value;
  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold">Cover image</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        A photo that represents your event.
      </p>
      <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-xl border border-dashed border-border bg-muted/40">
        {preview ? (
          <MediaImage
            src={preview}
            alt="Event cover preview"
            className="h-full w-full object-cover"
          />
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center">
            <ImagePlus className="size-8 text-brand" />
            <span className="text-sm font-medium">
              {image.previewLoading
                ? "Loading image…"
                : imageId
                  ? "Uploaded cover image"
                  : "Add a cover image"}
            </span>
          </div>
        )}
        {(value || imageId) && (
          <Button
            variant="outline"
            className="absolute right-2 top-2 min-h-8 px-2"
            disabled={disabled || image.uploading}
            onClick={() => {
              image.clearError();
              onChange("");
            }}
            aria-label="Remove cover image"
          >
            <X className="size-4" />
          </Button>
        )}
      </div>
      <input
        ref={fileInput}
        type="file"
        aria-label="Upload event cover image"
        accept="image/jpeg,image/png,image/webp"
        hidden
        disabled={disabled || !image.enabled || image.uploading}
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void image.upload(file, onSelect);
        }}
      />
      <Button
        variant="outline"
        className="mt-3 w-full"
        disabled={disabled || !image.enabled || image.uploading}
        onClick={() => fileInput.current?.click()}
      >
        <Upload className="size-4" />
        {image.uploading
          ? "Uploading…"
          : imageId
            ? "Replace image"
            : "Upload image"}
      </Button>
      <p className="mt-2 text-xs text-muted-foreground">
        JPEG, PNG or WebP · Up to 10 MB.{" "}
        {!image.enabled && "Select an organization and sign in to upload."}
      </p>
      {imageId && (
        <p className="mt-2 text-xs font-medium text-brand">Image uploaded</p>
      )}
      {image.previewError && (
        <div className="mt-2 text-xs text-destructive" role="alert">
          {image.previewError}{" "}
          <Button variant="ghost" onClick={image.retryPreview}>
            Retry preview
          </Button>
        </div>
      )}
      <div className="mt-3">
        <Label htmlFor="event-image-url">Or use an image URL (optional)</Label>
        <Input
          id="event-image-url"
          type="url"
          value={value}
          onChange={(e) => {
            image.clearError();
            onChange(e.target.value);
          }}
          placeholder="https://…"
          maxLength={2048}
          disabled={disabled || image.uploading}
          aria-invalid={!!error}
          className="mt-2 h-10 rounded-xl bg-background"
        />
      </div>
      {(error || image.uploadError) && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error || image.uploadError}
        </p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Uploaded images are optimized automatically and remain private until
        publication.
      </p>
    </Card>
  );
}
