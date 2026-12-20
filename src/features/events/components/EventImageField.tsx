"use client";
import { useState } from "react";
import { ImagePlus, X } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { MediaImage } from "@/components/ui/MediaImage";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
export function EventImageField({
  value,
  error,
  onChange,
  preview,
}: {
  value: string;
  error?: string;
  onChange: (value: string) => void;
  preview: boolean;
}) {
  const [fileError, setFileError] = useState("");
  function read(file?: File) {
    if (!file) return;
    setFileError("");
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 5 * 1024 * 1024
    ) {
      setFileError("Choose a JPEG, PNG, or WebP under 5 MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") onChange(reader.result);
    };
    reader.onerror = () => setFileError("Unable to read this file.");
    reader.readAsDataURL(file);
  }
  return (
    <Card className="p-5">
      <h2 className="text-base font-semibold">Cover image</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        A photo that represents your event.
      </p>
      <div className="relative mt-4 aspect-[16/10] overflow-hidden rounded-xl border border-dashed border-border bg-muted/40">
        {value ? (
          <>
            <MediaImage
              src={value}
              alt="Event cover preview"
              className="h-full w-full object-cover"
            />
            <Button
              variant="outline"
              className="absolute right-2 top-2 min-h-8 px-2"
              onClick={() => onChange("")}
              aria-label="Remove cover image"
            >
              <X className="h-4 w-4" />
            </Button>
          </>
        ) : (
          <label
            className="flex h-full cursor-pointer flex-col items-center justify-center gap-2 px-3 text-center"
            htmlFor="event-cover-file"
          >
            <ImagePlus className="h-8 w-8 text-brand" />
            <span className="text-sm font-medium">Choose a cover image</span>
            <span className="text-xs text-muted-foreground">
              JPEG, PNG, WebP · up to 5 MB
            </span>
          </label>
        )}
      </div>
      <input
        id="event-cover-file"
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="sr-only"
        disabled={!preview}
        onChange={(e) => {
          read(e.target.files?.[0]);
          e.target.value = "";
        }}
      />
      <div className="mt-3">
        <Label htmlFor="event-image-url">Or use an image URL</Label>
        <Input
          id="event-image-url"
          type="url"
          value={value.startsWith("data:") ? "" : value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://…"
          className="mt-2 h-10 rounded-xl bg-background"
        />
      </div>
      {(error || fileError) && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error || fileError}
        </p>
      )}
      {preview && (
        <p className="mt-3 text-xs text-muted-foreground">
          Images remain local until backend storage is connected.
        </p>
      )}
    </Card>
  );
}
