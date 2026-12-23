"use client";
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
  disabled = false,
}: {
  value: string;
  error?: string;
  onChange: (value: string) => void;
  disabled?: boolean;
}) {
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
              disabled={disabled}
              onClick={() => onChange("")}
              aria-label="Remove cover image"
            >
              <X className="size-4" />
            </Button>
          </>
        ) : (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-3 text-center">
            <ImagePlus className="size-8 text-brand" />
            <span className="text-sm font-medium">Add a cover image URL</span>
          </div>
        )}
      </div>
      <div className="mt-3">
        <Label htmlFor="event-image-url">Image URL (optional)</Label>
        <Input
          id="event-image-url"
          type="url"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="https://…"
          maxLength={2048}
          disabled={disabled}
          aria-invalid={!!error}
          className="mt-2 h-10 rounded-xl bg-background"
        />
      </div>
      {error && (
        <p role="alert" className="mt-2 text-xs text-destructive">
          {error}
        </p>
      )}
      <p className="mt-3 text-xs text-muted-foreground">
        Use a public HTTPS image link. File uploads will be available once
        storage is connected.
      </p>
    </Card>
  );
}
