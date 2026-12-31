"use client";
import { CopyPlus, Pencil, Trash2 } from "lucide-react";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import type { useEventBatch } from "../hooks/useEventBatch";

export function EventBatchQueue({
  batch,
  disabled,
  dirty,
  onSubmit,
  onFormFocus,
}: {
  batch: ReturnType<typeof useEventBatch>;
  disabled: boolean;
  dirty: boolean;
  onSubmit: (intent: "draft" | "published") => void;
  onFormFocus?: () => void;
}) {
  const locked = batch.entries.find((entry) => entry.retryIntent)?.retryIntent;
  return (
    <Card className="p-4 space-y-3">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <div>
          <h2 className="text-sm font-semibold">Event batch</h2>
          <p className="text-xs text-muted-foreground">
            {batch.entries.length} queued · Up to {batch.maxEvents} events
          </p>
        </div>
        <Button
          type="button"
          variant="outline"
          disabled={
            disabled || !dirty || batch.count > batch.maxEvents || !!locked
          }
          onClick={() => {
            if (batch.add()) onFormFocus?.();
          }}
        >
          <CopyPlus className="size-4" />{" "}
          {batch.editingId ? "Update queue" : "Add to queue"}
        </Button>
      </div>
      {batch.entries.map((entry) => (
        <div
          key={entry.id}
          className="flex flex-wrap items-center gap-2 rounded-lg border border-border p-3"
        >
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium break-words">
              {entry.values.title}
            </p>
            <p className="text-xs text-muted-foreground">
              {(
                entry.values.schedule[0]?.startLocal ||
                entry.values.startLocal ||
                "Not scheduled"
              ).replace("T", " ")}{" "}
              · {entry.values.venue_name || entry.values.city}
            </p>
            {entry.error && (
              <p role="alert" className="text-xs text-destructive break-words">
                {entry.error}
              </p>
            )}
          </div>
          <Button
            type="button"
            variant="ghost"
            aria-label={`Edit ${entry.values.title}`}
            disabled={disabled || !!entry.retryIntent}
            onClick={() => {
              if (batch.edit(entry.id)) onFormFocus?.();
            }}
          >
            <Pencil className="size-4" />
          </Button>
          <Button
            type="button"
            variant="ghost"
            aria-label={`Remove ${entry.values.title}`}
            disabled={disabled || !!entry.retryIntent}
            onClick={() => batch.remove(entry.id)}
          >
            <Trash2 className="size-4" />
          </Button>
        </div>
      ))}
      {batch.active && (
        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            disabled={
              disabled ||
              batch.count === 0 ||
              (locked !== undefined && locked !== "draft")
            }
            onClick={() => onSubmit("draft")}
          >
            Save all drafts ({batch.count})
          </Button>
          <Button
            type="button"
            disabled={
              disabled ||
              batch.count === 0 ||
              (locked !== undefined && locked !== "published")
            }
            onClick={() => onSubmit("published")}
          >
            Publish all ({batch.count})
          </Button>
        </div>
      )}
      {batch.active && (
        <p className="text-xs text-muted-foreground">
          Events save individually. Save paid-promotion events as drafts and
          publish them individually to continue to checkout.
        </p>
      )}
      {batch.notice && (
        <p role="status" className="text-xs text-foreground">
          {batch.notice}
        </p>
      )}
    </Card>
  );
}
