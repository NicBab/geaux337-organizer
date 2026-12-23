"use client";
import { useEffect, useRef, useState } from "react";
import { X, UserPlus, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Label } from "@/components/ui/Label";
import type { InviteInput } from "../organization.types";

export function InviteMemberModal({
  onClose,
  onInvite,
  initialPhone = "",
  initialName = "",
}: {
  onClose: () => void;
  onInvite: (input: InviteInput) => Promise<void>;
  initialPhone?: string;
  initialName?: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [phone, setPhone] = useState(initialPhone);
  const [name, setName] = useState(initialName);
  const [error, setError] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    const element = dialog.current;
    if (element && !element.open) element.showModal();
    return () => {
      if (element?.open) element.close();
    };
  }, []);
  async function submit() {
    if (busy) return;
    setError("");
    const trimmed = phone.trim();
    const digits = trimmed.replace(/[\s().-]/g, "");
    const normalized = /^\d{10}$/.test(digits) ? "+1" + digits : digits;
    if (!/^\+[1-9]\d{7,14}$/.test(normalized)) {
      setError(
        "Enter a valid phone number with a country code or 10-digit US number.",
      );
      return;
    }
    if (!consent) {
      setError(
        "Confirm that the recipient has agreed to receive the invitation text.",
      );
      return;
    }
    setBusy(true);
    try {
      await onInvite({
        phone: normalized,
        name: name.trim(),
        smsConsent: true,
      });
      onClose();
    } catch (error) {
      setError(
        error instanceof Error ? error.message : "Unable to send invitation.",
      );
    } finally {
      setBusy(false);
    }
  }
  return (
    <dialog
      ref={dialog}
      aria-labelledby="invite-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!busy) onClose();
      }}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-2xl border border-border bg-card p-0 text-foreground shadow-2xl backdrop:bg-black/55"
    >
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault();
          void submit();
        }}
      >
        <header className="flex items-start justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            <h2
              id="invite-title"
              className="text-xl font-semibold tracking-tight"
            >
              Invite staff member
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              One account, organization-scoped access.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={busy}
            aria-label="Close invitation"
            className="grid size-9 place-items-center rounded-lg hover:bg-muted"
          >
            <X className="size-5" />
          </button>
        </header>
        <div className="space-y-4 p-5">
          <div>
            <Label htmlFor="staff-name">Name (optional)</Label>
            <Input
              id="staff-name"
              disabled={busy}
              value={name}
              maxLength={120}
              onChange={(event) => setName(event.target.value)}
              placeholder="Staff member name"
              className="mt-2 h-11"
            />
          </div>
          <div>
            <Label htmlFor="staff-phone">Phone number</Label>
            <Input
              id="staff-phone"
              type="tel"
              disabled={busy}
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                setError("");
              }}
              placeholder="+1 (337) 555-0100"
              className="mt-2 h-11"
              aria-invalid={!!error}
            />
            {error && (
              <p role="alert" className="mt-1.5 text-xs text-destructive">
                {error}
              </p>
            )}
          </div>
          <div className="rounded-xl border border-brand/20 bg-brand-soft p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-brand">
              <ShieldCheck className="size-4" /> Event staff
            </div>
            <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
              View organization events, ticket availability and attendance; scan
              tickets only. No event editing, finances, refunds or team
              management.
            </p>
          </div>
          <label className="flex items-start gap-2 text-xs leading-relaxed text-muted-foreground">
            <input
              type="checkbox"
              checked={consent}
              disabled={busy}
              onChange={(event) => {
                setConsent(event.target.checked);
                setError("");
              }}
              className="mt-0.5 size-4 shrink-0 accent-primary"
            />
            The recipient has agreed to receive a Geaux337 staff invitation by
            SMS.
          </label>
          <p className="text-xs text-muted-foreground">
            Invitations expire after 7 days. Staff must sign in with their
            verified phone and accept.
          </p>
        </div>
        <footer className="flex flex-wrap justify-end gap-2 border-t border-border p-4">
          <Button disabled={busy} onClick={onClose} variant="outline">
            Cancel
          </Button>
          <Button type="submit" disabled={busy || !consent}>
            <UserPlus className="size-4" />{" "}
            {busy ? "Sending…" : "Send invitation"}
          </Button>
        </footer>
      </form>
    </dialog>
  );
}
