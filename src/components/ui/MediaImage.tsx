"use client";
import Image from "next/image";
import { ImageOff } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/class-names";
export function MediaImage({
  src,
  alt,
  className,
}: {
  src?: string;
  alt: string;
  className?: string;
}) {
  const [failed, setFailed] = useState<string | undefined>();
  const valid =
    src &&
    (/^https:\/\//.test(src) ||
      src.startsWith("/") ||
      /^data:image\/(jpeg|png|webp);base64,/.test(src)) &&
    failed !== src;
  if (!valid)
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex h-full w-full items-center justify-center bg-muted text-muted-foreground/50",
          className,
        )}
      >
        <ImageOff className="h-7 w-7" />
      </div>
    );
  return (
    <Image
      unoptimized
      src={src}
      width={640}
      height={480}
      alt={alt}
      onError={() => setFailed(src)}
      className={cn("object-cover", className)}
    />
  );
}
