"use client";
import { useAuth } from "@clerk/nextjs";
import { useEffect, useRef, useState } from "react";
import { getEventImage, uploadEventImage } from "../api/event-catalog";
import type { EventImagePreview } from "../events.types";

type PreviewSnapshot = {
  key: string;
  data?: EventImagePreview;
  error?: string;
};
function message(error: unknown) {
  return error instanceof Error ? error.message : "Image storage unavailable.";
}
function validate(data: EventImagePreview, imageId?: string) {
  if (
    !/^[0-9a-f-]{36}$/i.test(data.imageId) ||
    (imageId && data.imageId !== imageId) ||
    !data.previewDataUrl?.startsWith("data:image/webp;base64,") ||
    data.previewDataUrl.length > 2800000
  )
    throw new Error("Invalid image response.");
  return data;
}

export function useEventImage(imageId: string | null, organizationId: string) {
  const { getToken, sessionId } = useAuth();
  const scope = JSON.stringify([sessionId, organizationId]);
  const enabled = !!sessionId && !!organizationId;
  const key = JSON.stringify([scope, imageId]);
  const [snapshot, setSnapshot] = useState<PreviewSnapshot | null>(null);
  const [operation, setOperation] = useState<{
    scope: typeof scope;
    busy: boolean;
    error?: string;
  } | null>(null);
  const generation = useRef(0);
  const locked = useRef(false);
  useEffect(() => {
    const current = generation.current;
    return () => {
      generation.current = current + 1;
      locked.current = false;
    };
  }, [scope]);
  const result = snapshot?.key === key ? snapshot : null;
  const hasResult = !!result;
  useEffect(() => {
    if (!enabled || !imageId || hasResult) return;
    let active = true;
    void (async () => {
      try {
        const data = validate(
          await getEventImage(await getToken(), organizationId, imageId),
          imageId,
        );
        if (active) setSnapshot({ key, data });
      } catch (error) {
        if (active) setSnapshot({ key, error: message(error) });
      }
    })();
    return () => {
      active = false;
    };
  }, [enabled, key, imageId, hasResult, getToken, organizationId]);
  async function upload(file: File, select: (id: string) => void) {
    if (!enabled || locked.current) return;
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      !file.size ||
      file.size > 10 * 1024 * 1024
    ) {
      setOperation({
        scope,
        busy: false,
        error: "Choose a JPEG, PNG or WebP image up to 10 MB.",
      });
      return;
    }
    const current = generation.current;
    locked.current = true;
    setOperation({ scope, busy: true });
    try {
      const data = validate(
        await uploadEventImage(await getToken(), organizationId, file),
      );
      if (current !== generation.current) return;
      setSnapshot({ key: JSON.stringify([scope, data.imageId]), data });
      select(data.imageId);
      setOperation({ scope, busy: false });
    } catch (error) {
      if (current === generation.current)
        setOperation({ scope, busy: false, error: message(error) });
    } finally {
      if (current === generation.current) locked.current = false;
    }
  }
  return {
    upload,
    enabled,
    uploading: !!operation && operation.scope === scope && operation.busy,
    uploadError:
      operation && operation.scope === scope ? operation.error : undefined,
    preview: result?.data?.previewDataUrl,
    previewLoading: !!imageId && enabled && !result,
    previewError: result?.error,
    clearError: () => setOperation(null),
    retryPreview: () => setSnapshot(null),
  };
}
